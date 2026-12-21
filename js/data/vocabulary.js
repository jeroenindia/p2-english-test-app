/**
 * vocabulary.js
 * -----------------------------------------------------------------------------
 * Word bank for the P2 English Test App (Pathom 2 / ป.2).
 *
 * Every topic matches a unit that Thai P2 English textbooks usually cover.
 * Each word has:
 *   en     - the English word as written in the textbook
 *   th     - Thai meaning (what a Thai teacher would accept)
 *   pic    - an emoji used as the "picture" on the test paper
 *            (null = no clear picture; the word is then only used in
 *             text-based questions such as spelling or Thai <-> English)
 *
 * Topic fields:
 *   id         - stable key used in settings and statistics
 *   nameTh     - Thai topic name shown to children/parents
 *   semester   - 1 or 2: in which semester the unit is normally taught
 *   groupTh    - Thai word for the category, used in "ข้อใดเป็น..." questions
 *   oddOneOut  - false if the topic should not be used in "ไม่เข้าพวก"
 *                questions (because words overlap with another topic)
 * -----------------------------------------------------------------------------
 */
window.P2 = window.P2 || {};

P2.VOCABULARY_TOPICS = [
  {
    id: 'animals', nameTh: 'สัตว์ (Animals)', semester: 1, groupTh: 'สัตว์',
    words: [
      { en: 'cat', th: 'แมว', pic: '🐱' },
      { en: 'dog', th: 'สุนัข', pic: '🐶' },
      { en: 'bird', th: 'นก', pic: '🐦' },
      { en: 'fish', th: 'ปลา', pic: '🐟' },
      { en: 'duck', th: 'เป็ด', pic: '🦆' },
      { en: 'cow', th: 'วัว', pic: '🐮' },
      { en: 'pig', th: 'หมู', pic: '🐷' },
      { en: 'hen', th: 'ไก่', pic: '🐔' },
      { en: 'rabbit', th: 'กระต่าย', pic: '🐰' },
      { en: 'elephant', th: 'ช้าง', pic: '🐘' },
      { en: 'monkey', th: 'ลิง', pic: '🐒' },
      { en: 'tiger', th: 'เสือ', pic: '🐯' },
      { en: 'lion', th: 'สิงโต', pic: '🦁' },
      { en: 'frog', th: 'กบ', pic: '🐸' },
      { en: 'horse', th: 'ม้า', pic: '🐴' },
      { en: 'snake', th: 'งู', pic: '🐍' },
      { en: 'bear', th: 'หมี', pic: '🐻' },
      { en: 'ant', th: 'มด', pic: '🐜' },
    ],
  },
  {
    id: 'school', nameTh: 'อุปกรณ์การเรียน (School things)', semester: 1, groupTh: 'อุปกรณ์การเรียน',
    words: [
      { en: 'book', th: 'หนังสือ', pic: '📕' },
      { en: 'pen', th: 'ปากกา', pic: '🖊️' },
      { en: 'pencil', th: 'ดินสอ', pic: '✏️' },
      { en: 'ruler', th: 'ไม้บรรทัด', pic: '📏' },
      { en: 'bag', th: 'กระเป๋า', pic: '🎒' },
      { en: 'scissors', th: 'กรรไกร', pic: '✂️' },
      { en: 'crayon', th: 'สีเทียน', pic: '🖍️' },
      { en: 'chair', th: 'เก้าอี้', pic: '🪑' },
      { en: 'clock', th: 'นาฬิกา', pic: '🕐' },
      { en: 'eraser', th: 'ยางลบ', pic: null },
      { en: 'desk', th: 'โต๊ะเรียน', pic: null },
      { en: 'computer', th: 'คอมพิวเตอร์', pic: '💻' },
    ],
  },
  {
    id: 'body', nameTh: 'ส่วนต่าง ๆ ของร่างกาย (My body)', semester: 1, groupTh: 'ส่วนของร่างกาย',
    words: [
      { en: 'eye', th: 'ตา', pic: '👁️' },
      { en: 'ear', th: 'หู', pic: '👂' },
      { en: 'nose', th: 'จมูก', pic: '👃' },
      { en: 'mouth', th: 'ปาก', pic: '👄' },
      { en: 'hand', th: 'มือ', pic: '✋' },
      { en: 'foot', th: 'เท้า', pic: '🦶' },
      { en: 'leg', th: 'ขา', pic: '🦵' },
      { en: 'arm', th: 'แขน', pic: '💪' },
      { en: 'tooth', th: 'ฟัน', pic: '🦷' },
      { en: 'head', th: 'ศีรษะ', pic: null },
      { en: 'hair', th: 'ผม', pic: null },
    ],
  },
  {
    id: 'family', nameTh: 'ครอบครัว (My family)', semester: 1, groupTh: 'สมาชิกในครอบครัว',
    words: [
      { en: 'father', th: 'พ่อ', pic: '👨' },
      { en: 'mother', th: 'แม่', pic: '👩' },
      { en: 'brother', th: 'พี่ชาย / น้องชาย', pic: '👦' },
      { en: 'sister', th: 'พี่สาว / น้องสาว', pic: '👧' },
      { en: 'grandfather', th: 'ปู่ / ตา', pic: '👴' },
      { en: 'grandmother', th: 'ย่า / ยาย', pic: '👵' },
      { en: 'baby', th: 'ทารก', pic: '👶' },
    ],
  },
  {
    id: 'colors', nameTh: 'สี (Colors)', semester: 1, groupTh: 'สี', oddOneOut: false,
    // Colours are drawn as round swatches; "swatch" is a CSS colour.
    words: [
      { en: 'red', th: 'สีแดง', pic: null, swatch: '#e53935' },
      { en: 'blue', th: 'สีน้ำเงิน / สีฟ้า', pic: null, swatch: '#1e63d6' },
      { en: 'green', th: 'สีเขียว', pic: null, swatch: '#2e9d43' },
      { en: 'yellow', th: 'สีเหลือง', pic: null, swatch: '#fdd835' },
      { en: 'black', th: 'สีดำ', pic: null, swatch: '#111111' },
      { en: 'white', th: 'สีขาว', pic: null, swatch: '#ffffff' },
      { en: 'pink', th: 'สีชมพู', pic: null, swatch: '#f48fb1' },
      { en: 'purple', th: 'สีม่วง', pic: null, swatch: '#7b3fb0' },
      { en: 'brown', th: 'สีน้ำตาล', pic: null, swatch: '#7a4b26' },
      { en: 'orange', th: 'สีส้ม', pic: null, swatch: '#fb8c00' },
    ],
  },
  {
    id: 'shapes', nameTh: 'รูปทรง (Shapes)', semester: 1, groupTh: 'รูปทรง',
    words: [
      { en: 'circle', th: 'วงกลม', pic: '🔵' },
      { en: 'square', th: 'สี่เหลี่ยมจัตุรัส', pic: '🟦' },
      { en: 'triangle', th: 'สามเหลี่ยม', pic: '🔺' },
      { en: 'star', th: 'ดาว', pic: '⭐' },
      { en: 'heart', th: 'หัวใจ', pic: '❤️' },
    ],
  },
  {
    id: 'fruits', nameTh: 'ผลไม้ (Fruits)', semester: 2, groupTh: 'ผลไม้', oddOneOut: true,
    words: [
      { en: 'apple', th: 'แอปเปิล', pic: '🍎' },
      { en: 'banana', th: 'กล้วย', pic: '🍌' },
      { en: 'orange', th: 'ส้ม', pic: '🍊' },
      { en: 'mango', th: 'มะม่วง', pic: '🥭' },
      { en: 'grapes', th: 'องุ่น', pic: '🍇' },
      { en: 'watermelon', th: 'แตงโม', pic: '🍉' },
      { en: 'pineapple', th: 'สับปะรด', pic: '🍍' },
      { en: 'coconut', th: 'มะพร้าว', pic: '🥥' },
      { en: 'strawberry', th: 'สตรอว์เบอร์รี', pic: '🍓' },
    ],
  },
  {
    id: 'food', nameTh: 'อาหารและเครื่องดื่ม (Food & drinks)', semester: 2, groupTh: 'อาหารหรือเครื่องดื่ม',
    words: [
      { en: 'rice', th: 'ข้าว', pic: '🍚' },
      { en: 'egg', th: 'ไข่', pic: '🥚' },
      { en: 'bread', th: 'ขนมปัง', pic: '🍞' },
      { en: 'milk', th: 'นม', pic: '🥛' },
      { en: 'water', th: 'น้ำ', pic: '💧' },
      { en: 'cake', th: 'เค้ก', pic: '🍰' },
      { en: 'ice cream', th: 'ไอศกรีม', pic: '🍦' },
      { en: 'noodles', th: 'ก๋วยเตี๋ยว / บะหมี่', pic: '🍜' },
      { en: 'juice', th: 'น้ำผลไม้', pic: '🧃' },
      { en: 'candy', th: 'ลูกอม', pic: '🍬' },
      { en: 'chicken', th: 'เนื้อไก่', pic: '🍗' },
    ],
  },
  {
    id: 'toys', nameTh: 'ของเล่น (Toys)', semester: 2, groupTh: 'ของเล่น',
    words: [
      { en: 'ball', th: 'ลูกบอล', pic: '⚽' },
      { en: 'kite', th: 'ว่าว', pic: '🪁' },
      { en: 'car', th: 'รถยนต์', pic: '🚗' },
      { en: 'teddy bear', th: 'ตุ๊กตาหมี', pic: '🧸' },
      { en: 'robot', th: 'หุ่นยนต์', pic: '🤖' },
      { en: 'balloon', th: 'ลูกโป่ง', pic: '🎈' },
      { en: 'train', th: 'รถไฟ', pic: '🚂' },
      { en: 'yo-yo', th: 'โยโย่', pic: '🪀' },
      { en: 'doll', th: 'ตุ๊กตา', pic: null },
    ],
  },
  {
    id: 'clothes', nameTh: 'เสื้อผ้า (Clothes)', semester: 2, groupTh: 'เครื่องแต่งกาย',
    words: [
      { en: 'shirt', th: 'เสื้อ', pic: '👕' },
      { en: 'dress', th: 'ชุดกระโปรง', pic: '👗' },
      { en: 'hat', th: 'หมวก', pic: '👒' },
      { en: 'cap', th: 'หมวกแก๊ป', pic: '🧢' },
      { en: 'shoes', th: 'รองเท้า', pic: '👟' },
      { en: 'socks', th: 'ถุงเท้า', pic: '🧦' },
      { en: 'pants', th: 'กางเกง', pic: '👖' },
      { en: 'skirt', th: 'กระโปรง', pic: null },
    ],
  },
  {
    id: 'weather', nameTh: 'สภาพอากาศ (Weather)', semester: 2, groupTh: 'สภาพอากาศ',
    words: [
      { en: 'sunny', th: 'แดดออก', pic: '☀️' },
      { en: 'rainy', th: 'ฝนตก', pic: '🌧️' },
      { en: 'cloudy', th: 'มีเมฆมาก', pic: '☁️' },
      { en: 'windy', th: 'ลมแรง', pic: '🌬️' },
      { en: 'hot', th: 'ร้อน', pic: '🥵' },
      { en: 'cold', th: 'หนาว', pic: '🥶' },
    ],
  },
  {
    id: 'actions', nameTh: 'กิจกรรม / ฉันทำได้ (Actions – I can)', semester: 2, groupTh: 'คำกริยา (การกระทำ)',
    words: [
      { en: 'run', th: 'วิ่ง', pic: '🏃' },
      { en: 'swim', th: 'ว่ายน้ำ', pic: '🏊' },
      { en: 'dance', th: 'เต้นรำ', pic: '💃' },
      { en: 'sing', th: 'ร้องเพลง', pic: '🎤' },
      { en: 'read', th: 'อ่าน', pic: '📖' },
      { en: 'write', th: 'เขียน', pic: '✍️' },
      { en: 'sleep', th: 'นอนหลับ', pic: '😴' },
      { en: 'cook', th: 'ทำอาหาร', pic: '🍳' },
      { en: 'climb', th: 'ปีน', pic: '🧗' },
      { en: 'ride a bike', th: 'ขี่จักรยาน', pic: '🚴' },
      { en: 'jump', th: 'กระโดด', pic: null },
    ],
  },
  {
    id: 'feelings', nameTh: 'ความรู้สึก (Feelings)', semester: 2, groupTh: 'ความรู้สึก',
    words: [
      { en: 'happy', th: 'มีความสุข / ดีใจ', pic: '😀' },
      { en: 'sad', th: 'เศร้า / เสียใจ', pic: '😢' },
      { en: 'angry', th: 'โกรธ', pic: '😠' },
      { en: 'tired', th: 'เหนื่อย', pic: '😫' },
      { en: 'scared', th: 'กลัว', pic: '😨' },
      { en: 'sleepy', th: 'ง่วงนอน', pic: '😪' },
    ],
  },
];

