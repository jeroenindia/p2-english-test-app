/**
 * extraGenerators.js
 * -----------------------------------------------------------------------------
 * Extra topics, added after the first version:
 *
 *   time        – Telling the time (o'clock, half past, quarter past / to)
 *   continuous  – Present continuous: am / is / are + verb-ing, and the
 *                 spelling rules for adding -ing (read → reading,
 *                 dance → dancing, swim → swimming)
 *   writing     – Writing from the basics, in three levels for practice:
 *                   writing-1  letters (small letters, alphabet order, capitals)
 *                   writing-2  words (spell from a picture, dictation)
 *                   writing-3  sentences (put words in order, capital + full stop)
 *                 In the mock exam, the topic "writing" mixes levels 2 and 3.
 *
 * Every generator returns a question in the model described at the top of
 * questionGenerators.js. Spelling items built from WORD tiles (sentences)
 * set `joiner: ' '` and `solution` (the expected tile per template slot).
 *
 * New display object used here:
 *   { type: 'clock', h: 3, m: 30 }   analog clock, drawn by app.js
 * -----------------------------------------------------------------------------
 */
window.P2 = window.P2 || {};

(function () {
  'use strict';

  const {
    shuffle, pickOne, randomInt, pickDistinct, makeChoiceQuestion, asListening,
    text, emoji, swatch, makeScene, vocabTopicById, sceneSubjects, sceneLayouts,
    countables, colorWords,
  } = P2.util;

  // ---------------------------------------------------------------------------
  // Topic list additions (shown in settings and in the practice menu)
  // ---------------------------------------------------------------------------

  P2.TOPICS.push(
    { id: 'time', nameTh: 'บอกเวลา (Telling the time)', semester: 2 },
    { id: 'continuous', nameTh: 'กำลังทำอะไร: -ing (Present continuous)', semester: 2 },
    { id: 'writing', nameTh: 'การเขียน: คำและประโยค (Writing)', semester: 0, examOnly: true },
    { id: 'writing-1', nameTh: 'การเขียน ขั้นที่ 1: ตัวอักษร (Letters)', semester: 0, practiceOnly: true },
    { id: 'writing-2', nameTh: 'การเขียน ขั้นที่ 2: คำ (Words)', semester: 0, practiceOnly: true },
    { id: 'writing-3', nameTh: 'การเขียน ขั้นที่ 3: ประโยค (Sentences)', semester: 0, practiceOnly: true }
  );

  const NUMBER_WORDS = ['', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve'];

  /** Builds a tile question (letters or words). */
  function makeTileQuestion(base, solution, givenIndexes, decoys, joiner) {
    const sep = joiner || '';
    const template = solution.map((token, i) => (givenIndexes.includes(i) ? token : null));
    const missing = solution.filter((_, i) => !givenIndexes.includes(i));
    let tiles = shuffle(missing.concat(decoys || []));
    // Never show the tiles already in the right order.
    if (tiles.length > 1 && tiles.join('|') === missing.join('|')) tiles = tiles.reverse();
    return Object.assign({ part: 'writing', kind: 'spell' }, base, {
      answer: solution.join(sep),
      solution,
      template,
      tiles,
      joiner: sep,
    });
  }

  /** "This is a cat ." → "This is a cat." (for showing and speaking) */
  P2.prettySentence = function (s) {
    return String(s).replace(/\s+([.?!,])/g, '$1');
  };

  // ===========================================================================
  // 1. TELLING THE TIME
  // ===========================================================================

  /** Random time a P2 child learns: mostly o'clock and half past. */
  function randomTime() {
    const h = randomInt(1, 12);
    const r = Math.random();
    const m = r < 0.45 ? 0 : r < 0.8 ? 30 : r < 0.9 ? 15 : 45;
    return { h, m };
  }

  const nextHour = (h) => (h % 12) + 1;

  /** English phrase: "three o'clock", "half past three", "quarter to four". */
  function timePhrase({ h, m }) {
    if (m === 0) return `${NUMBER_WORDS[h]} o'clock`;
    if (m === 30) return `half past ${NUMBER_WORDS[h]}`;
    if (m === 15) return `quarter past ${NUMBER_WORDS[h]}`;
    return `quarter to ${NUMBER_WORDS[nextHour(h)]}`;
  }

  /** Thai phrase for explanations. */
  function timeThai({ h, m }) {
    if (m === 0) return `${h} นาฬิกาตรง`;
    if (m === 30) return `${h} นาฬิกาครึ่ง (${h}:30)`;
    if (m === 15) return `${h} นาฬิกา 15 นาที`;
    return `อีก 15 นาทีจะ ${nextHour(h)} นาฬิกา (${h}:45)`;
  }

  const digital = ({ h, m }) => `${h}:${String(m).padStart(2, '0')}`;
  const clock = (t) => ({ type: 'clock', h: t.h, m: t.m });
  const sameTime = (a, b) => a.h === b.h && a.m === b.m;

  /**
   * Wrong times that test real mistakes: same hour with another minute,
   * the hour before/after (common with "half past"), and hands swapped.
   */
  function timeDistractors(t) {
    const candidates = [
      { h: t.h, m: (t.m + 30) % 60 },
      { h: nextHour(t.h), m: t.m },
      { h: t.h === 1 ? 12 : t.h - 1, m: t.m },
      { h: t.h, m: t.m === 0 ? 15 : 0 },
    ];
    // Hands swapped: the minute hand points at the hour number.
    if (t.m === 0 && t.h % 3 === 0) candidates.push({ h: 12, m: (t.h % 12) * 5 });
    const unique = [];
    shuffle(candidates).forEach((c) => {
      if (!sameTime(c, t) && !unique.some((u) => sameTime(u, c))) unique.push(c);
    });
    return unique.slice(0, 3);
  }

  function clockToPhrase() {
    const t = randomTime();
    return makeChoiceQuestion({
      key: 'tcp:' + digital(t), topic: 'time',
      instructionTh: 'ดูนาฬิกาแล้วตอบคำถาม',
      picture: clock(t),
      promptEn: 'What time is it?',
      explainTh: `เข็มสั้นบอกชั่วโมง เข็มยาวบอกนาที → ${timeThai(t)} = ${timePhrase(t)}`,
    }, text(`It's ${timePhrase(t)}.`), timeDistractors(t).map((d) => text(`It's ${timePhrase(d)}.`)));
  }

  function phraseToClock() {
    const t = randomTime();
    return makeChoiceQuestion({
      key: 'tpc:' + digital(t), topic: 'time',
      instructionTh: 'นาฬิกาเรือนใดบอกเวลานี้',
      promptEn: `It's ${timePhrase(t)}.`,
      explainTh: `${timePhrase(t)} = ${timeThai(t)}`,
    }, clock(t), timeDistractors(t).map(clock));
  }

  function digitalToPhrase() {
    const t = randomTime();
    return makeChoiceQuestion({
      key: 'tdp:' + digital(t), topic: 'time',
      instructionTh: 'เวลานี้อ่านว่าอย่างไร',
      promptEn: digital(t),
      explainTh: `${digital(t)} = ${timePhrase(t)}`,
    }, text(timePhrase(t)), timeDistractors(t).map((d) => text(timePhrase(d))));
  }

  function clockToDigital() {
    const t = randomTime();
    return makeChoiceQuestion({
      key: 'tcd:' + digital(t), topic: 'time',
      instructionTh: 'นาฬิกานี้บอกเวลาเท่าไร',
      picture: clock(t),
      explainTh: `${timeThai(t)} = ${digital(t)}`,
    }, text(digital(t)), timeDistractors(t).map((d) => text(digital(d))));
  }

  /** Hand-written time items: grammar and daily routine. */
  const TIME_ITEMS = [
    { prompt: 'What time ___ it?', options: ['is', 'are', 'am', 'do'], explain: 'ถามเวลา: What time is it?' },
    { prompt: "It's seven ___.", options: ["o'clock", 'clock', 'time', 'past'], explain: "เวลาตรง ใช้ o'clock → It's seven o'clock." },
    { prompt: 'I go to school ___ seven thirty.', options: ['at', 'in', 'on', 'is'], explain: 'บอกเวลาใช้ at → at seven thirty' },
    { prompt: 'I get up ___ six o\'clock.', options: ['at', 'on', 'in', 'to'], explain: 'บอกเวลาใช้ at' },
    { prompt: "It's half ___ two.", options: ['past', 'to', 'at', "o'clock"], explain: 'half past = ครึ่ง (เลยมาครึ่งชั่วโมง)' },
    { prompt: '"half past" แปลว่าอะไร', options: ['ครึ่ง (30 นาที)', 'ตรง', '15 นาที', 'อีก 15 นาที'], explain: 'half past three = 3 นาฬิกาครึ่ง' },
    { prompt: 'เข็มยาวชี้ที่เลข 12 แปลว่าอะไร', options: ["o'clock (ตรง)", 'half past (ครึ่ง)', 'quarter past', 'quarter to'], explain: "เข็มยาวชี้ 12 = เวลาตรง (o'clock)" },
    { prompt: 'เข็มยาวชี้ที่เลข 6 แปลว่าอะไร', options: ['half past (ครึ่ง)', "o'clock (ตรง)", 'quarter past', 'quarter to'], explain: 'เข็มยาวชี้ 6 = ครึ่งชั่วโมง (half past)' },
    { prompt: 'A: What time is it?\nB: ___', options: ["It's nine o'clock.", "It's Monday.", "It's sunny.", "It's a clock."], explain: 'ถามเวลา ตอบเป็นเวลา' },
    { prompt: 'I go to bed at ___.', options: ["nine o'clock", 'Monday', 'school', 'breakfast'], explain: 'at + เวลา' },
  ];

  function timeBankItem() {
    const i = randomInt(0, TIME_ITEMS.length - 1);
    const item = TIME_ITEMS[i];
    const isThai = /[ก-๙]/.test(item.prompt);
    return makeChoiceQuestion({
      key: 'tbi:' + i, topic: 'time',
      instructionTh: isThai ? item.prompt : 'เลือกคำตอบที่ถูกต้อง',
      promptEn: isThai ? null : item.prompt,
      explainTh: item.explain,
    }, text(item.options[0]), item.options.slice(1).map(text));
  }

  /** Hear "It's half past four." → choose the clock. */
  function listenTime() {
    const t = randomTime();
    return asListening(makeChoiceQuestion({
      key: 'ltm:' + digital(t), topic: 'time',
      explainTh: `ได้ยิน "It's ${timePhrase(t)}." = ${timeThai(t)}`,
    }, clock(t), timeDistractors(t).map(clock)), `It's ${timePhrase(t)}.`);
  }

  /** Clock picture → fill the missing letters of the hour word. */
  function writeHourWord() {
    const t = { h: randomInt(1, 12), m: 0 };
    const word = NUMBER_WORDS[t.h];
    const letters = word.split('');
    const blanks = shuffle(letters.map((_, i) => i)).slice(0, word.length <= 4 ? 1 : 2);
    const given = letters.map((_, i) => i).filter((i) => !blanks.includes(i));
    const decoys = pickDistinct('aeioutrnvsw'.split(''), 3, (ch) => !blanks.some((b) => letters[b] === ch));
    return makeTileQuestion({
      key: 'twh:' + t.h, topic: 'time',
      instructionTh: "ดูนาฬิกาแล้วเติมตัวอักษร (___ o'clock)",
      picture: clock(t),
      explainTh: `It's ${word} o'clock. (${t.h} นาฬิกา)`,
    }, letters, given, decoys);
  }

  /** Clock picture → put the words in order: It's / half / past / four */
  function writeTimeSentence() {
    const t = randomTime();
    const words = ["It's"].concat(timePhrase(t).split(' '));
    return makeTileQuestion({
      key: 'tws:' + digital(t), topic: 'time',
      instructionTh: 'เรียงคำให้บอกเวลาตามนาฬิกา',
      picture: clock(t),
      explainTh: `It's ${timePhrase(t)}. (${timeThai(t)})`,
    }, words, [], [], ' ');
  }

  P2.EXTRA_RECIPES.time = {
    choice: [clockToPhrase, clockToPhrase, phraseToClock, digitalToPhrase, clockToDigital, timeBankItem],
    listening: [listenTime],
    writing: [writeHourWord, writeTimeSentence],
  };

  // ===========================================================================
  // 2. PRESENT CONTINUOUS (am / is / are + verb-ing)
  // ===========================================================================

  /**
   * rule: 'add'    → just add -ing      (read → reading)
   *       'e'      → drop e, add -ing   (dance → dancing)
   *       'double' → double the last letter, add -ing (swim → swimming)
   * rest = words after the verb, e.g. "a book" (optional)
   */
  const VERBS = [
    { base: 'read', ing: 'reading', th: 'อ่าน', pic: '📖', rule: 'add', rest: 'a book' },
    { base: 'sing', ing: 'singing', th: 'ร้องเพลง', pic: '🎤', rule: 'add' },
    { base: 'cook', ing: 'cooking', th: 'ทำอาหาร', pic: '🍳', rule: 'add' },
    { base: 'sleep', ing: 'sleeping', th: 'นอนหลับ', pic: '😴', rule: 'add' },
    { base: 'eat', ing: 'eating', th: 'กิน', pic: '🍽️', rule: 'add' },
    { base: 'drink', ing: 'drinking', th: 'ดื่ม', pic: '🥤', rule: 'add', rest: 'milk' },
    { base: 'play', ing: 'playing', th: 'เล่น', pic: '⚽', rule: 'add', rest: 'football' },
    { base: 'climb', ing: 'climbing', th: 'ปีน', pic: '🧗', rule: 'add' },
    { base: 'walk', ing: 'walking', th: 'เดิน', pic: '🚶', rule: 'add' },
    { base: 'cry', ing: 'crying', th: 'ร้องไห้', pic: '😭', rule: 'add' },
    { base: 'draw', ing: 'drawing', th: 'วาดรูป', pic: '🎨', rule: 'add' },
    { base: 'jump', ing: 'jumping', th: 'กระโดด', pic: null, rule: 'add' },
    { base: 'dance', ing: 'dancing', th: 'เต้นรำ', pic: '💃', rule: 'e' },
    { base: 'write', ing: 'writing', th: 'เขียน', pic: '✍️', rule: 'e' },
    { base: 'ride', ing: 'riding', th: 'ขี่', pic: '🚴', rule: 'e', rest: 'a bike' },
    { base: 'skate', ing: 'skating', th: 'เล่นสเก็ต', pic: '⛸️', rule: 'e' },
    { base: 'drive', ing: 'driving', th: 'ขับรถ', pic: '🚗', rule: 'e', rest: 'a car' },
    { base: 'smile', ing: 'smiling', th: 'ยิ้ม', pic: '😊', rule: 'e' },
    { base: 'make', ing: 'making', th: 'ทำ', pic: '🎂', rule: 'e', rest: 'a cake' },
    { base: 'run', ing: 'running', th: 'วิ่ง', pic: '🏃', rule: 'double' },
    { base: 'swim', ing: 'swimming', th: 'ว่ายน้ำ', pic: '🏊', rule: 'double' },
    { base: 'sit', ing: 'sitting', th: 'นั่ง', pic: '🪑', rule: 'double' },
    { base: 'cut', ing: 'cutting', th: 'ตัด', pic: '✂️', rule: 'double', rest: 'paper' },
    { base: 'clap', ing: 'clapping', th: 'ปรบมือ', pic: '👏', rule: 'double' },
    { base: 'shop', ing: 'shopping', th: 'ซื้อของ', pic: '🛍️', rule: 'double' },
    { base: 'hop', ing: 'hopping', th: 'กระโดดขาเดียว', pic: null, rule: 'double' },
  ];

  const RULE_TH = {
    add: 'เติม -ing ได้เลย',
    e: 'คำที่ลงท้ายด้วย e ให้ตัด e ออกก่อน แล้วเติม -ing',
    double: 'คำสั้นที่ลงท้ายด้วย สระเดียว + พยัญชนะ ให้เพิ่มพยัญชนะตัวท้ายอีก 1 ตัว แล้วเติม -ing',
  };

  /** Subjects with their verb "to be" and a picture of the person. */
  const SUBJECTS = [
    { en: 'I', be: 'am', th: 'ฉัน', pic: '🙋' },
    { en: 'He', be: 'is', th: 'เขา (ผู้ชาย)', pic: '👦' },
    { en: 'She', be: 'is', th: 'เธอ', pic: '👧' },
    { en: 'They', be: 'are', th: 'พวกเขา', pic: '👫' },
    { en: 'We', be: 'are', th: 'พวกเรา', pic: '👨‍👩‍👧' },
  ];
  const THIRD_PERSON = SUBJECTS.filter((s) => s.en === 'He' || s.en === 'She');

  const withPicture = () => VERBS.filter((v) => v.pic);
  const phraseOf = (v) => (v.rest ? `${v.ing} ${v.rest}` : v.ing);

  /** Wrong -ing spellings made by applying the wrong rule. */
  function ingMistakes(v) {
    const b = v.base;
    const candidates = [
      b + 'ing',                                 // just add
      b.endsWith('e') ? b.slice(0, -1) + 'ing' : null,
      b + b[b.length - 1] + 'ing',               // doubled
      b.endsWith('e') ? b.slice(0, -1) + b[b.length - 2] + 'ing' : b + 'eing',
      b + 's',
      b + 'ingg',
    ];
    return [...new Set(candidates.filter((c) => c && c !== v.ing))];
  }

  /** "swim + ing = ?" */
  function ingSpelling() {
    const v = pickOne(VERBS);
    const wrong = shuffle(ingMistakes(v)).slice(0, 3);
    return makeChoiceQuestion({
      key: 'ing:' + v.base, topic: 'continuous',
      instructionTh: 'เติม -ing แล้วสะกดอย่างไร',
      promptEn: `${v.base} + ing = ?`,
      picture: v.pic ? emoji(v.pic) : null,
      explainTh: `${v.base} → ${v.ing}: ${RULE_TH[v.rule]}`,
    }, text(v.ing), wrong.map(text));
  }

  /** "She ___ swimming." → is */
  function beVerbChoice() {
    const s = pickOne(SUBJECTS);
    const v = pickOne(VERBS);
    const wrong = ['am', 'is', 'are', 'do'].filter((b) => b !== s.be).slice(0, 3);
    return makeChoiceQuestion({
      key: 'be:' + s.en + v.base, topic: 'continuous',
      instructionTh: 'เลือกคำที่ถูกต้อง',
      promptEn: `${s.en} ___ ${phraseOf(v)}.`,
      explainTh: `${s.en} ใช้คู่กับ ${s.be} → ${s.en} ${s.be} ${phraseOf(v)}.`,
    }, text(s.be), wrong.map(text));
  }

  /** Picture → "What is she doing?" → "She is swimming." */
  function whatIsDoing() {
    const s = pickOne(THIRD_PERSON);
    const v = pickOne(withPicture());
    const pronoun = s.en.toLowerCase();
    const right = `${s.en} is ${phraseOf(v)}.`;
    const wrong = [
      `${s.en} ${v.base}s${v.rest ? ' ' + v.rest : ''}.`,
      `${s.en} is ${v.base}${v.rest ? ' ' + v.rest : ''}.`,
      `${s.en} ${phraseOf(v)}.`,
    ];
    return makeChoiceQuestion({
      key: 'wid:' + v.base, topic: 'continuous',
      instructionTh: 'ดูภาพแล้วตอบคำถาม',
      picture: emoji(`${s.pic}${v.pic}`),
      promptEn: `What is ${pronoun} doing?`,
      explainTh: `กำลังทำ = is/am/are + กริยา-ing → ${right}`,
    }, text(right), wrong.map(text));
  }

  /** "ข้อใดถูกต้อง" – one correct present continuous sentence. */
  function correctSentence() {
    const s = pickOne(SUBJECTS);
    const v = pickOne(VERBS);
    const wrongBe = ['am', 'is', 'are'].find((b) => b !== s.be);
    const rest = v.rest ? ' ' + v.rest : '';
    const right = `${s.en} ${s.be} ${v.ing}${rest}.`;
    const wrong = [
      `${s.en} ${wrongBe} ${v.ing}${rest}.`,
      `${s.en} ${s.be} ${v.base}${rest}.`,
      `${s.en} ${v.ing}${rest}.`,
    ];
    return makeChoiceQuestion({
      key: 'crs:' + s.en + v.base, topic: 'continuous',
      instructionTh: 'ข้อใดถูกต้อง',
      explainTh: `${s.en} + ${s.be} + ${v.ing} → ${right}`,
    }, text(right), wrong.map(text));
  }

  /** "She is dancing." แปลว่า? */
  function continuousMeaning() {
    const s = pickOne(SUBJECTS.filter((x) => x.en !== 'He'));
    const v = pickOne(VERBS.filter((x) => !x.rest));
    const other = pickOne(VERBS.filter((x) => x !== v && !x.rest));
    const right = `${s.th}กำลัง${v.th}`;
    const wrong = [
      `${s.th}${v.th}ทุกวัน`,
      `${s.th}กำลัง${other.th}`,
      `${s.th}${v.th}เสร็จแล้ว`,
    ];
    return makeChoiceQuestion({
      key: 'cmn:' + s.en + v.base, topic: 'continuous',
      instructionTh: 'ประโยคนี้แปลว่าอะไร',
      promptEn: `${s.en} ${s.be} ${v.ing}.`,
      explainTh: `${s.be} + ${v.ing} = กำลัง${v.th} (ทำอยู่ตอนนี้)`,
    }, text(right), wrong.map(text));
  }

  /** Hand-written items about the present continuous. */
  const CONTINUOUS_ITEMS = [
    { prompt: 'A: What are you doing?\nB: ___', options: ['I am reading.', 'I read.', 'I am read.', 'I reading.'], explain: 'What are you doing? ตอบ I am + -ing' },
    { prompt: 'A: What are they doing?\nB: They are ___.', options: ['playing', 'play', 'plays', 'played'], explain: 'are + กริยา-ing' },
    { prompt: 'Look! The bird ___ flying.', options: ['is', 'are', 'am', 'do'], explain: 'The bird (ตัวเดียว) ใช้ is' },
    { prompt: 'The children are ___ in the pool.', options: ['swimming', 'swiming', 'swim', 'swims'], explain: 'swim → swimming (เพิ่ม m)' },
    { prompt: 'Mom is ___ dinner.', options: ['cooking', 'cook', 'cookking', 'cooks'], explain: 'cook → cooking (เติม -ing ได้เลย)' },
    { prompt: 'ข้อใดเป็นประโยค "กำลังทำ"', options: ['He is running.', 'He runs every day.', 'He can run.', 'He likes running.'], explain: 'กำลังทำ = is/am/are + -ing' },
    { prompt: 'Is she sleeping?  Yes, she ___.', options: ['is', 'are', 'does', 'am'], explain: 'ถามด้วย Is ตอบด้วย is' },
    { prompt: 'Are you eating?  No, I ___.', options: ["am not", "isn't", "aren't", "don't"], explain: 'I ใช้ am → No, I am not.' },
  ];

  function continuousBankItem() {
    const i = randomInt(0, CONTINUOUS_ITEMS.length - 1);
    const item = CONTINUOUS_ITEMS[i];
    const isThai = /[ก-๙]/.test(item.prompt);
    return makeChoiceQuestion({
      key: 'cbi:' + i, topic: 'continuous',
      instructionTh: isThai ? item.prompt : 'เลือกคำตอบที่ถูกต้อง',
      promptEn: isThai ? null : item.prompt,
      explainTh: item.explain,
    }, text(item.options[0]), item.options.slice(1).map(text));
  }

  /** Hear "He is swimming." → choose the picture. */
  function listenContinuous() {
    const s = pickOne(THIRD_PERSON);
    const verbs = withPicture();
    const v = pickOne(verbs);
    const wrong = pickDistinct(verbs, 3, (x) => x !== v);
    const sentence = `${s.en} is ${phraseOf(v)}.`;
    return asListening(makeChoiceQuestion({
      key: 'lcn:' + v.base, topic: 'continuous',
      explainTh: `ได้ยิน "${sentence}" = ${s.th}กำลัง${v.th}`,
    }, emoji(v.pic), wrong.map((w) => emoji(w.pic))), sentence);
  }

  /** Tiles: "swim" is given, build the ending "ming". Decoy "e" teaches the e-rule. */
  function writeIngForm() {
    const v = pickOne(VERBS);
    const letters = v.ing.split('');
    const stem = v.rule === 'e' ? v.base.length - 1 : v.base.length; // letters kept from the base
    const given = letters.map((_, i) => i).filter((i) => i < stem);
    const extra = v.rule === 'e' ? ['e'] : v.rule === 'double' ? [] : [v.base[v.base.length - 1]];
    const decoys = extra.concat(pickDistinct(['e', 'n', 's', 'd'], 1, (ch) => !extra.includes(ch)));
    return makeTileQuestion({
      key: 'wig:' + v.base, topic: 'continuous',
      instructionTh: `เติม -ing ให้คำว่า "${v.base}"`,
      picture: v.pic ? emoji(v.pic) : null,
      explainTh: `${v.base} → ${v.ing}: ${RULE_TH[v.rule]}`,
    }, letters, given, decoys);
  }

  /** Picture → "She / is / swimming / ." */
  function writeContinuousSentence() {
    const s = pickOne(THIRD_PERSON);
    const v = pickOne(withPicture());
    const words = [s.en, 'is'].concat(phraseOf(v).split(' '), ['.']);
    const decoys = [v.base];
    return makeTileQuestion({
      key: 'wcs:' + v.base, topic: 'continuous',
      instructionTh: 'เรียงคำให้เป็นประโยคตามภาพ',
      picture: emoji(`${s.pic}${v.pic}`),
      explainTh: `${P2.prettySentence(words.join(' '))} = ${s.th}กำลัง${v.th}`,
    }, words, [words.length - 1], decoys, ' ');
  }

  P2.EXTRA_RECIPES.continuous = {
    choice: [ingSpelling, ingSpelling, beVerbChoice, whatIsDoing, whatIsDoing, correctSentence, continuousMeaning, continuousBankItem],
    listening: [listenContinuous],
    writing: [writeIngForm, writeIngForm, writeContinuousSentence],
  };

  // ===========================================================================
  // 3. WRITING FROM THE BASICS
  // ===========================================================================

  const ALPHABET = 'abcdefghijklmnopqrstuvwxyz'.split('');
  const LOOKALIKE_DECOYS = { b: 'd', d: 'b', p: 'q', q: 'p', m: 'n', n: 'm', u: 'n', w: 'm', i: 'l', l: 'i' };

  /** All vocabulary words with a picture, letters only, 3–6 long. */
  function pictureWords() {
    const words = [];
    P2.VOCABULARY_TOPICS.forEach((t) => t.words.forEach((w) => {
      if (w.pic && /^[a-z]{3,6}$/.test(w.en)) words.push(w);
    }));
    return words;
  }

  // ---- Level 1: letters ----------------------------------------------------

  /** "CAT" → write it in small letters: c a t */
  function capitalToSmallWord() {
    const w = pickOne(pictureWords());
    const letters = w.en.split('');
    const decoys = [...new Set(letters.map((ch) => LOOKALIKE_DECOYS[ch]).filter(Boolean))]
      .filter((ch) => !letters.includes(ch)).slice(0, 2);
    while (decoys.length < 2) {
      const ch = pickOne(ALPHABET);
      if (!letters.includes(ch) && !decoys.includes(ch)) decoys.push(ch);
    }
    return makeTileQuestion({
      key: 'w1s:' + w.en, topic: 'writing-1',
      instructionTh: 'เขียนคำนี้ด้วยตัวพิมพ์เล็ก',
      promptEn: w.en.toUpperCase(),
      picture: emoji(w.pic),
      explainTh: `${w.en.toUpperCase()} → ${w.en} (${w.th})`,
    }, letters, [], decoys);
  }

  /** "a b c _ e f _" – fill the missing letters (small or capital). */
  function alphabetGaps() {
    const capital = Math.random() < 0.4;
    const start = randomInt(0, ALPHABET.length - 6);
    let letters = ALPHABET.slice(start, start + 6);
    if (capital) letters = letters.map((ch) => ch.toUpperCase());
    const blanks = shuffle([1, 2, 3, 4, 5]).slice(0, 2);
    const given = letters.map((_, i) => i).filter((i) => !blanks.includes(i));
    const near = ALPHABET.slice(Math.max(0, start - 3), start + 9)
      .map((ch) => (capital ? ch.toUpperCase() : ch))
      .filter((ch) => !letters.includes(ch));
    const q = makeTileQuestion({
      key: 'w1a:' + start + capital, topic: 'writing-1',
      instructionTh: `เติมตัวอักษรที่หายไปตามลำดับ (ตัวพิมพ์${capital ? 'ใหญ่' : 'เล็ก'})`,
      explainTh: 'เรียงตามลำดับ A–Z',
    }, letters, given, pickDistinct(near, 2));
    q.displayAnswer = letters.join(' ');
    return q;
  }

  /** Names and days start with a capital: choose M or m for "Monday". */
  const PROPER_NOUNS = ['Ben', 'Tom', 'Nok', 'Ploy', 'Mali', 'Anna', 'Monday', 'Friday', 'Sunday', 'Thailand', 'Bangkok'];

  function capitalStart() {
    const word = pickOne(PROPER_NOUNS);
    const letters = word.split('');
    const first = letters[0];
    const lookalike = (LOOKALIKE_DECOYS[first.toLowerCase()]
      || pickOne(['a', 'e', 'o'].filter((ch) => ch !== first.toLowerCase()))).toUpperCase();
    return makeTileQuestion({
      key: 'w1c:' + word, topic: 'writing-1',
      instructionTh: 'เติมตัวอักษรตัวแรกให้ถูกต้อง (ชื่อคน วัน และประเทศ ขึ้นต้นด้วยตัวพิมพ์ใหญ่)',
      explainTh: `${word} ขึ้นต้นด้วยตัวพิมพ์ใหญ่ "${first}"`,
    }, letters, letters.map((_, i) => i).slice(1), [first.toLowerCase(), lookalike]);
  }

  /** Small letter → the matching capital letter, for 3 letters in a row. */
  function smallToCapital() {
    const picks = shuffle(ALPHABET).slice(0, 3);
    const solution = picks.map((ch) => ch.toUpperCase());
    const decoys = picks.map((ch) => LOOKALIKE_DECOYS[ch]).filter(Boolean).map((ch) => ch.toUpperCase())
      .filter((ch) => !solution.includes(ch)).slice(0, 2);
    const q = makeTileQuestion({
      key: 'w1k:' + picks.join(''), topic: 'writing-1',
      instructionTh: 'เขียนตัวพิมพ์ใหญ่ของตัวอักษรเหล่านี้ตามลำดับ',
      promptEn: picks.join('   '),
      explainTh: picks.map((ch) => `${ch} → ${ch.toUpperCase()}`).join(', '),
    }, solution, [], decoys.length ? decoys : [pickOne(ALPHABET).toUpperCase()]);
    q.displayAnswer = solution.join(' ');
    return q;
  }

  // ---- Level 2: words ------------------------------------------------------

  /** Spell the whole word from a picture (letters + 2 decoys). */
  function spellFromPicture() {
    const w = pickOne(pictureWords());
    const letters = w.en.split('');
    const decoys = pickDistinct(ALPHABET, 2, (ch) => !letters.includes(ch));
    return makeTileQuestion({
      key: 'w2p:' + w.en, topic: 'writing-2',
      instructionTh: 'ดูภาพแล้วเขียนคำ',
      picture: emoji(w.pic),
      explainTh: `${w.pic} = ${w.en} (${w.th})`,
    }, letters, [], decoys);
  }

  /** "เขียนตามคำบอก" – hear the word, spell it (no picture). */
  function dictationWord(topicId) {
    const w = pickOne(pictureWords());
    const letters = w.en.split('');
    const decoys = pickDistinct(ALPHABET, 2, (ch) => !letters.includes(ch));
    const q = makeTileQuestion({
      key: 'w2d:' + w.en, topic: topicId || 'writing-2',
      instructionTh: 'เขียนตามคำบอก: ฟังแล้วเขียนคำ',
      explainTh: `${w.en} = ${w.th} ${w.pic}`,
    }, letters, [], decoys);
    q.audio = w.en;
    return q;
  }

  /** Fill in missing letters of a picture word (1–2 blanks). */
  function missingLettersWord() {
    const w = pickOne(pictureWords());
    const letters = w.en.split('');
    const blanks = shuffle(letters.map((_, i) => i)).slice(0, letters.length <= 3 ? 1 : 2);
    const given = letters.map((_, i) => i).filter((i) => !blanks.includes(i));
    const decoys = pickDistinct(ALPHABET, 2, (ch) => !blanks.some((b) => letters[b] === ch));
    return makeTileQuestion({
      key: 'w2m:' + w.en, topic: 'writing-2',
      instructionTh: 'เติมตัวอักษรที่หายไป',
      picture: emoji(w.pic),
      explainTh: `${w.en} (${w.th})`,
    }, letters, given, decoys);
  }

  // ---- Level 3: sentences --------------------------------------------------

  const FRUIT_PLURALS = { apple: 'apples', banana: 'bananas', mango: 'mangoes', orange: 'oranges', grapes: 'grapes', watermelon: 'watermelons', pineapple: 'pineapples', coconut: 'coconuts', strawberry: 'strawberries' };

  /** Sentence patterns with a matching picture. Each returns { words, picture, th }. */
  const SENTENCE_PATTERNS = [
    () => {
      const w = pickOne(vocabTopicById.animals.words.filter((x) => x.pic));
      const article = /^[aeiou]/.test(w.en) ? 'an' : 'a';
      return { words: ['This', 'is', article, w.en, '.'], picture: emoji(w.pic), th: `นี่คือ${w.th}` };
    },
    () => {
      const w = pickOne(vocabTopicById.fruits.words);
      return { words: ['I', 'like', FRUIT_PLURALS[w.en], '.'], picture: emoji(w.pic), th: `ฉันชอบ${w.th}` };
    },
    () => {
      const w = pickOne(vocabTopicById.actions.words.filter((x) => x.pic));
      return { words: ['I', 'can'].concat(w.en.split(' '), ['.']), picture: emoji(w.pic), th: `ฉัน${w.th}ได้` };
    },
    () => {
      const c = pickOne(colorWords);
      return { words: ['It', 'is', c.en, '.'], picture: swatch(c.swatch), th: `มันคือ${c.th}` };
    },
    () => {
      const w = pickOne(vocabTopicById.weather.words);
      return { words: ['It', 'is', w.en, 'today', '.'], picture: emoji(w.pic), th: `วันนี้${w.th}` };
    },
    () => {
      const thing = pickOne(countables.filter((c) => c.plural !== 'fish'));
      const n = randomInt(2, 5);
      return {
        words: ['I', 'have', NUMBER_WORDS[n], thing.plural, '.'],
        picture: { type: 'count', value: thing.pic, n },
        th: `ฉันมี ${thing.plural} ${n} ${thing.pic}`,
      };
    },
    () => {
      const subject = pickOne(sceneSubjects.filter((s) => !s.en.includes(' ')));
      const object = pickOne(['box', 'table']);
      const pos = pickOne(sceneLayouts[object]);
      return {
        words: ['The', subject.en, 'is'].concat(pos.split(' '), ['the', object, '.']),
        given: [0, 1], // "The cat" is given, so the sentence can only be built one way
        picture: makeScene(subject, object, pos),
        th: `${subject.en} อยู่ ${pos} ${object}`,
      };
    },
  ];

  /** Picture → put the word tiles in order; first word needs its capital. */
  function buildSentence(topicId) {
    const pattern = pickOne(SENTENCE_PATTERNS)();
    const words = pattern.words;
    const first = words[0];
    const given = (pattern.given || []).concat([words.length - 1]);
    const decoys = first === 'I' || given.includes(0) ? [] : [first.toLowerCase()];
    return makeTileQuestion({
      key: 'w3b:' + words.join('_'), topic: topicId || 'writing-3',
      instructionTh: 'เรียงคำให้เป็นประโยคตามภาพ (ขึ้นต้นด้วยตัวพิมพ์ใหญ่ จบด้วย .)',
      picture: pattern.picture,
      explainTh: `${P2.prettySentence(words.join(' '))} = ${pattern.th}`,
    }, words, given, decoys, ' ');
  }

  /** Hear a sentence → build it from word tiles. */
  function dictationSentence(topicId) {
    const pattern = pickOne(SENTENCE_PATTERNS)();
    const words = pattern.words;
    const q = makeTileQuestion({
      key: 'w3d:' + words.join('_'), topic: topicId || 'writing-3',
      instructionTh: 'เขียนตามคำบอก: ฟังแล้วเรียงคำให้เป็นประโยค',
      explainTh: `${P2.prettySentence(words.join(' '))} = ${pattern.th}`,
    }, words, (pattern.given || []).concat([words.length - 1]), [], ' ');
    q.audio = P2.prettySentence(words.join(' '));
    return q;
  }

  /** Choose the end mark: . or ? */
  const PUNCTUATION_SENTENCES = [
    ['What', 'is', 'your', 'name', '?'], ['How', 'are', 'you', '?'], ['Can', 'you', 'swim', '?'],
    ['Where', 'is', 'the', 'cat', '?'], ['I', 'am', 'happy', '.'], ['She', 'is', 'my', 'sister', '.'],
    ['This', 'is', 'my', 'bag', '.'], ['How', 'old', 'are', 'you', '?'],
  ];

  function endMark() {
    const words = pickOne(PUNCTUATION_SENTENCES);
    const isQuestion = words[words.length - 1] === '?';
    return makeTileQuestion({
      key: 'w3e:' + words.join('_'), topic: 'writing-3',
      instructionTh: 'เติมเครื่องหมายท้ายประโยค (. หรือ ?)',
      explainTh: isQuestion ? 'ประโยคคำถามจบด้วย ?' : 'ประโยคบอกเล่าจบด้วย .',
    }, words, words.map((_, i) => i).slice(0, -1), [isQuestion ? '.' : '?', ','], ' ');
  }

  P2.EXTRA_RECIPES['writing-1'] = {
    writing: [capitalToSmallWord, capitalToSmallWord, alphabetGaps, alphabetGaps, capitalStart, smallToCapital],
  };
  P2.EXTRA_RECIPES['writing-2'] = {
    writing: [spellFromPicture, spellFromPicture, missingLettersWord, () => dictationWord('writing-2')],
  };
  P2.EXTRA_RECIPES['writing-3'] = {
    writing: [() => buildSentence('writing-3'), () => buildSentence('writing-3'), () => dictationSentence('writing-3'), endMark],
  };
  // In the mock exam the "writing" topic mixes words and sentences.
  P2.EXTRA_RECIPES.writing = {
    writing: [() => buildSentence('writing'), () => buildSentence('writing'), () => dictationWord('writing'), () => dictationSentence('writing')],
  };
})();
