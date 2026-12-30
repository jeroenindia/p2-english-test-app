/**
 * app.js
 * -----------------------------------------------------------------------------
 * User interface of the P2 English Test App.
 *
 * Screens: home · settings · practice menu · exam cover · question screen
 *          (exam and practice) · results · answer review · history
 *
 * Rendering is plain HTML strings; every button carries a data-action
 * attribute that is handled by one click listener (see ACTIONS).
 * -----------------------------------------------------------------------------
 */
(function () {
  'use strict';

  const OPTION_LETTERS = ['ก', 'ข', 'ค', 'ง'];
  const PART_ORDER = ['listening', 'choice', 'writing'];
  const LISTEN_TIMES_IN_EXAM = 2;

  const appRoot = document.getElementById('app');
  const modalRoot = document.getElementById('modal-root');

  // ---------------------------------------------------------------------------
  // State
  // ---------------------------------------------------------------------------

  const DEFAULT_SETTINGS = {
    name: '',
    semester: new Date().getMonth() >= 9 || new Date().getMonth() <= 2 ? 2 : 1, // Oct–Mar = semester 2
    length: 'full',
    topicIds: null, // null = defaults for the semester
  };

  const state = {
    screen: 'home',
    settings: P2.storage.loadSettings(DEFAULT_SETTINGS),
    test: null,          // { exam, answers, spellSlots, revealed, listenLeft, autoPlayed, current, ... }
    result: null,        // computed after submitting
    modal: null,         // 'confirmSubmit' | 'overview' | 'timeUp' | 'confirmQuit' | 'tooFewTopics' | 'confirmClear'
    timerId: null,
  };
  if (!state.settings.topicIds) state.settings.topicIds = P2.defaultTopicsForSemester(state.settings.semester);

  /**
   * Topics added in a later version of the app are switched on once for
   * people who already saved settings (if they are in their semester's defaults).
   */
  const TOPICS_VERSION = 2;
  if ((state.settings.topicsVersion || 1) < TOPICS_VERSION) {
    const newTopics = ['time', 'continuous', 'writing'];
    const defaults = P2.defaultTopicsForSemester(state.settings.semester);
    newTopics.forEach((id) => {
      if (defaults.includes(id) && !state.settings.topicIds.includes(id)) state.settings.topicIds.push(id);
    });
    state.settings.topicsVersion = TOPICS_VERSION;
    P2.storage.saveSettings(state.settings);
  }

  function saveSettings() { P2.storage.saveSettings(state.settings); }

  // ---------------------------------------------------------------------------
  // Small helpers
  // ---------------------------------------------------------------------------

  /** Escapes text for safe use inside HTML. */
  function esc(value) {
    return String(value == null ? '' : value)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }

  const hasThai = (s) => /[ก-๙]/.test(s || '');

  function formatTime(seconds) {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m}:${String(s).padStart(2, '0')}`;
  }

  function formatDate(timestamp) {
    return new Date(timestamp).toLocaleString('th-TH', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
  }

  function currentQuestion() { return state.test.exam.questions[state.test.current]; }

  // ---------------------------------------------------------------------------
  // Rendering of pictures and answer options ("display objects")
  // ---------------------------------------------------------------------------

  /** Scene with a box or table, for in / on / under / next to. */
  function sceneHtml(display) {
    const isTable = display.object === 'table';
    const objectWidth = isTable ? 110 : 80;
    const sceneWidth = 150;
    let objectLeft = (sceneWidth - objectWidth) / 2;
    let subjectLeft = sceneWidth / 2 - 20;
    let subjectBottom = 0;
    let subjectZ = 3;

    if (display.pos === 'next to') { objectLeft = 4; subjectLeft = objectLeft + objectWidth + 2; subjectBottom = 0; }
    if (display.pos === 'on') subjectBottom = isTable ? 68 : 50;
    if (display.pos === 'under') subjectBottom = 0;
    if (display.pos === 'in') { subjectBottom = 30; subjectZ = 1; }   // half hidden behind the box front

    const objectHtml = isTable
      ? `<div class="scene-table" style="left:${objectLeft}px"><div class="top"></div><div class="leg left"></div><div class="leg right"></div></div>`
      : `<div class="scene-box" style="left:${objectLeft}px"></div>`;
    return `<div class="scene" style="height:${display.pos === 'on' ? 120 : 100}px" role="img" aria-label="${esc(display.pos)}">
      ${objectHtml}
      <span class="scene-subject" style="left:${subjectLeft}px;bottom:${subjectBottom}px;z-index:${subjectZ}">${display.subject}</span>
    </div>`;
  }

  /**
   * Analog clock as SVG. Hour hand moves with the minutes (at half past
   * three it points between 3 and 4), like a real school clock.
   */
  function clockHtml(display, size) {
    const c = 50;
    const numbers = Array.from({ length: 12 }, (_, i) => {
      const n = i + 1;
      const a = (n * 30 - 90) * Math.PI / 180;
      return `<text x="${(c + 37 * Math.cos(a)).toFixed(1)}" y="${(c + 37 * Math.sin(a) + 4).toFixed(1)}" text-anchor="middle" font-size="11" font-weight="700" fill="#23324a">${n}</text>`;
    }).join('');
    const ticks = Array.from({ length: 60 }, (_, i) => {
      const a = (i * 6 - 90) * Math.PI / 180;
      const r1 = i % 5 === 0 ? 43 : 45;
      return `<line x1="${(c + r1 * Math.cos(a)).toFixed(1)}" y1="${(c + r1 * Math.sin(a)).toFixed(1)}" x2="${(c + 47 * Math.cos(a)).toFixed(1)}" y2="${(c + 47 * Math.sin(a)).toFixed(1)}" stroke="#9aa5b8" stroke-width="${i % 5 === 0 ? 1.6 : 0.7}"/>`;
    }).join('');
    const hand = (angleDeg, length, width, color) => {
      const a = (angleDeg - 90) * Math.PI / 180;
      return `<line x1="${c}" y1="${c}" x2="${(c + length * Math.cos(a)).toFixed(1)}" y2="${(c + length * Math.sin(a)).toFixed(1)}" stroke="${color}" stroke-width="${width}" stroke-linecap="round"/>`;
    };
    const hourAngle = ((display.h % 12) + display.m / 60) * 30;
    const minuteAngle = display.m * 6;
    return `<svg width="${size}" height="${size}" viewBox="0 0 100 100" role="img" aria-label="clock">
      <circle cx="${c}" cy="${c}" r="48" fill="#fff" stroke="#2f6fde" stroke-width="3"/>
      ${ticks}${numbers}
      ${hand(hourAngle, 24, 4.5, '#23324a')}
      ${hand(minuteAngle, 36, 2.8, '#d93a3a')}
      <circle cx="${c}" cy="${c}" r="3" fill="#23324a"/>
    </svg>`;
  }

  /** HTML for a display object. `size` = 'picture' (big) or 'option'. */
  function displayHtml(display, size) {
    if (!display) return '';
    switch (display.type) {
      case 'emoji':
        return size === 'picture' ? `<span class="big-emoji">${display.value}</span>` : `<span class="opt-emoji">${display.value}</span>`;
      case 'swatch':
        return `<span class="${size === 'picture' ? 'swatch-big' : 'swatch'}" style="background:${esc(display.value)}"></span>`;
      case 'count':
        return `<span class="count-grid">${Array(display.n).fill(display.value).join('')}</span>`;
      case 'scene':
        return sceneHtml(display);
      case 'clock':
        return clockHtml(display, size === 'picture' ? 150 : 96);
      default: {
        const cls = hasThai(display.value) ? 'opt-text' : 'opt-text en';
        return `<span class="${cls}">${esc(display.value)}</span>`;
      }
    }
  }

  /** Text form of an option, for the review ("คำตอบที่ถูก: ..."). */
  function displayAsText(display) {
    if (!display) return '';
    if (display.type === 'text' || display.type === 'emoji') return display.value;
    if (display.type === 'swatch') {
      const color = P2.VOCABULARY_TOPICS.find((t) => t.id === 'colors').words.find((c) => c.swatch === display.value);
      return color ? color.en : '';
    }
    if (display.type === 'scene') return `${display.subject} ${display.pos} the ${display.object}`;
    if (display.type === 'clock') return `${display.h}:${String(display.m).padStart(2, '0')}`;
    return '';
  }

  /** Chooses the grid layout that fits the options best. */
  function optionsLayoutClass(question) {
    const types = question.options.map((o) => o.display.type);
    if (types.every((t) => t !== 'text')) return 'grid-2';
    const longest = Math.max(...question.options.map((o) => String(o.display.value).length));
    return longest <= 14 ? 'grid-2 text-only' : '';
  }

  // ---------------------------------------------------------------------------
  // Question body (shared by exam, practice and review)
  // ---------------------------------------------------------------------------

  /**
   * @param {object} q        question
   * @param {object} view     { answer, slots, revealed, listenLeft, interactive, mode }
   */
  function questionBodyHtml(q, view) {
    let html = `<div class="question-instruction"><span class="question-number">${q.number}.</span>${esc(q.instructionTh)}</div>`;

    if (q.passage) html += `<div class="passage">${esc(q.passage)}</div>`;

    if (q.audio) {
      const unlimited = view.mode !== 'exam' || view.revealed;
      const left = unlimited ? '' : ` (ฟังได้อีก ${view.listenLeft} ครั้ง)`;
      const disabled = !unlimited && view.listenLeft <= 0 ? 'disabled' : '';
      html += `<div class="listen-box">
        <button class="btn btn-accent listen-button" data-action="listen" ${disabled}>
          <span class="speaker">🔊</span> ฟังเสียง${left}
        </button>
        ${view.revealed ? `<p class="muted en" style="margin-top:8px">“${esc(q.audio)}”</p>` : ''}
      </div>`;
    }

    if (q.picture) html += `<div class="question-picture">${displayHtml(q.picture, 'picture')}</div>`;

    if (q.promptEn) {
      const isLong = q.promptEn.length > 24 || q.promptEn.includes('\n');
      const speakButton = view.mode !== 'exam' && !hasThai(q.promptEn)
        ? ` <button class="btn btn-secondary btn-small" data-action="speak" data-text="${esc(q.promptEn.replace(/_+/g, 'blank'))}" aria-label="ฟังคำอ่าน">🔊</button>` : '';
      html += `<div class="question-prompt ${isLong ? 'long' : ''}">${esc(q.promptEn)}${speakButton}</div>`;
    }

    html += q.kind === 'spell' ? spellHtml(q, view) : optionsHtml(q, view);

    if (view.revealed) html += feedbackHtml(q, view);
    return html;
  }

  function optionsHtml(q, view) {
    const buttons = q.options.map((option, i) => {
      let cls = 'option';
      if (view.revealed) {
        if (i === q.correctIndex) cls += ' correct';
        else if (view.answer === i) cls += ' wrong';
      } else if (view.answer === i) cls += ' chosen';
      const disabled = view.interactive && !view.revealed ? '' : 'disabled';
      return `<button class="${cls}" data-action="choose" data-index="${i}" ${disabled}>
        <span class="letter">${OPTION_LETTERS[i]}</span>${displayHtml(option.display, 'option')}
      </button>`;
    });
    return `<div class="options ${optionsLayoutClass(q)}">${buttons.join('')}</div>`;
  }

  /** Expected tile per template position (letters, or words for sentences). */
  function solutionTokens(q) { return q.solution || q.answer.split(''); }

  /** Spelling answer as people read it: "This is a cat ." → "This is a cat." */
  function spellAnswerText(q, answer) {
    if (q.displayAnswer && answer === q.answer) return q.displayAnswer;
    return q.joiner ? P2.prettySentence(answer) : answer;
  }

  function spellHtml(q, view) {
    const slots = view.slots || [];
    const solution = solutionTokens(q);
    const wordClass = q.joiner ? ' word' : '';
    let blankNumber = 0;
    const slotHtml = q.template.map((letter, position) => {
      if (letter !== null) return `<span class="slot given${wordClass}">${esc(letter)}</span>`;
      const slotIndex = blankNumber++;
      const tileIndex = slots[slotIndex];
      const filled = tileIndex != null;
      let cls = 'slot blank' + wordClass + (filled ? ' filled' : '');
      if (view.revealed) cls += filled && q.tiles[tileIndex] === solution[position] ? ' correct' : ' wrong';
      const shown = filled ? q.tiles[tileIndex] : '';
      const action = view.interactive && !view.revealed && filled ? `data-action="unslot" data-slot="${slotIndex}"` : '';
      return `<span class="${cls}" ${action}>${esc(shown)}</span>`;
    }).join('');

    const used = new Set(slots.filter((s) => s != null));
    const tileHtml = view.revealed ? '' : `<div class="tiles">${q.tiles.map((letter, i) =>
      `<button class="tile${wordClass}" data-action="tile" data-index="${i}" ${used.has(i) || !view.interactive ? 'disabled' : ''}>${esc(letter)}</button>`).join('')}</div>`;

    const checkButton = view.mode === 'practice' && !view.revealed
      ? `<button class="btn btn-good btn-block" style="margin-top:16px" data-action="checkSpell" ${slots.length === countBlanks(q) && slots.every((s) => s != null) ? '' : 'disabled'}>ตรวจคำตอบ ✔</button>` : '';
    return `<div class="spell-slots">${slotHtml}</div>${tileHtml}${checkButton}`;
  }

  function countBlanks(q) { return q.template.filter((l) => l === null).length; }

  function feedbackHtml(q, view) {
    const correct = P2.isCorrect(q, view.answer);
    const rightAnswer = q.kind === 'spell' ? spellAnswerText(q, q.answer) : displayAsText(q.options[q.correctIndex].display);
    const speakable = q.kind === 'spell' ? rightAnswer : (hasThai(rightAnswer) || q.options[q.correctIndex].display.type === 'clock' ? '' : rightAnswer);
    const speakButton = speakable && !/^[\p{Extended_Pictographic}\s]+$/u.test(speakable)
      ? ` <button class="btn btn-secondary btn-small" data-action="speak" data-text="${esc(speakable)}">🔊</button>` : '';
    const answerLine = correct ? '' : `<div class="answer-line">คำตอบที่ถูก: <strong>${esc(rightAnswer)}</strong>${speakButton}</div>`;
    return `<div class="feedback ${correct ? 'good' : 'bad'}">
      ${correct ? '✅ ถูกต้อง เก่งมาก!' : (view.answer == null ? '⚪ ไม่ได้ตอบข้อนี้' : '❌ ยังไม่ถูก')}
      ${answerLine}
      <div style="font-weight:400;margin-top:4px">💡 ${esc(q.explainTh)}</div>
    </div>`;
  }

  // ---------------------------------------------------------------------------
  // Screens
  // ---------------------------------------------------------------------------

  function renderHome() {
    const s = state.settings;
    const voiceNotice = P2.speech.isAvailable ? ''
      : '<div class="notice">⚠️ อุปกรณ์นี้อ่านออกเสียงไม่ได้ ข้อสอบการฟังจะไม่มีเสียง ลองเปิดด้วย Chrome หรือ Safari</div>';
    return `
      <div class="hero">
        <div class="hero-mascot">🦉📝</div>
        <h1>ข้อสอบภาษาอังกฤษ ป.2</h1>
        <p class="muted en">P2 English Test – practice for the school midterm</p>
      </div>
      ${voiceNotice}
      <div class="card">
        <label for="student-name"><strong>ชื่อนักเรียน</strong></label>
        <input id="student-name" type="text" maxlength="30" placeholder="เช่น น้องมะลิ" value="${esc(s.name)}">
        <p class="muted" style="margin-top:8px">ภาคเรียนที่ ${s.semester} · ${s.length === 'full' ? 'ข้อสอบเต็ม 35 ข้อ 50 นาที' : 'ข้อสอบสั้น 20 ข้อ 25 นาที'} · ${s.topicIds.length} หัวข้อ</p>
      </div>
      <button class="btn btn-block menu-button" data-action="openCover">
        <span class="menu-icon">📝</span><span>สอบกลางภาคเสมือนจริง<small>จับเวลา ฟัง–เลือกตอบ–เขียน รู้ผลเมื่อส่งข้อสอบ</small></span>
      </button>
      <button class="btn btn-block btn-accent menu-button" data-action="openPracticeMenu">
        <span class="menu-icon">🎯</span><span>ฝึกทีละเรื่อง<small>ตอบแล้วรู้ผลทันที มีคำอธิบายภาษาไทย</small></span>
      </button>
      <div class="btn-row">
        <button class="btn btn-secondary" data-action="openSettings">⚙️ เนื้อหาที่สอบ</button>
        <button class="btn btn-secondary" data-action="openHistory">📊 ประวัติคะแนน</button>
      </div>`;
  }

  function renderSettings() {
    const s = state.settings;
    const seg = (field, value, label) =>
      `<button class="${s[field] === value ? 'active' : ''}" data-action="setSetting" data-field="${field}" data-value="${value}">${label}</button>`;
    const topics = P2.TOPICS.filter((t) => !t.practiceOnly).map((t) => {
      const badge = t.semester ? `เทอม ${t.semester}` : 'ทุกเทอม';
      return `<label class="topic-item"><input type="checkbox" data-topic="${t.id}" ${s.topicIds.includes(t.id) ? 'checked' : ''}>
        <span>${esc(t.nameTh)}</span><span class="badge">${badge}</span></label>`;
    }).join('');
    return `
      <h2>⚙️ เนื้อหาที่สอบ</h2>
      <p class="muted">เลือกให้ตรงกับหน่วยที่ครูบอกว่าจะออกสอบ (ดูจากสมุดหรือใบแจ้งของโรงเรียน) เพื่อให้ฝึกได้ตรงที่สุด</p>
      <div class="card">
        <h3>ภาคเรียน</h3>
        <div class="segmented">${seg('semester', 1, 'ภาคเรียนที่ 1')}${seg('semester', 2, 'ภาคเรียนที่ 2')}</div>
        <h3>ความยาวข้อสอบ</h3>
        <div class="segmented">${seg('length', 'full', 'เต็ม 35 ข้อ')}${seg('length', 'short', 'สั้น 20 ข้อ')}</div>
      </div>
      <div class="card">
        <h3>หัวข้อที่ออกสอบ (${s.topicIds.length})</h3>
        <div class="btn-row" style="margin-bottom:12px">
          <button class="btn btn-secondary btn-small" data-action="topicsDefault">ตามภาคเรียน</button>
          <button class="btn btn-secondary btn-small" data-action="topicsAll">เลือกทั้งหมด</button>
        </div>
        <div class="topic-list">${topics}</div>
      </div>
      <button class="btn btn-block" data-action="goHome">✔ บันทึกและกลับหน้าหลัก</button>`;
  }

  function renderPracticeMenu() {
    const button = (t, cls) =>
      `<button class="btn ${cls} btn-block" style="justify-content:flex-start" data-action="startPractice" data-topic="${t.id}">${esc(t.nameTh)}</button>`;
    const writingLevels = P2.TOPICS.filter((t) => t.practiceOnly).map((t) => button(t, 'btn-accent')).join('');
    const others = P2.TOPICS.filter((t) => !t.practiceOnly && !t.examOnly).map((t) => button(t, 'btn-secondary')).join('');
    return `
      <h2>🎯 ฝึกทีละเรื่อง</h2>
      <p class="muted">เลือกเรื่องที่อยากฝึก ชุดละ 10 ข้อ</p>
      <div class="card">
        <h3>✍️ ฝึกเขียน เริ่มจากพื้นฐาน</h3>
        <p class="muted">ทำทีละขั้น: ตัวอักษร → คำ → ประโยค</p>
        ${writingLevels}
      </div>
      ${others}
      <button class="btn btn-block" data-action="goHome">🏠 หน้าหลัก</button>`;
  }

  /** Exam cover page, like the first page of a printed school paper. */
  function renderCover() {
    const s = state.settings;
    const layout = P2.EXAM_LAYOUTS[s.length];
    const total = layout.listening + layout.choice + layout.writing;
    return `
      <div class="card paper-cover">
        <h1>แบบทดสอบกลางภาคเรียนที่ ${s.semester}<br>วิชาภาษาอังกฤษ</h1>
        <div class="subtitle">ชั้นประถมศึกษาปีที่ 2</div>
        <div class="paper-fields">
          <div>ชื่อ ${esc(s.name || '..............................')}</div><div>ชั้น ป.2</div>
          <div>จำนวน ${total} ข้อ ${total} คะแนน</div><div>เวลา ${layout.minutes} นาที</div>
        </div>
        <strong>คำชี้แจง</strong>
        <ol class="instructions">
          <li>ตอนที่ 1 การฟัง ${layout.listening} ข้อ – กดปุ่ม 🔊 ฟังได้ข้อละ 2 ครั้ง</li>
          <li>ตอนที่ 2 เลือกคำตอบที่ถูกต้อง ${layout.choice} ข้อ (ก ข ค ง)</li>
          <li>ตอนที่ 3 การเขียน ${layout.writing} ข้อ – แตะตัวอักษรเพื่อเติมคำ</li>
          <li>ทำได้ทุกข้อ เปลี่ยนคำตอบได้ก่อนกด "ส่งข้อสอบ"</li>
          <li>เมื่อหมดเวลา ระบบจะส่งข้อสอบให้อัตโนมัติ</li>
        </ol>
      </div>
      <div class="notice">👂 เปิดเสียงโทรศัพท์หรือแท็บเล็ตก่อนเริ่ม และให้ลูกทำเองเหมือนอยู่ในห้องสอบ</div>
      <button class="btn btn-block btn-good" data-action="startExam">เริ่มทำข้อสอบ ▶</button>
      <button class="btn btn-block btn-secondary" data-action="goHome">กลับ</button>`;
  }

  /** The main question screen for both exam and practice. */
  function renderQuestionScreen() {
    const t = state.test;
    const q = currentQuestion();
    const isExam = t.exam.mode === 'exam';
    const total = t.exam.questions.length;
    const answeredCount = t.answers.filter((a) => a != null).length;
    const progress = isExam ? answeredCount / total : (t.current + (t.revealed[t.current] ? 1 : 0)) / total;

    // Part banner on the first question of each part (exam only).
    const previous = t.exam.questions[t.current - 1];
    const partBanner = isExam && (!previous || previous.part !== q.part)
      ? `<div class="part-banner"><strong>${esc(P2.PART_INFO[q.part].titleTh)}</strong>${esc(P2.PART_INFO[q.part].instructionTh)}</div>` : '';

    const status = isExam
      ? `<span class="timer" id="timer">⏱ ${formatTime(secondsLeft())}</span>`
      : `<span class="timer">⭐ ${practiceScore()} / ${total}</span>`;

    const body = questionBodyHtml(q, {
      answer: t.answers[t.current],
      slots: t.spellSlots[t.current],
      revealed: !!t.revealed[t.current],
      listenLeft: t.listenLeft[t.current],
      interactive: true,
      mode: t.exam.mode,
    });

    const isLast = t.current === total - 1;
    let nav;
    if (isExam) {
      nav = `<button class="btn btn-secondary" data-action="prev" ${t.current === 0 ? 'disabled' : ''}>◀ ก่อนหน้า</button>
        <button class="btn btn-secondary btn-grid" data-action="openOverview" aria-label="สารบัญข้อสอบ">▦</button>
        ${isLast ? '<button class="btn btn-good" data-action="askSubmit">ส่งข้อสอบ ✔</button>'
                 : '<button class="btn" data-action="next">ถัดไป ▶</button>'}`;
    } else {
      const canGoOn = !!t.revealed[t.current];
      nav = `<button class="btn btn-secondary" data-action="askQuit">✖ ออก</button>
        ${isLast ? `<button class="btn btn-good" data-action="finishPractice" ${canGoOn ? '' : 'disabled'}>ดูผล ✔</button>`
                 : `<button class="btn" data-action="next" ${canGoOn ? '' : 'disabled'}>ข้อต่อไป ▶</button>`}`;
    }

    return `
      <div class="exam-top">
        <div>
          <div class="exam-progress">ข้อ ${t.current + 1} / ${total}</div>
          <div class="muted" style="font-size:0.8rem">${esc(isExam ? 'ป.2 ภาษาอังกฤษ' : P2.topicName(q.topic))}</div>
        </div>
        ${status}
        ${isExam ? '<button class="btn btn-secondary btn-small" data-action="askQuit">ออก</button>' : ''}
      </div>
      <div class="progress-bar"><div style="width:${Math.round(progress * 100)}%"></div></div>
      ${partBanner}
      <div class="card">${body}</div>
      <nav class="exam-nav"><div class="inner">${nav}</div></nav>`;
  }

  function renderResults() {
    const r = state.result;
    const stars = r.percent >= 80 ? '⭐⭐⭐' : r.percent >= 60 ? '⭐⭐☆' : r.percent >= 40 ? '⭐☆☆' : '☆☆☆';
    const message = r.percent >= 80 ? 'ยอดเยี่ยม! พร้อมสอบแล้ว 🎉'
      : r.percent >= 60 ? 'ดีมาก! ฝึกเรื่องที่ยังผิดอีกนิดนะ 💪'
      : r.percent >= 40 ? 'พยายามได้ดี ลองฝึกทีละเรื่องแล้วสอบใหม่ 📚'
      : 'ไม่เป็นไร ค่อย ๆ ฝึกทีละเรื่องนะ 🌱';

    const partRows = r.mode === 'exam' ? PART_ORDER.filter((p) => r.parts[p].total).map((p) =>
      `<tr><td>${esc(P2.PART_INFO[p].titleTh)}</td><td>${r.parts[p].correct} / ${r.parts[p].total}</td></tr>`).join('') : '';

    const topicRows = Object.keys(r.topics)
      .map((id) => Object.assign({ id }, r.topics[id]))
      .sort((a, b) => a.correct / a.total - b.correct / b.total)
      .map((t) => {
        const pct = Math.round((t.correct / t.total) * 100);
        const color = pct >= 80 ? 'var(--color-good)' : pct >= 50 ? 'var(--color-accent)' : 'var(--color-bad)';
        return `<tr><td><span class="${pct < 50 ? 'weak' : ''}">${esc(P2.topicName(t.id))}</span>
          <div class="bar"><div style="width:${pct}%;background:${color}"></div></div></td>
          <td>${t.correct}/${t.total}</td></tr>`;
      }).join('');

    const weakTopics = Object.keys(r.topics).filter((id) => r.topics[id].correct / r.topics[id].total < 0.6);
    const weakButtons = weakTopics.slice(0, 4).map((id) =>
      `<button class="btn btn-accent btn-block" data-action="startPractice" data-topic="${id}">🎯 ฝึก: ${esc(P2.topicName(id))}</button>`).join('');

    return `
      <div class="card score-hero">
        <div class="muted">${esc(r.title)}${r.name ? ' · ' + esc(r.name) : ''}</div>
        <div class="stars">${stars}</div>
        <div class="score-big">${r.score} / ${r.total}</div>
        <div>${r.percent}%</div>
        ${r.mode === 'exam' ? `<div class="grade-badge">เกรด ${r.grade}</div>` : ''}
        <p><strong>${message}</strong></p>
        ${r.timeUsed != null ? `<p class="muted">ใช้เวลา ${formatTime(r.timeUsed)} นาที${r.timedOut ? ' (หมดเวลา)' : ''}</p>` : ''}
      </div>
      ${partRows ? `<div class="card"><h3>คะแนนแต่ละตอน</h3><table class="result-table">${partRows}</table></div>` : ''}
      <div class="card"><h3>คะแนนแต่ละเรื่อง</h3><table class="result-table">${topicRows}</table></div>
      ${weakButtons ? `<div class="card"><h3>ควรฝึกเพิ่ม</h3>${weakButtons}</div>` : ''}
      <button class="btn btn-block" data-action="openReview">🔍 ดูเฉลยและคำอธิบาย</button>
      <div class="btn-row">
        <button class="btn btn-secondary" data-action="${r.mode === 'exam' ? 'openCover' : 'repeatPractice'}">🔄 ทำใหม่</button>
        <button class="btn btn-secondary" data-action="goHome">🏠 หน้าหลัก</button>
      </div>`;
  }

  function renderReview() {
    const t = state.test;
    const items = t.exam.questions.map((q, i) => {
      const correct = P2.isCorrect(q, t.answers[i]);
      const body = questionBodyHtml(q, {
        answer: t.answers[i], slots: t.spellSlots[i], revealed: true,
        listenLeft: 99, interactive: false, mode: 'review',
      });
      return `<div class="card review-item ${correct ? 'is-correct' : 'is-wrong'}" data-question="${i}">${body}</div>`;
    }).join('');
    const wrongCount = t.exam.questions.filter((q, i) => !P2.isCorrect(q, t.answers[i])).length;
    return `
      <h2>🔍 เฉลย</h2>
      <p class="muted">ผิดหรือไม่ได้ตอบ ${wrongCount} ข้อ · กด 🔊 เพื่อฟังคำอ่าน</p>
      ${items}
      <button class="btn btn-block" data-action="openResults">◀ กลับไปที่คะแนน</button>`;
  }

  function renderHistory() {
    const history = P2.storage.loadHistory();
    const rows = history.length ? history.map((h) => `
      <div class="history-row">
        <div><strong>${esc(h.title)}</strong><div class="muted">${formatDate(h.date)}${h.name ? ' · ' + esc(h.name) : ''}</div></div>
        <div style="text-align:right"><strong class="en">${h.score}/${h.total}</strong>
          <div class="muted">${h.percent}%${h.grade ? ' · เกรด ' + h.grade : ''}</div></div>
      </div>`).join('') : '<p class="muted">ยังไม่มีประวัติ ลองทำข้อสอบชุดแรกกันเลย!</p>';
    return `
      <h2>📊 ประวัติคะแนน</h2>
      <div class="card">${rows}</div>
      ${history.length ? '<button class="btn btn-secondary btn-block" data-action="askClearHistory">ลบประวัติทั้งหมด</button>' : ''}
      <button class="btn btn-block" data-action="goHome">🏠 หน้าหลัก</button>`;
  }

  // ---------------------------------------------------------------------------
  // Modals
  // ---------------------------------------------------------------------------

  function renderModal() {
    if (!state.modal) { modalRoot.innerHTML = ''; return; }
    let content = '';
    if (state.modal === 'confirmSubmit') {
      const unanswered = state.test.answers.filter((a) => a == null).length;
      content = `<h3>ส่งข้อสอบหรือยัง?</h3>
        <p>${unanswered ? `⚠️ ยังไม่ได้ตอบ <strong>${unanswered}</strong> ข้อ` : 'ตอบครบทุกข้อแล้ว 👍'}</p>
        <div class="btn-row">
          <button class="btn btn-secondary" data-action="openOverview">ตรวจทาน</button>
          <button class="btn btn-good" data-action="submitExam">ส่งข้อสอบ</button>
        </div>`;
    } else if (state.modal === 'overview') {
      const buttons = state.test.exam.questions.map((q, i) => {
        let cls = state.test.answers[i] != null ? 'answered' : '';
        if (i === state.test.current) cls += ' current';
        return `<button class="${cls}" data-action="jump" data-index="${i}">${i + 1}</button>`;
      }).join('');
      content = `<h3>สารบัญข้อสอบ</h3><p class="muted">สีฟ้า = ตอบแล้ว · แตะเพื่อไปที่ข้อนั้น</p>
        <div class="overview-grid">${buttons}</div>
        <div class="btn-row" style="margin-top:16px">
          <button class="btn btn-secondary" data-action="closeModal">ปิด</button>
          <button class="btn btn-good" data-action="askSubmit">ส่งข้อสอบ</button>
        </div>`;
    } else if (state.modal === 'timeUp') {
      content = `<h3>⏰ หมดเวลา</h3><p>ระบบส่งข้อสอบให้แล้ว มาดูคะแนนกัน</p>
        <button class="btn btn-block" data-action="closeModal">ดูคะแนน</button>`;
    } else if (state.modal === 'tooFewTopics') {
      content = `<h3>เลือกหัวข้อเพิ่ม</h3><p>กรุณาเลือกหัวข้อที่สอบอย่างน้อย 3 หัวข้อ</p>
        <button class="btn btn-block" data-action="closeModal">ตกลง</button>`;
    } else if (state.modal === 'confirmClear') {
      content = `<h3>ลบประวัติคะแนนทั้งหมด?</h3><p>ลบแล้วกู้คืนไม่ได้</p>
        <div class="btn-row">
          <button class="btn btn-secondary" data-action="closeModal">ยกเลิก</button>
          <button class="btn" data-action="clearHistory">ลบ</button>
        </div>`;
    } else if (state.modal === 'confirmQuit') {
      content = `<h3>ออกจากการสอบ?</h3><p>คำตอบในชุดนี้จะไม่ถูกบันทึก</p>
        <div class="btn-row">
          <button class="btn btn-secondary" data-action="closeModal">ทำต่อ</button>
          <button class="btn" data-action="quitTest">ออก</button>
        </div>`;
    }
    modalRoot.innerHTML = `<div class="modal-backdrop" data-action="backdrop"><div class="modal" role="dialog">${content}</div></div>`;
  }

  // ---------------------------------------------------------------------------
  // Main render
  // ---------------------------------------------------------------------------

  const SCREENS = {
    home: renderHome,
    settings: renderSettings,
    practiceMenu: renderPracticeMenu,
    cover: renderCover,
    question: renderQuestionScreen,
    results: renderResults,
    review: renderReview,
    history: renderHistory,
  };

  function render(scrollTop) {
    appRoot.innerHTML = SCREENS[state.screen]();
    renderModal();
    if (scrollTop !== false) window.scrollTo(0, 0);
  }

  // ---------------------------------------------------------------------------
  // Test flow
  // ---------------------------------------------------------------------------

  /** Creates the per-test state for an exam or a practice set. */
  function startTest(exam) {
    const n = exam.questions.length;
    state.test = {
      exam,
      answers: Array(n).fill(null),
      spellSlots: exam.questions.map((q) => (q.kind === 'spell' ? Array(countBlanks(q)).fill(null) : null)),
      revealed: Array(n).fill(false),
      listenLeft: Array(n).fill(LISTEN_TIMES_IN_EXAM),
      autoPlayed: Array(n).fill(false),
      current: 0,
      startedAt: Date.now(),
      endsAt: exam.minutes ? Date.now() + exam.minutes * 60 * 1000 : null,
      practiceTopic: exam.mode === 'practice' ? exam.questions[0] && exam.questions[0].topic : null,
    };
    state.result = null;
    state.screen = 'question';
    stopTimer();
    if (exam.mode === 'exam') state.timerId = setInterval(tickTimer, 1000);
    showQuestion();
  }

  /** Renders the current question and plays its audio once on first view. */
  function showQuestion() {
    const t = state.test;
    const q = currentQuestion();
    P2.speech.stop();
    if (q.audio && !t.autoPlayed[t.current]) {
      t.autoPlayed[t.current] = true;
      if (t.exam.mode === 'exam') t.listenLeft[t.current]--;
      render();
      setTimeout(() => P2.speech.speak(q.audio), 350);
      return;
    }
    render();
  }

  function secondsLeft() {
    const t = state.test;
    return t && t.endsAt ? Math.max(0, Math.round((t.endsAt - Date.now()) / 1000)) : 0;
  }

  function tickTimer() {
    if (!state.test || state.screen !== 'question') return;
    const left = secondsLeft();
    const timerEl = document.getElementById('timer');
    if (timerEl) {
      timerEl.textContent = '⏱ ' + formatTime(left);
      timerEl.classList.toggle('warning', left <= 300);
    }
    if (left <= 0) {
      submitExam(true);
      state.modal = 'timeUp';
      renderModal();
    }
  }

  function stopTimer() {
    if (state.timerId) clearInterval(state.timerId);
    state.timerId = null;
  }

  function practiceScore() {
    const t = state.test;
    return t.exam.questions.filter((q, i) => t.revealed[i] && P2.isCorrect(q, t.answers[i])).length;
  }

  /** Scores the test, saves it in the history and shows the results. */
  function computeResult(timedOut) {
    const t = state.test;
    const parts = { listening: { correct: 0, total: 0 }, choice: { correct: 0, total: 0 }, writing: { correct: 0, total: 0 } };
    const topics = {};
    let score = 0;
    t.exam.questions.forEach((q, i) => {
      const correct = P2.isCorrect(q, t.answers[i]);
      if (correct) score++;
      parts[q.part].total++;
      if (correct) parts[q.part].correct++;
      topics[q.topic] = topics[q.topic] || { correct: 0, total: 0 };
      topics[q.topic].total++;
      if (correct) topics[q.topic].correct++;
    });
    const total = t.exam.questions.length;
    const percent = Math.round((score / total) * 100);
    return {
      mode: t.exam.mode,
      title: t.exam.mode === 'exam' ? `สอบกลางภาค เทอม ${state.settings.semester}` : t.exam.titleTh,
      name: state.settings.name,
      score, total, percent,
      grade: P2.thaiGrade(percent),
      parts, topics, timedOut: !!timedOut,
      timeUsed: t.exam.mode === 'exam' ? Math.round((Date.now() - t.startedAt) / 1000) : null,
    };
  }

  function finishTest(timedOut) {
    stopTimer();
    P2.speech.stop();
    state.result = computeResult(timedOut);
    const r = state.result;
    P2.storage.addHistory({
      date: Date.now(), mode: r.mode, title: r.title, name: r.name,
      score: r.score, total: r.total, percent: r.percent, grade: r.mode === 'exam' ? r.grade : null,
    });
    state.screen = 'results';
    state.modal = null;
    render();
  }

  function submitExam(timedOut) { finishTest(timedOut); }

  // ---------------------------------------------------------------------------
  // Actions (one handler per data-action)
  // ---------------------------------------------------------------------------

  const ACTIONS = {
    goHome() { state.screen = 'home'; saveSettings(); render(); },
    openSettings() { state.screen = 'settings'; render(); },
    openPracticeMenu() { state.screen = 'practiceMenu'; render(); },
    openHistory() { state.screen = 'history'; render(); },
    openCover() {
      if (state.settings.topicIds.length < 3) {
        state.screen = 'settings';
        state.modal = 'tooFewTopics';
      } else {
        state.screen = 'cover';
      }
      render();
    },
    openResults() { state.screen = 'results'; render(); },
    openReview() { state.screen = 'review'; render(); },

    setSetting(el) {
      const field = el.dataset.field;
      const value = field === 'semester' ? Number(el.dataset.value) : el.dataset.value;
      state.settings[field] = value;
      if (field === 'semester') state.settings.topicIds = P2.defaultTopicsForSemester(value);
      saveSettings();
      render(false);
    },
    topicsDefault() { state.settings.topicIds = P2.defaultTopicsForSemester(state.settings.semester); saveSettings(); render(false); },
    topicsAll() { state.settings.topicIds = P2.TOPICS.map((t) => t.id); saveSettings(); render(false); },

    startExam() {
      startTest(P2.buildMockExam({
        topicIds: state.settings.topicIds,
        length: state.settings.length,
        semester: state.settings.semester,
      }));
    },
    startPractice(el) { startTest(P2.buildPractice(el.dataset.topic, 10)); },
    repeatPractice() { startTest(P2.buildPractice(state.test.practiceTopic, 10)); },

    listen() {
      const t = state.test;
      const q = currentQuestion();
      if (t.exam.mode === 'exam' && !t.revealed[t.current]) {
        if (t.listenLeft[t.current] <= 0) return;
        t.listenLeft[t.current]--;
        render(false);
      }
      P2.speech.speak(q.audio);
    },
    speak(el) { P2.speech.speak(el.dataset.text); },

    choose(el) {
      const t = state.test;
      if (t.revealed[t.current]) return;
      t.answers[t.current] = Number(el.dataset.index);
      if (t.exam.mode === 'practice') reveal();
      render(false);
    },

    tile(el) {
      const t = state.test;
      const slots = t.spellSlots[t.current];
      const free = slots.indexOf(null);
      if (free === -1) return;
      slots[free] = Number(el.dataset.index);
      updateSpellAnswer();
      render(false);
    },
    unslot(el) {
      const t = state.test;
      t.spellSlots[t.current][Number(el.dataset.slot)] = null;
      updateSpellAnswer();
      render(false);
    },
    checkSpell() { reveal(); render(false); },

    next() { state.test.current++; showQuestion(); },
    prev() { state.test.current--; showQuestion(); },
    jump(el) { state.test.current = Number(el.dataset.index); state.modal = null; showQuestion(); },

    openOverview() { state.modal = 'overview'; renderModal(); },
    askSubmit() { state.modal = 'confirmSubmit'; renderModal(); },
    submitExam() { submitExam(false); },
    finishPractice() { finishTest(false); },
    askQuit() { state.modal = 'confirmQuit'; renderModal(); },
    quitTest() { stopTimer(); P2.speech.stop(); state.test = null; state.modal = null; state.screen = 'home'; render(); },
    closeModal() { state.modal = null; renderModal(); },
    backdrop(el, event) { if (event.target === el && state.modal !== 'timeUp') { state.modal = null; renderModal(); } },

    askClearHistory() { state.modal = 'confirmClear'; renderModal(); },
    clearHistory() { P2.storage.clearHistory(); state.modal = null; render(false); },
  };

  /** Practice mode: show right/wrong immediately and play a sound. */
  function reveal() {
    const t = state.test;
    const q = currentQuestion();
    t.revealed[t.current] = true;
    const correct = P2.isCorrect(q, t.answers[t.current]);
    P2.speech.effect(correct ? 'good' : 'bad');
  }

  /** For spelling questions: answer = built word when all blanks are filled. */
  function updateSpellAnswer() {
    const t = state.test;
    const q = currentQuestion();
    const slots = t.spellSlots[t.current];
    if (slots.some((s) => s == null)) { t.answers[t.current] = null; return; }
    let blank = 0;
    t.answers[t.current] = q.template.map((token) => (token !== null ? token : q.tiles[slots[blank++]])).join(q.joiner || '');
  }

  // ---------------------------------------------------------------------------
  // Event wiring
  // ---------------------------------------------------------------------------

  function handleClick(event) {
    const el = event.target.closest('[data-action]');
    if (!el || el.disabled) return;
    const action = ACTIONS[el.dataset.action];
    if (action) action(el, event);
  }

  appRoot.addEventListener('click', handleClick);
  modalRoot.addEventListener('click', handleClick);

  // Name field and topic checkboxes update the settings without re-rendering.
  appRoot.addEventListener('input', (event) => {
    if (event.target.id === 'student-name') {
      state.settings.name = event.target.value.trim();
      saveSettings();
    }
  });
  appRoot.addEventListener('change', (event) => {
    const topicId = event.target.dataset && event.target.dataset.topic;
    if (!topicId) return;
    const ids = new Set(state.settings.topicIds);
    if (event.target.checked) ids.add(topicId); else ids.delete(topicId);
    state.settings.topicIds = P2.TOPICS.map((t) => t.id).filter((id) => ids.has(id));
    saveSettings();
    render(false);
  });

  render();
})();
