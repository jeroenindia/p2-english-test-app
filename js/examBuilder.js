/**
 * examBuilder.js
 * -----------------------------------------------------------------------------
 * Assembles questions into a full test paper.
 *
 * Mock midterm layout (modelled on Thai P2 school papers):
 *   ตอนที่ 1  การฟัง        – listening, the teacher (device) reads each item twice
 *   ตอนที่ 2  เลือกคำตอบ    – multiple choice ก ข ค ง (vocabulary, grammar,
 *                              conversation, classroom language, reading)
 *   ตอนที่ 3  การเขียน      – fill in missing letters / put letters in order
 *
 * Full paper: 5 + 20 + 10 = 35 points, 50 minutes.
 * Short paper: 3 + 12 + 5 = 20 points, 25 minutes.
 * -----------------------------------------------------------------------------
 */
window.P2 = window.P2 || {};

(function () {
  'use strict';

  const { shuffle } = P2.util;

  P2.EXAM_LAYOUTS = {
    full: { listening: 5, choice: 20, writing: 10, minutes: 50, readingQuestions: 3 },
    short: { listening: 3, choice: 12, writing: 5, minutes: 25, readingQuestions: 2 },
  };

  P2.PART_INFO = {
    listening: {
      titleTh: 'ตอนที่ 1 การฟัง (Listening)',
      instructionTh: 'ฟังเสียงแล้วเลือกคำตอบที่ถูกต้อง แต่ละข้อฟังได้ 2 ครั้ง',
    },
    choice: {
      titleTh: 'ตอนที่ 2 เลือกคำตอบที่ถูกต้อง (Multiple choice)',
      instructionTh: 'จงเลือกคำตอบที่ถูกต้องที่สุดเพียงข้อเดียว',
    },
    writing: {
      titleTh: 'ตอนที่ 3 การเขียน (Writing)',
      instructionTh: 'เติมตัวอักษรหรือเรียงตัวอักษรให้เป็นคำที่ถูกต้อง',
    },
  };

  /** Order of topics inside Part 2, so the paper reads like a real one. */
  const CHOICE_SECTION_ORDER = [
    'alphabet', 'numbers', 'colors', 'shapes', 'animals', 'school', 'body', 'family',
    'fruits', 'food', 'toys', 'clothes', 'weather', 'actions', 'feelings', 'days',
    'prepositions', 'time', 'continuous', 'grammar', 'classroom', 'dialogue', 'reading',
  ];

  /**
   * Draws `count` questions for one part from the selected topics.
   * Topics are visited round-robin so every unit appears; inside a topic a
   * random generator is used. Duplicate keys are skipped.
   */
  function drawQuestions(topicIds, part, count, usedKeys) {
    const pools = shuffle(topicIds)
      .map((topicId) => ({ topicId, recipes: P2.recipesFor(topicId, part) }))
      .filter((pool) => pool.recipes.length > 0);
    const questions = [];
    if (!pools.length) return questions;

    let attempts = 0;
    let poolIndex = 0;
    while (questions.length < count && attempts < count * 40) {
      attempts++;
      const pool = pools[poolIndex % pools.length];
      poolIndex++;
      const recipe = P2.util.pickOne(pool.recipes);
      const question = recipe();
      if (!question || usedKeys.has(question.key)) continue;
      usedKeys.add(question.key);
      questions.push(question);
    }
    return questions;
  }

  /**
   * Builds a complete mock exam.
   * @param {object} options
   * @param {string[]} options.topicIds  topics the school test covers
   * @param {'full'|'short'} options.length
   * @param {number} options.semester    1 or 2 (only used for the title)
   */
  P2.buildMockExam = function ({ topicIds, length, semester }) {
    const layout = P2.EXAM_LAYOUTS[length] || P2.EXAM_LAYOUTS.full;
    const usedKeys = new Set();

    const listening = drawQuestions(topicIds, 'listening', layout.listening, usedKeys);

    // Part 2: reading passage last (if selected), the rest from the other topics.
    const includeReading = topicIds.includes('reading');
    const reading = includeReading ? P2.readingSet(layout.readingQuestions) : [];
    const otherTopics = topicIds.filter((id) => id !== 'reading');
    const choice = drawQuestions(otherTopics, 'choice', layout.choice - reading.length, usedKeys)
      .sort((a, b) => CHOICE_SECTION_ORDER.indexOf(a.topic) - CHOICE_SECTION_ORDER.indexOf(b.topic))
      .concat(reading);

    const writing = drawQuestions(topicIds, 'writing', layout.writing, usedKeys);

    const questions = listening.concat(choice, writing);
    questions.forEach((q, i) => { q.number = i + 1; });

    return {
      mode: 'exam',
      titleTh: `แบบทดสอบกลางภาคเรียนที่ ${semester} วิชาภาษาอังกฤษ`,
      subtitleTh: 'ชั้นประถมศึกษาปีที่ 2',
      minutes: layout.minutes,
      questions,
      createdAt: Date.now(),
    };
  };

  /**
   * Builds a practice set for one topic: mixed listening, choice and writing
   * items, with instant feedback in the UI.
   */
  P2.buildPractice = function (topicId, count) {
    const usedKeys = new Set();
    let questions;
    if (topicId === 'reading') {
      // Three different passages, all of their questions.
      const passageIds = shuffle(P2.READING_PASSAGES.map((_, i) => i)).slice(0, 3);
      questions = [];
      passageIds.forEach((id) => { questions = questions.concat(P2.readingSet(99, id)); });
    } else {
      const total = count || 10;
      const listening = drawQuestions([topicId], 'listening', 2, usedKeys);
      const hasChoice = P2.recipesFor(topicId, 'choice').length > 0;
      // Topics without multiple choice (the writing levels) fill the set with writing items.
      const writing = drawQuestions([topicId], 'writing', hasChoice ? 2 : total - listening.length, usedKeys);
      const choice = drawQuestions([topicId], 'choice', total - listening.length - writing.length, usedKeys);
      questions = shuffle(choice.concat(listening, writing));
    }
    questions.forEach((q, i) => { q.number = i + 1; });
    return {
      mode: 'practice',
      titleTh: 'ฝึกทำข้อสอบ: ' + P2.topicName(topicId),
      subtitleTh: 'ตอบแล้วรู้ผลทันที',
      minutes: 0,
      questions,
      createdAt: Date.now(),
    };
  };

  /** Default topic selection per semester (what the midterm usually covers). */
  P2.defaultTopicsForSemester = function (semester) {
    const skills = ['grammar', 'dialogue', 'classroom', 'reading', 'writing'];
    if (semester === 1) {
      return ['alphabet', 'numbers', 'colors', 'shapes', 'animals', 'school', 'body', 'family'].concat(skills);
    }
    return ['numbers', 'animals', 'fruits', 'food', 'toys', 'clothes', 'weather', 'actions', 'feelings', 'days', 'prepositions',
      'time', 'continuous'].concat(skills);
  };

  /**
   * Thai school grade (เกรด) from a percentage, using the common
   * 8-level scale: 80+ = 4, 75 = 3.5, 70 = 3, 65 = 2.5, 60 = 2, 55 = 1.5, 50 = 1.
   */
  P2.thaiGrade = function (percent) {
    const scale = [[80, '4'], [75, '3.5'], [70, '3'], [65, '2.5'], [60, '2'], [55, '1.5'], [50, '1']];
    const hit = scale.find(([min]) => percent >= min);
    return hit ? hit[1] : '0';
  };

  /** True if the given answer to the question is correct. */
  P2.isCorrect = function (question, answer) {
    if (answer == null) return false;
    if (question.kind === 'spell') return answer === question.answer;
    return answer === question.correctIndex;
  };
})();
