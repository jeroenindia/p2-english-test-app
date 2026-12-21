# P2 English Test App (ข้อสอบภาษาอังกฤษ ป.2)

A practice app for Thai Pathom 2 (ป.2) children preparing for their school
English midterm (สอบกลางภาค). It works on phones, tablets and computers and
runs fully offline. No server or install is needed.

## What it does

**Mock midterm (สอบกลางภาคเสมือนจริง)**: laid out like a Thai school paper:

| Part | Content | Full | Short |
|---|---|---|---|
| ตอนที่ 1 การฟัง | Device reads a word or sentence aloud. The child can listen twice and picks a picture, number or colour. | 5 | 3 |
| ตอนที่ 2 เลือกตอบ ก ข ค ง | Vocabulary (picture ↔ word, Thai ↔ English, spelling, missing letter, category, odd one out), numbers and counting, colours, days, in/on/under, grammar, conversation, classroom commands and a reading passage | 20 | 12 |
| ตอนที่ 3 การเขียน | Fill in missing letters or put letters in order by tapping letter tiles | 10 | 5 |
| | **Time limit** | 50 min | 25 min |

- Has a cover page with คำชี้แจง, a countdown timer that submits automatically when time runs out, a question overview (สารบัญข้อ), and a check for unanswered questions before submitting.
- Results show the score, the Thai grade (0–4), points per part and per topic, and the weak topics, with buttons to practise them.
- The full answer key comes with Thai explanations and read-aloud.
- Every test is generated fresh from the banks, so no two papers are the same.

**Practice by topic (ฝึกทีละเรื่อง)**: 10 questions per set, checked straight away with a sound, a Thai explanation and read-aloud.

**Settings (เนื้อหาที่สอบ)**: choose the semester and the units the teacher said will be on the test. Each semester has its own default units.

**History (ประวัติคะแนน)**: scores are saved on the device in localStorage.

## Project structure

```
index.html                  entry page (loads css + js)
css/styles.css              all styling (mobile first)
js/data/vocabulary.js       word bank per unit (English, Thai, emoji picture)
js/data/sentenceBank.js     grammar, conversation, classroom and reading items
js/questionGenerators.js    turns the banks into questions (all question types)
js/examBuilder.js           assembles the mock exam / practice sets, Thai grade
js/speech.js                read-aloud (Web Speech API) and sound effects
js/storage.js               settings and history in localStorage
js/app.js                   user interface (screens, events, timer, scoring)
tools/build_single_file.py  bundles everything into dist/p2-english-test.html
```

## Adding content

- **New words**: add `{ en, th, pic }` to a topic in `js/data/vocabulary.js`. Every question type for that topic picks up the word automatically.
- **New unit**: add a new topic object with its own `id`, `nameTh`, `semester` and `groupTh`.
- **New grammar, conversation or reading items**: add them to `js/data/sentenceBank.js`. The first option is always the correct answer, and the app shuffles the options.

## Run / publish

- Open `index.html` in a browser, or open the single file `dist/p2-english-test.html`.
- GitHub Pages: push the repository and enable Pages for the `main` branch, root folder.
- After changing code, run `python3 tools/build_single_file.py` to rebuild the single file.

Read-aloud uses the device's own English voice. It works best in Chrome (Android) or Safari (iPhone/iPad) with the sound on.