/** Numbers 1-20 plus tens; used by the number and counting generators. */
P2.NUMBERS = [
  [1, 'one'], [2, 'two'], [3, 'three'], [4, 'four'], [5, 'five'],
  [6, 'six'], [7, 'seven'], [8, 'eight'], [9, 'nine'], [10, 'ten'],
  [11, 'eleven'], [12, 'twelve'], [13, 'thirteen'], [14, 'fourteen'],
  [15, 'fifteen'], [16, 'sixteen'], [17, 'seventeen'], [18, 'eighteen'],
  [19, 'nineteen'], [20, 'twenty'], [30, 'thirty'], [40, 'forty'],
  [50, 'fifty'], [60, 'sixty'], [70, 'seventy'], [80, 'eighty'],
  [90, 'ninety'], [100, 'one hundred'],
].map(([value, en]) => ({ value, en }));

/** Days of the week in calendar order (Sunday first, as on Thai calendars). */
P2.DAYS = [
  { en: 'Sunday', th: 'วันอาทิตย์' },
  { en: 'Monday', th: 'วันจันทร์' },
  { en: 'Tuesday', th: 'วันอังคาร' },
  { en: 'Wednesday', th: 'วันพุธ' },
  { en: 'Thursday', th: 'วันพฤหัสบดี' },
  { en: 'Friday', th: 'วันศุกร์' },
  { en: 'Saturday', th: 'วันเสาร์' },
];

/** Things with an obvious colour, for "What color is the ...?" questions. */
P2.COLORED_THINGS = [
  { en: 'banana', pic: '🍌', color: 'yellow' },
  { en: 'apple', pic: '🍎', color: 'red' },
  { en: 'strawberry', pic: '🍓', color: 'red' },
  { en: 'frog', pic: '🐸', color: 'green' },
  { en: 'leaf', pic: '🍃', color: 'green' },
  { en: 'grapes', pic: '🍇', color: 'purple' },
  { en: 'carrot', pic: '🥕', color: 'orange' },
  { en: 'chocolate', pic: '🍫', color: 'brown' },
  { en: 'milk', pic: '🥛', color: 'white' },
  { en: 'sun', pic: '🌞', color: 'yellow' },
];
