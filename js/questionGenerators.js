/**
 * questionGenerators.js
 * -----------------------------------------------------------------------------
 * Turns the word and sentence banks into test questions.
 *
 * QUESTION MODEL (every generator returns this shape):
 * {
 *   key:          unique string, used to avoid duplicate questions in one test
 *   topic:        topic id (see P2.TOPICS)
 *   part:         'listening' | 'choice' | 'writing'
 *   kind:         'choice'  -> pick one option (ก ข ค ง)
 *                 'spell'   -> build a word with letter tiles
 *   instructionTh Thai instruction line, as printed on a school paper
 *   promptEn:     (optional) English text shown big
 *   passage:      (optional) reading text
 *   audio:        (optional) English text spoken by the device (listening)
 *   picture:      (optional) display object, see "DISPLAY OBJECTS" below
 *   options:      [{ display }]          (choice only)
 *   correctIndex: index of right option  (choice only)
 *   answer:       the word to build      (spell only)
 *   template:     ['c', null, 't']       (spell only, null = blank)
 *   tiles:        ['a', 'o', 'e']        (spell only, letters to tap)
 *   explainTh:    Thai explanation shown in the review
 * }
 *
 * DISPLAY OBJECTS (rendered by app.js):
 *   { type: 'text',   value: 'cat' }
 *   { type: 'emoji',  value: '🐱' }
 *   { type: 'swatch', value: '#e53935' }
 *   { type: 'count',  value: '🍎', n: 5 }
 *   { type: 'scene',  subject: '🐱', object: 'box' | 'table', pos: 'in' | 'on' | 'under' | 'next to' }
 * -----------------------------------------------------------------------------
 */
window.P2 = window.P2 || {};

(function () {
  'use strict';

  // ---------------------------------------------------------------------------
  // Small helpers
  // ---------------------------------------------------------------------------

  /** Random integer in [min, max]. */
  function randomInt(min, max) {
    return min + Math.floor(Math.random() * (max - min + 1));
  }

  /** Random element of an array. */
  function pickOne(list) {
    return list[Math.floor(Math.random() * list.length)];
  }

  /** New array, shuffled (Fisher–Yates). */
  function shuffle(list) {
    const copy = list.slice();
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  }

  /** Pick `count` distinct elements from `list` that pass `isAllowed`. */
  function pickDistinct(list, count, isAllowed) {
    return shuffle(list.filter(isAllowed || (() => true))).slice(0, count);
  }

  const text = (value) => ({ type: 'text', value });
  const emoji = (value) => ({ type: 'emoji', value });
  const swatch = (value) => ({ type: 'swatch', value });

  /**
   * Builds a multiple-choice question: shuffles the options and records
   * where the correct one ended up.
   * @param {object} base        question fields (key, topic, instructionTh, ...)
   * @param {object} correct     display object of the right answer
   * @param {object[]} wrong     display objects of the distractors
   */
  function makeChoiceQuestion(base, correct, wrong) {
    const options = shuffle([{ display: correct, isCorrect: true }]
      .concat(wrong.map((display) => ({ display, isCorrect: false }))));
    return Object.assign({ part: 'choice', kind: 'choice' }, base, {
      options: options.map((o) => ({ display: o.display })),
      correctIndex: options.findIndex((o) => o.isCorrect),
    });
  }

  // ---------------------------------------------------------------------------
  // Topic registry
  // ---------------------------------------------------------------------------

  const vocabTopicById = {};
  P2.VOCABULARY_TOPICS.forEach((topic) => { vocabTopicById[topic.id] = topic; });

  /** All selectable topics (vocabulary units + skills), shown in settings. */
  P2.TOPICS = [
    { id: 'alphabet', nameTh: 'ตัวอักษร A–Z (Alphabet)', semester: 1 },
    { id: 'numbers', nameTh: 'ตัวเลขและการนับ (Numbers)', semester: 1 },
  ].concat(
    P2.VOCABULARY_TOPICS.map((t) => ({ id: t.id, nameTh: t.nameTh, semester: t.semester })),
    [
      { id: 'days', nameTh: 'วันในสัปดาห์ (Days)', semester: 2 },
      { id: 'prepositions', nameTh: 'บอกตำแหน่ง in / on / under (Where?)', semester: 2 },
      { id: 'grammar', nameTh: 'ไวยากรณ์และประโยค (Grammar)', semester: 0 },
      { id: 'dialogue', nameTh: 'บทสนทนา (Conversation)', semester: 0 },
      { id: 'classroom', nameTh: 'คำสั่งในห้องเรียน (Classroom language)', semester: 0 },
      { id: 'reading', nameTh: 'การอ่าน (Reading)', semester: 0 },
    ]
  );

  P2.topicName = function (topicId) {
    const topic = P2.TOPICS.find((t) => t.id === topicId);
    return topic ? topic.nameTh : topicId;
  };

  /** English words that appear in more than one topic (e.g. "orange"). */
  const ambiguousWords = (function () {
    const seen = {};
    const twice = new Set();
    P2.VOCABULARY_TOPICS.forEach((topic) => topic.words.forEach((word) => {
      if (seen[word.en]) twice.add(word.en);
      seen[word.en] = true;
    }));
    return twice;
  })();

  /** All real words in the app; spelling distractors must not be one of these. */
  const allRealWords = new Set();
  P2.VOCABULARY_TOPICS.forEach((t) => t.words.forEach((w) => allRealWords.add(w.en)));

  // ---------------------------------------------------------------------------
  // Vocabulary generators (work for every topic in vocabulary.js)
  // ---------------------------------------------------------------------------

  /** "ภาพนี้คืออะไร" – picture → English word. */
  function pictureToWord(topicId) {
    const topic = vocabTopicById[topicId];
    const withPic = topic.words.filter((w) => w.pic);
    if (withPic.length < 4) return null;
    const word = pickOne(withPic);
    const wrong = pickDistinct(topic.words, 3, (w) => w.en !== word.en);
    return makeChoiceQuestion({
      key: 'p2w:' + word.en, topic: topicId,
      instructionTh: 'ภาพนี้ตรงกับคำใด',
      picture: emoji(word.pic),
      explainTh: `${word.pic} = ${word.en} (${word.th})`,
    }, text(word.en), wrong.map((w) => text(w.en)));
  }

  /** "ข้อใดคือ dog" – English word → picture. */
  function wordToPicture(topicId) {
    const topic = vocabTopicById[topicId];
    const withPic = topic.words.filter((w) => w.pic);
    if (withPic.length < 4) return null;
    const word = pickOne(withPic);
    const wrong = pickDistinct(withPic, 3, (w) => w.en !== word.en);
    return makeChoiceQuestion({
      key: 'w2p:' + word.en, topic: topicId,
      instructionTh: 'ข้อใดคือภาพของคำนี้',
      promptEn: word.en,
      explainTh: `${word.en} = ${word.th} ${word.pic}`,
    }, emoji(word.pic), wrong.map((w) => emoji(w.pic)));
  }

  /** "แมว ภาษาอังกฤษคือข้อใด" – Thai → English. */
  function thaiToEnglish(topicId) {
    const topic = vocabTopicById[topicId];
    const word = pickOne(topic.words);
    const wrong = pickDistinct(topic.words, 3, (w) => w.en !== word.en);
    return makeChoiceQuestion({
      key: 't2e:' + word.en, topic: topicId,
      instructionTh: `"${word.th}" ภาษาอังกฤษคือข้อใด`,
      explainTh: `${word.th} = ${word.en}`,
    }, text(word.en), wrong.map((w) => text(w.en)));
  }

  /** "cat แปลว่าอะไร" – English → Thai. */
  function englishToThai(topicId) {
    const topic = vocabTopicById[topicId];
    const word = pickOne(topic.words);
    const wrong = pickDistinct(topic.words, 3, (w) => w.en !== word.en && w.th !== word.th);
    return makeChoiceQuestion({
      key: 'e2t:' + word.en, topic: topicId,
      instructionTh: 'คำนี้แปลว่าอะไร',
      promptEn: word.en,
      explainTh: `${word.en} = ${word.th}`,
    }, text(word.th), wrong.map((w) => text(w.th)));
  }

  /**
   * Creates plausible misspellings of a word, the way P2 papers do:
   * swapped letters, wrong vowel, missing letter, doubled letter.
   */
  function misspellings(word) {
    const vowels = ['a', 'e', 'i', 'o', 'u'];
    const results = new Set();
    for (let i = 1; i < word.length - 1; i++) {             // swap (not the first letter)
      if (word[i] !== word[i + 1]) results.add(word.slice(0, i) + word[i + 1] + word[i] + word.slice(i + 2));
    }
    for (let i = 0; i < word.length; i++) {                 // wrong vowel
      if (vowels.includes(word[i])) {
        vowels.filter((v) => v !== word[i]).forEach((v) => results.add(word.slice(0, i) + v + word.slice(i + 1)));
      }
    }
    for (let i = 1; i < word.length; i++) {                 // missing letter
      results.add(word.slice(0, i) + word.slice(i + 1));
    }
    for (let i = 1; i < word.length; i++) {                 // doubled letter
      if (!vowels.includes(word[i])) results.add(word.slice(0, i) + word[i] + word.slice(i));
    }
    return [...results].filter((w) => w !== word && w.length >= 2 && !allRealWords.has(w));
  }

  /** "ข้อใดสะกดถูกต้อง" – find the correct spelling. */
  function spelling(topicId) {
    const topic = vocabTopicById[topicId];
    const candidates = topic.words.filter((w) => /^[a-z]{3,}$/.test(w.en));
    if (!candidates.length) return null;
    const word = pickOne(candidates);
    const wrong = shuffle(misspellings(word.en)).slice(0, 3);
    if (wrong.length < 3) return null;
    return makeChoiceQuestion({
      key: 'spl:' + word.en, topic: topicId,
      instructionTh: 'ข้อใดสะกดถูกต้อง',
      picture: word.pic ? emoji(word.pic) : null,
      promptEn: word.pic ? null : `(${word.th})`,
      explainTh: `สะกดถูกต้องคือ ${word.en} (${word.th})`,
    }, text(word.en), wrong.map(text));
  }

  /** "c _ t ตัวอักษรที่หายไปคือข้อใด" – missing letter, multiple choice. */
  function missingLetterChoice(topicId) {
    const topic = vocabTopicById[topicId];
    const candidates = topic.words.filter((w) => /^[a-z]{3,7}$/.test(w.en));
    if (!candidates.length) return null;
    const word = pickOne(candidates);
    const index = randomInt(0, word.en.length - 1);
    const letter = word.en[index];
    const shown = word.en.split('').map((ch, i) => (i === index ? '_' : ch)).join(' ');
    const alphabet = 'abcdefghijklmnoprstuwy'.split('');
    const wrong = pickDistinct(alphabet, 3, (ch) => ch !== letter
      && !allRealWords.has(word.en.slice(0, index) + ch + word.en.slice(index + 1)));
    return makeChoiceQuestion({
      key: 'mlc:' + word.en, topic: topicId,
      instructionTh: 'ตัวอักษรที่หายไปคือข้อใด',
      picture: word.pic ? emoji(word.pic) : null,
      promptEn: shown,
      explainTh: `${word.en} (${word.th}) ตัวที่หายไปคือ "${letter}"`,
    }, text(letter), wrong.map(text));
  }

  /** "ข้อใดเป็นสัตว์" – choose the word that belongs to the category. */
  function categoryMember(topicId) {
    const topic = vocabTopicById[topicId];
    const word = pickOne(topic.words.filter((w) => !ambiguousWords.has(w.en)));
    const otherWords = [];
    P2.VOCABULARY_TOPICS.filter((t) => t.id !== topicId).forEach((t) => {
      t.words.forEach((w) => { if (!ambiguousWords.has(w.en)) otherWords.push(w); });
    });
    const wrong = pickDistinct(otherWords, 3);
    return makeChoiceQuestion({
      key: 'cat:' + word.en, topic: topicId,
      instructionTh: `ข้อใดเป็น${topic.groupTh}`,
      explainTh: `${word.en} (${word.th}) เป็น${topic.groupTh}`,
    }, text(word.en), wrong.map((w) => text(w.en)));
  }

  /** "ข้อใดไม่เข้าพวก" – odd one out (3 from this topic, 1 from another). */
  function oddOneOut(topicId) {
    const topic = vocabTopicById[topicId];
    if (topic.oddOneOut === false) return null;
    const sameGroup = pickDistinct(topic.words, 3, (w) => !ambiguousWords.has(w.en));
    const otherTopic = pickOne(P2.VOCABULARY_TOPICS.filter((t) => t.id !== topicId && t.oddOneOut !== false));
    const odd = pickOne(otherTopic.words.filter((w) => !ambiguousWords.has(w.en)));
    return makeChoiceQuestion({
      key: 'odd:' + odd.en + ':' + topicId, topic: topicId,
      instructionTh: 'ข้อใดไม่เข้าพวก',
      explainTh: `${odd.en} (${odd.th}) ไม่ใช่${topic.groupTh} ส่วนข้ออื่นเป็น${topic.groupTh}`,
    }, text(odd.en), sameGroup.map((w) => text(w.en)));
  }

  // ---------------------------------------------------------------------------
  // Colours
  // ---------------------------------------------------------------------------

  const colorWords = vocabTopicById.colors.words;

  /** Colour swatch → colour word. */
  function swatchToColorWord() {
    const color = pickOne(colorWords);
    const wrong = pickDistinct(colorWords, 3, (c) => c.en !== color.en);
    return makeChoiceQuestion({
      key: 's2c:' + color.en, topic: 'colors',
      instructionTh: 'สีนี้คือสีอะไร',
      picture: swatch(color.swatch),
      explainTh: `${color.en} = ${color.th}`,
    }, text(color.en), wrong.map((c) => text(c.en)));
  }

  /** Colour word → swatch. */
  function colorWordToSwatch() {
    const color = pickOne(colorWords);
    const wrong = pickDistinct(colorWords, 3, (c) => c.en !== color.en);
    return makeChoiceQuestion({
      key: 'c2s:' + color.en, topic: 'colors',
      instructionTh: 'ข้อใดคือสีนี้',
      promptEn: color.en,
      explainTh: `${color.en} = ${color.th}`,
    }, swatch(color.swatch), wrong.map((c) => swatch(c.swatch)));
  }

  /** "What color is the banana?" */
  function colorOfThing() {
    const thing = pickOne(P2.COLORED_THINGS);
    const wrong = pickDistinct(colorWords, 3, (c) => c.en !== thing.color);
    const colorTh = colorWords.find((c) => c.en === thing.color).th;
    return makeChoiceQuestion({
      key: 'col:' + thing.en, topic: 'colors',
      instructionTh: 'ดูภาพแล้วตอบคำถาม',
      picture: emoji(thing.pic),
      promptEn: `What color is the ${thing.en}?`,
      explainTh: `The ${thing.en} is ${thing.color}. (${colorTh})`,
    }, text(`It is ${thing.color}.`), wrong.map((c) => text(`It is ${c.en}.`)));
  }

  // ---------------------------------------------------------------------------
  // Numbers and counting
  // ---------------------------------------------------------------------------

  /** Pairs that Thai children often mix up (thirteen / thirty ...). */
  const confusingNumbers = { 13: 30, 14: 40, 15: 50, 16: 60, 17: 70, 18: 80, 19: 90, 30: 13, 40: 14, 50: 15, 60: 16, 70: 17, 80: 18, 90: 19, 12: 20, 20: 12 };

  /**
   * Distractor numbers close to the answer, including the classic
   * confusion (thirteen / thirty). `exclude` = values that must not appear.
   */
  function numberDistractors(number, exclude) {
    const banned = new Set([number.value].concat(exclude || []));
    const wrong = [];
    const twin = confusingNumbers[number.value];
    if (twin && !banned.has(twin)) {
      wrong.push(P2.NUMBERS.find((n) => n.value === twin));
      banned.add(twin);
    }
    const byDistance = shuffle(P2.NUMBERS.filter((n) => !banned.has(n.value)))
      .sort((a, b) => Math.abs(a.value - number.value) - Math.abs(b.value - number.value));
    return wrong.concat(shuffle(byDistance.slice(0, 5))).slice(0, 3);
  }

  function digitToWord() {
    const number = pickOne(P2.NUMBERS);
    return makeChoiceQuestion({
      key: 'd2w:' + number.value, topic: 'numbers',
      instructionTh: 'ตัวเลขนี้อ่านว่าอะไร',
      promptEn: String(number.value),
      explainTh: `${number.value} = ${number.en}`,
    }, text(number.en), numberDistractors(number).map((n) => text(n.en)));
  }

  function wordToDigit() {
    const number = pickOne(P2.NUMBERS);
    return makeChoiceQuestion({
      key: 'w2d:' + number.value, topic: 'numbers',
      instructionTh: 'คำนี้คือตัวเลขใด',
      promptEn: number.en,
      explainTh: `${number.en} = ${number.value}`,
    }, text(String(number.value)), numberDistractors(number).map((n) => text(String(n.value))));
  }

  /** Things that are easy to count, with their plural form. */
  const countables = [
    { pic: '🍎', plural: 'apples' }, { pic: '🐱', plural: 'cats' }, { pic: '🐶', plural: 'dogs' },
    { pic: '🐦', plural: 'birds' }, { pic: '🦆', plural: 'ducks' }, { pic: '🍌', plural: 'bananas' },
    { pic: '⚽', plural: 'balls' }, { pic: '✏️', plural: 'pencils' }, { pic: '⭐', plural: 'stars' },
    { pic: '🎈', plural: 'balloons' }, { pic: '🚗', plural: 'cars' }, { pic: '🥚', plural: 'eggs' },
    { pic: '🐟', plural: 'fish' }, { pic: '📕', plural: 'books' },
  ];

  /** "How many apples are there?" */
  function counting() {
    const thing = pickOne(countables);
    const count = randomInt(2, 10);
    const number = P2.NUMBERS.find((n) => n.value === count);
    const wrong = pickDistinct(P2.NUMBERS.filter((n) => n.value <= 12), 3, (n) => n.value !== count && Math.abs(n.value - count) <= 3);
    return makeChoiceQuestion({
      key: 'cnt:' + thing.plural, topic: 'numbers',
      instructionTh: 'นับแล้วตอบคำถาม',
      picture: { type: 'count', value: thing.pic, n: count },
      promptEn: `How many ${thing.plural} are there?`,
      explainTh: `มี ${count} = ${number.en}`,
    }, text(number.en), wrong.map((n) => text(n.en)));
  }

  /** "one, two, three, ___" – what comes next. */
  function numberSequence() {
    const start = randomInt(1, 16);
    const seq = P2.NUMBERS.filter((n) => n.value >= start && n.value < start + 4);
    const answer = seq[3];
    const wrong = numberDistractors(answer, seq.slice(0, 3).map((n) => n.value));
    return makeChoiceQuestion({
      key: 'seq:' + start, topic: 'numbers',
      instructionTh: 'ตัวเลขถัดไปคือข้อใด',
      promptEn: seq.slice(0, 3).map((n) => n.en).join(', ') + ', ___',
      explainTh: `${seq.map((n) => n.value).join(', ')} → ${answer.en}`,
    }, text(answer.en), wrong.map((n) => text(n.en)));
  }

  // ---------------------------------------------------------------------------
  // Days of the week
  // ---------------------------------------------------------------------------

  function dayAfter() {
    const i = randomInt(0, 6);
    const answer = P2.DAYS[(i + 1) % 7];
    const wrong = pickDistinct(P2.DAYS, 3, (d) => d !== answer && d !== P2.DAYS[i]);
    return makeChoiceQuestion({
      key: 'dya:' + i, topic: 'days',
      instructionTh: 'วันถัดไปคือวันอะไร',
      promptEn: `${P2.DAYS[i].en} → ___`,
      explainTh: `หลัง ${P2.DAYS[i].en} คือ ${answer.en} (${answer.th})`,
    }, text(answer.en), wrong.map((d) => text(d.en)));
  }

  function dayThaiToEnglish() {
    const day = pickOne(P2.DAYS);
    const wrong = pickDistinct(P2.DAYS, 3, (d) => d !== day);
    return makeChoiceQuestion({
      key: 'dyt:' + day.en, topic: 'days',
      instructionTh: `"${day.th}" ภาษาอังกฤษคือข้อใด`,
      explainTh: `${day.th} = ${day.en}`,
    }, text(day.en), wrong.map((d) => text(d.en)));
  }

  function daySpelling() {
    const day = pickOne(P2.DAYS);
    const wrong = shuffle(misspellings(day.en.toLowerCase()))
      .slice(0, 3).map((w) => w[0].toUpperCase() + w.slice(1));
    return makeChoiceQuestion({
      key: 'dys:' + day.en, topic: 'days',
      instructionTh: `"${day.th}" สะกดอย่างไร`,
      explainTh: `${day.th} = ${day.en} (ขึ้นต้นด้วยตัวพิมพ์ใหญ่เสมอ)`,
    }, text(day.en), wrong.map(text));
  }

  // ---------------------------------------------------------------------------
  // Alphabet
  // ---------------------------------------------------------------------------

  const LETTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');

  /** Letters children typically confuse in lowercase. */
  const lookAlikes = { B: ['d', 'p', 'q'], D: ['b', 'p', 'q'], P: ['q', 'b', 'd'], Q: ['p', 'g', 'd'], M: ['n', 'w', 'u'], N: ['m', 'h', 'u'], W: ['m', 'v', 'u'], G: ['q', 'j', 'y'], H: ['n', 'k', 'b'] };

  function capitalToSmall() {
    const letter = pickOne(LETTERS);
    const small = letter.toLowerCase();
    const wrong = (lookAlikes[letter] || pickDistinct(LETTERS, 3, (l) => l !== letter).map((l) => l.toLowerCase())).slice(0, 3);
    return makeChoiceQuestion({
      key: 'cap:' + letter, topic: 'alphabet',
      instructionTh: 'ตัวพิมพ์เล็กของตัวอักษรนี้คือข้อใด',
      promptEn: letter,
      explainTh: `${letter} ตัวพิมพ์เล็กคือ ${small}`,
    }, text(small), wrong.map(text));
  }

  function letterAfter() {
    const i = randomInt(0, LETTERS.length - 4);
    const answer = LETTERS[i + 3];
    const shown = LETTERS.slice(i, i + 3);
    const nearby = LETTERS.slice(Math.max(0, i - 2), i + 8);
    const wrong = pickDistinct(nearby, 3, (l) => l !== answer && !shown.includes(l));
    return makeChoiceQuestion({
      key: 'lta:' + i, topic: 'alphabet',
      instructionTh: 'ตัวอักษรถัดไปคือข้อใด',
      promptEn: `${LETTERS[i]}  ${LETTERS[i + 1]}  ${LETTERS[i + 2]}  ___`,
      explainTh: `${LETTERS.slice(i, i + 4).join(' ')}`,
    }, text(answer), wrong.map(text));
  }

  /** "คำใดขึ้นต้นด้วยตัว b" – beginning letter. */
  function beginningLetter() {
    const words = [];
    P2.VOCABULARY_TOPICS.forEach((t) => t.words.forEach((w) => { if (w.pic && /^[a-z]+$/.test(w.en)) words.push(w); }));
    const word = pickOne(words);
    const first = word.en[0];
    const wrong = pickDistinct(words, 3, (w) => w.en[0] !== first);
    return makeChoiceQuestion({
      key: 'beg:' + word.en, topic: 'alphabet',
      instructionTh: `ภาพใดเป็นคำที่ขึ้นต้นด้วยตัว "${first}"`,
      explainTh: `${word.pic} ${word.en} ขึ้นต้นด้วยตัว ${first}`,
    }, emoji(word.pic), wrong.map((w) => emoji(w.pic)));
  }

  // ---------------------------------------------------------------------------
  // Prepositions (in / on / under / next to)
  // ---------------------------------------------------------------------------

  const sceneSubjects = [
    { pic: '🐱', en: 'cat' }, { pic: '🐶', en: 'dog' }, { pic: '⚽', en: 'ball' },
    { pic: '🐰', en: 'rabbit' }, { pic: '🧸', en: 'teddy bear' }, { pic: '🐦', en: 'bird' },
  ];

  /** Positions that can be drawn for each object. */
  const sceneLayouts = { box: ['in', 'on', 'next to'], table: ['on', 'under', 'next to'] };

  function makeScene(subject, object, pos) {
    return { type: 'scene', subject: subject.pic, object, pos };
  }

  function sceneSentence(subject, object, pos) {
    return `The ${subject.en} is ${pos} the ${object}.`;
  }

  /** Picture → "It is under the table." */
  function whereIsIt() {
    const subject = pickOne(sceneSubjects);
    const object = pickOne(['box', 'table']);
    const pos = pickOne(sceneLayouts[object]);
    // Four answer phrases; for the table "in the table" makes no sense,
    // so "in the box" is used as the fourth choice there.
    const phrases = ['in', 'on', 'under', 'next to'].map((p) =>
      (object === 'table' && p === 'in') ? 'in the box' : `${p} the ${object}`);
    const correctPhrase = `${pos} the ${object}`;
    const wrong = phrases.filter((p) => p !== correctPhrase);
    return makeChoiceQuestion({
      key: 'whr:' + subject.en + object + pos, topic: 'prepositions',
      instructionTh: 'ดูภาพแล้วตอบคำถาม',
      picture: makeScene(subject, object, pos),
      promptEn: `Where is the ${subject.en}?`,
      explainTh: `${sceneSentence(subject, object, pos)} (${pos} = ${thaiPosition(pos)})`,
    }, text(`It is ${correctPhrase}.`), wrong.map((p) => text(`It is ${p}.`)));
  }

  function thaiPosition(pos) {
    return { in: 'ข้างใน', on: 'ข้างบน', under: 'ข้างใต้', 'next to': 'ข้าง ๆ' }[pos];
  }

  /** Every drawable (object, position) pair, used for picture options. */
  function allScenePairs() {
    const pairs = [];
    Object.keys(sceneLayouts).forEach((object) => sceneLayouts[object].forEach((pos) => pairs.push({ object, pos })));
    return pairs;
  }

  // ---------------------------------------------------------------------------
  // Hand-written banks (grammar, dialogue, classroom, reading)
  // ---------------------------------------------------------------------------

  /** Converts a bank item (first option = correct) into a question. */
  function fromBankItem(item, topic, keyPrefix, index, extra) {
    return makeChoiceQuestion(Object.assign({
      key: keyPrefix + index, topic,
      instructionTh: item.prompt.match(/[ก-๙]/) && !item.prompt.includes('___') ? item.prompt : 'เลือกคำตอบที่ถูกต้อง',
      promptEn: item.prompt.match(/[ก-๙]/) && !item.prompt.includes('___') ? null : item.prompt,
      explainTh: item.explain,
    }, extra || {}), text(item.options[0]), item.options.slice(1).map(text));
  }

  function grammarItem() {
    const i = randomInt(0, P2.GRAMMAR_ITEMS.length - 1);
    return fromBankItem(P2.GRAMMAR_ITEMS[i], 'grammar', 'gra:', i);
  }

  function dialogueItem() {
    const i = randomInt(0, P2.DIALOGUE_ITEMS.length - 1);
    return fromBankItem(P2.DIALOGUE_ITEMS[i], 'dialogue', 'dia:', i, { instructionTh: 'เลือกคำตอบที่เหมาะสมกับบทสนทนา' });
  }

  function classroomItem() {
    const i = randomInt(0, P2.CLASSROOM_ITEMS.length - 1);
    return fromBankItem(P2.CLASSROOM_ITEMS[i], 'classroom', 'cls:', i);
  }

  /**
   * A reading passage with `count` questions. Returns an ARRAY of questions
   * (all share the same passage), unlike the other generators.
   */
  P2.readingSet = function (count, passageId) {
    const p = passageId != null ? passageId : randomInt(0, P2.READING_PASSAGES.length - 1);
    const passage = P2.READING_PASSAGES[p];
    return shuffle(passage.questions.map((q, i) => ({ q, i }))).slice(0, count || 3)
      .sort((a, b) => a.i - b.i)
      .map(({ q, i }) => fromBankItem(q, 'reading', `rd${p}:`, i, {
        instructionTh: 'อ่านเรื่องแล้วตอบคำถาม',
        passage: passage.text,
        passageId: p,
      }));
  };

  // ---------------------------------------------------------------------------
  // Listening generators (part: 'listening')
  // ---------------------------------------------------------------------------

  function asListening(question, audio) {
    question.part = 'listening';
    question.audio = audio;
    question.instructionTh = 'ฟังเสียงแล้วเลือกคำตอบที่ถูกต้อง';
    question.promptEn = null;
    return question;
  }

  /** Hear a word → choose the picture. */
  function listenWord(topicId) {
    const topic = vocabTopicById[topicId];
    const withPic = topic.words.filter((w) => w.pic);
    if (withPic.length < 4) return null;
    const word = pickOne(withPic);
    const wrong = pickDistinct(withPic, 3, (w) => w.en !== word.en);
    return asListening(makeChoiceQuestion({
      key: 'lw:' + word.en, topic: topicId,
      explainTh: `ได้ยิน "${word.en}" = ${word.th} ${word.pic}`,
    }, emoji(word.pic), wrong.map((w) => emoji(w.pic))), word.en);
  }

  /** Hear a number → choose the digits. */
  function listenNumber() {
    const number = pickOne(P2.NUMBERS);
    return asListening(makeChoiceQuestion({
      key: 'ln:' + number.value, topic: 'numbers',
      explainTh: `ได้ยิน "${number.en}" = ${number.value}`,
    }, text(String(number.value)), numberDistractors(number).map((n) => text(String(n.value)))), number.en);
  }

  /** Hear a colour → choose the swatch. */
  function listenColor() {
    const color = pickOne(colorWords);
    const wrong = pickDistinct(colorWords, 3, (c) => c.en !== color.en);
    return asListening(makeChoiceQuestion({
      key: 'lc:' + color.en, topic: 'colors',
      explainTh: `ได้ยิน "${color.en}" = ${color.th}`,
    }, swatch(color.swatch), wrong.map((c) => swatch(c.swatch))), color.en);
  }

  /** Hear "The cat is under the table." → choose the picture. */
  function listenWhere() {
    const subject = pickOne(sceneSubjects);
    const pairs = shuffle(allScenePairs());
    const answer = pairs[0];
    const wrong = pairs.slice(1, 4);
    const sentence = sceneSentence(subject, answer.object, answer.pos);
    return asListening(makeChoiceQuestion({
      key: 'lp:' + subject.en, topic: 'prepositions',
      explainTh: `ได้ยิน "${sentence}"`,
    }, makeScene(subject, answer.object, answer.pos), wrong.map((p) => makeScene(subject, p.object, p.pos))), sentence);
  }

  /** Hear "I can swim." → choose the picture. */
  function listenAction() {
    const actions = vocabTopicById.actions.words.filter((w) => w.pic);
    const word = pickOne(actions);
    const wrong = pickDistinct(actions, 3, (w) => w.en !== word.en);
    return asListening(makeChoiceQuestion({
      key: 'la:' + word.en, topic: 'actions',
      explainTh: `ได้ยิน "I can ${word.en}." = ฉัน${word.th}ได้`,
    }, emoji(word.pic), wrong.map((w) => emoji(w.pic))), `I can ${word.en}.`);
  }

  /** Hear a day → choose the written day. */
  function listenDay() {
    const day = pickOne(P2.DAYS);
    const wrong = pickDistinct(P2.DAYS, 3, (d) => d !== day);
    return asListening(makeChoiceQuestion({
      key: 'ld:' + day.en, topic: 'days',
      explainTh: `ได้ยิน "${day.en}" = ${day.th}`,
    }, text(day.en), wrong.map((d) => text(d.en))), `Today is ${day.en}.`);
  }

  // ---------------------------------------------------------------------------
  // Writing generators (part: 'writing', kind: 'spell')
  // ---------------------------------------------------------------------------

  /** Words that can be spelled with tiles (letters only, 3-8 long). */
  function spellableWords(topicId) {
    const topic = vocabTopicById[topicId];
    if (!topic) return [];
    return topic.words.filter((w) => /^[a-z]{3,8}$/.test(w.en));
  }

  /** "เติมตัวอักษรที่หายไป" – fill in 1-2 missing letters with tiles. */
  function fillMissingLetters(topicId) {
    const words = spellableWords(topicId);
    if (!words.length) return null;
    const word = pickOne(words);
    const blanks = word.en.length <= 4 ? 1 : 2;
    const blankIndexes = shuffle(word.en.split('').map((_, i) => i)).slice(0, blanks).sort((a, b) => a - b);
    const missing = blankIndexes.map((i) => word.en[i]);
    const decoys = pickDistinct('aeiouabcdeghlmnoprst'.split(''), 6, (ch) => !missing.includes(ch))
      .filter((ch, i, arr) => arr.indexOf(ch) === i).slice(0, 4 - blanks + 1);
    return {
      key: 'fml:' + word.en, topic: topicId, part: 'writing', kind: 'spell',
      instructionTh: 'เติมตัวอักษรที่หายไปให้ถูกต้อง',
      picture: word.pic ? emoji(word.pic) : (word.swatch ? swatch(word.swatch) : null),
      promptEn: word.pic || word.swatch ? null : `(${word.th})`,
      answer: word.en,
      template: word.en.split('').map((ch, i) => (blankIndexes.includes(i) ? null : ch)),
      tiles: shuffle(missing.concat(decoys)),
      explainTh: `${word.en} (${word.th})`,
    };
  }

  /** "เรียงตัวอักษรให้เป็นคำ" – unscramble all letters of the word. */
  function unscrambleWord(topicId) {
    const words = spellableWords(topicId).filter((w) => w.pic && w.en.length <= 6);
    if (!words.length) return null;
    const word = pickOne(words);
    let tiles = shuffle(word.en.split(''));
    if (tiles.join('') === word.en) tiles = tiles.reverse();
    return {
      key: 'uns:' + word.en, topic: topicId, part: 'writing', kind: 'spell',
      instructionTh: 'เรียงตัวอักษรให้เป็นคำที่ถูกต้องตามภาพ',
      picture: emoji(word.pic),
      answer: word.en,
      template: word.en.split('').map(() => null),
      tiles,
      explainTh: `${word.pic} = ${word.en} (${word.th})`,
    };
  }

  /** Writing for numbers: spell the number word. */
  function spellNumber() {
    const number = pickOne(P2.NUMBERS.filter((n) => n.value <= 12));
    const word = number.en;
    const blankIndexes = shuffle(word.split('').map((_, i) => i)).slice(0, word.length <= 4 ? 1 : 2);
    const missing = blankIndexes.map((i) => word[i]);
    const decoys = pickDistinct('aeiourstnvxw'.split(''), 3, (ch) => !missing.includes(ch));
    return {
      key: 'spn:' + word, topic: 'numbers', part: 'writing', kind: 'spell',
      instructionTh: 'เติมตัวอักษรให้เป็นคำของตัวเลข',
      promptEn: String(number.value),
      answer: word,
      template: word.split('').map((ch, i) => (blankIndexes.includes(i) ? null : ch)),
      tiles: shuffle(missing.concat(decoys)),
      explainTh: `${number.value} = ${word}`,
    };
  }

  // ---------------------------------------------------------------------------
  // Recipes: which generators belong to which topic and part
  // ---------------------------------------------------------------------------

  /**
   * Returns the list of generator functions for one topic and part.
   * Each function returns a question (or null when it cannot make one).
   */
  P2.recipesFor = function (topicId, part) {
    const isVocab = !!vocabTopicById[topicId];
    const recipes = [];
    const add = (fn) => recipes.push(fn);

    if (part === 'choice') {
      if (topicId === 'colors') {
        [swatchToColorWord, colorWordToSwatch, colorOfThing, thaiToEnglish.bind(null, 'colors'), spelling.bind(null, 'colors')].forEach(add);
      } else if (isVocab) {
        [pictureToWord, wordToPicture, thaiToEnglish, englishToThai, spelling, missingLetterChoice, categoryMember, oddOneOut]
          .forEach((fn) => add(fn.bind(null, topicId)));
      }
      if (topicId === 'numbers') [digitToWord, wordToDigit, counting, counting, numberSequence].forEach(add);
      if (topicId === 'days') [dayAfter, dayThaiToEnglish, daySpelling].forEach(add);
      if (topicId === 'alphabet') [capitalToSmall, letterAfter, beginningLetter].forEach(add);
      if (topicId === 'prepositions') [whereIsIt, whereIsIt].forEach(add);
      if (topicId === 'grammar') [grammarItem, grammarItem, grammarItem].forEach(add);
      if (topicId === 'dialogue') [dialogueItem, dialogueItem].forEach(add);
      if (topicId === 'classroom') [classroomItem, classroomItem].forEach(add);
    }

    if (part === 'listening') {
      if (isVocab && topicId !== 'colors' && topicId !== 'actions') add(listenWord.bind(null, topicId));
      if (topicId === 'colors') add(listenColor);
      if (topicId === 'actions') add(listenAction);
      if (topicId === 'numbers') add(listenNumber);
      if (topicId === 'prepositions') add(listenWhere);
      if (topicId === 'days') add(listenDay);
    }

    if (part === 'writing') {
      if (isVocab && topicId !== 'colors') {
        add(fillMissingLetters.bind(null, topicId));
        add(unscrambleWord.bind(null, topicId));
      }
      if (topicId === 'colors') add(fillMissingLetters.bind(null, 'colors'));
      if (topicId === 'numbers') add(spellNumber);
    }
    // Topics added by other files (see extraGenerators.js) register here.
    const extra = P2.EXTRA_RECIPES[topicId];
    if (extra && extra[part]) extra[part].forEach(add);
    return recipes;
  };

  /**
   * Registry for topics defined in other files:
   *   P2.EXTRA_RECIPES[topicId] = { choice: [fn], listening: [fn], writing: [fn] }
   */
  P2.EXTRA_RECIPES = P2.EXTRA_RECIPES || {};

  // Expose helpers that the exam builder needs.
  P2.util = {
    shuffle, pickOne, randomInt, pickDistinct, makeChoiceQuestion, asListening,
    text, emoji, swatch, misspellings, makeScene, sceneSentence,
    vocabTopicById, sceneSubjects, sceneLayouts, countables, colorWords,
  };
})();
