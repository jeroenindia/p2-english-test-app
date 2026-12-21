/**
 * sentenceBank.js
 * -----------------------------------------------------------------------------
 * Hand-written test items in the style of Thai P2 school papers.
 *
 * Item format (all banks):
 *   prompt   - question text (English sentence and/or Thai instruction)
 *   options  - answer choices; THE FIRST ONE IS ALWAYS THE CORRECT ANSWER.
 *              The exam builder shuffles them before showing.
 *   explain  - short Thai explanation shown in the answer review
 *   topic    - grammar | dialogue | classroom (used for statistics/filters)
 *
 * Reading passages have a list of questions in the same format.
 * -----------------------------------------------------------------------------
 */
window.P2 = window.P2 || {};

/** Grammar: is/am/are, a/an, this/these, he/she, plurals, can, capitals. */
P2.GRAMMAR_ITEMS = [
  { prompt: 'This ___ a cat.', options: ['is', 'are', 'am', 'an'], explain: 'This (สิ่งเดียว) ใช้คู่กับ is → This is a cat.' },
  { prompt: 'These ___ apples.', options: ['are', 'is', 'am', 'a'], explain: 'These (หลายสิ่ง) ใช้คู่กับ are → These are apples.' },
  { prompt: 'I ___ a student.', options: ['am', 'is', 'are', 'an'], explain: 'I ใช้คู่กับ am เสมอ → I am a student.' },
  { prompt: 'You ___ my friend.', options: ['are', 'is', 'am', 'a'], explain: 'You ใช้คู่กับ are → You are my friend.' },
  { prompt: 'She ___ my sister.', options: ['is', 'are', 'am', 'be'], explain: 'He / She / It ใช้คู่กับ is.' },
  { prompt: 'We ___ happy.', options: ['are', 'is', 'am', 'an'], explain: 'We (พวกเรา) ใช้คู่กับ are.' },
  { prompt: '👨 ___ is my father.', options: ['He', 'She', 'It', 'They'], explain: 'ผู้ชาย 1 คน ใช้ He (เขา ผู้ชาย).' },
  { prompt: '👩 ___ is my mother.', options: ['She', 'He', 'It', 'We'], explain: 'ผู้หญิง 1 คน ใช้ She (เธอ ผู้หญิง).' },
  { prompt: '🐶 ___ is a dog.', options: ['It', 'He', 'She', 'They'], explain: 'สัตว์หรือสิ่งของ 1 อย่าง ใช้ It.' },
  { prompt: 'I have ___ apple.', options: ['an', 'a', 'two', 'are'], explain: 'apple ขึ้นต้นด้วยเสียงสระ (a) จึงใช้ an.' },
  { prompt: 'I have ___ dog.', options: ['a', 'an', 'three', 'is'], explain: 'dog ขึ้นต้นด้วยเสียงพยัญชนะ จึงใช้ a.' },
  { prompt: 'It is ___ egg.', options: ['an', 'a', 'two', 'am'], explain: 'egg ขึ้นต้นด้วยสระ e จึงใช้ an.' },
  { prompt: 'It is ___ elephant.', options: ['an', 'a', 'is', 'two'], explain: 'elephant ขึ้นต้นด้วยสระ e จึงใช้ an.' },
  { prompt: 'This is ___ orange.', options: ['an', 'a', 'are', 'three'], explain: 'orange ขึ้นต้นด้วยสระ o จึงใช้ an.' },
  { prompt: 'I can see three ___.', options: ['birds', 'bird', 'a bird', 'an bird'], explain: 'มากกว่า 1 ต้องเติม s → three birds.' },
  { prompt: 'She has two ___.', options: ['cats', 'cat', 'a cat', 'an cat'], explain: 'two (2 ตัว) ต้องเติม s → two cats.' },
  { prompt: 'There ___ a bird in the tree.', options: ['is', 'are', 'am', 'be'], explain: 'สิ่งเดียว (a bird) ใช้ There is.' },
  { prompt: 'There ___ five ducks.', options: ['are', 'is', 'am', 'a'], explain: 'หลายสิ่ง (five ducks) ใช้ There are.' },
  { prompt: 'I ___ swim. 🏊', options: ['can', 'am', 'is', 'are'], explain: 'can = สามารถ ใช้หน้าคำกริยา → I can swim.' },
  { prompt: 'Can you ride a bike?  Yes, I ___.', options: ['can', "can't", 'am', 'do'], explain: 'ตอบรับว่าทำได้ → Yes, I can.' },
  { prompt: 'Can a fish fly?  No, it ___.', options: ["can't", 'can', 'is', 'does'], explain: 'ปลาบินไม่ได้ → No, it can\'t (cannot).' },
  { prompt: 'Can a bird fly?  ___', options: ['Yes, it can.', "No, it can't.", 'Yes, it is.', 'No, I am.'], explain: 'นกบินได้ → Yes, it can.' },
  { prompt: 'Do you like bananas?  Yes, I ___.', options: ['do', 'am', 'is', 'can'], explain: 'ถามด้วย Do ตอบด้วย do → Yes, I do.' },
  { prompt: 'Do you like snakes?  No, I ___.', options: ["don't", 'do', 'am not', "isn't"], explain: 'ถามด้วย Do ตอบปฏิเสธด้วย don\'t.' },
  { prompt: 'What color is it?  It is ___.', options: ['red', 'Monday', 'three', 'a cat'], explain: 'ถามสี (What color) ต้องตอบเป็นสี.' },
  { prompt: 'What day is today?  Today is ___.', options: ['Monday', 'sunny', 'red', 'seven'], explain: 'ถามวัน (What day) ต้องตอบชื่อวัน.' },
  { prompt: 'How old are you?  I am ___ years old.', options: ['eight', 'happy', 'Monday', 'blue'], explain: 'How old ถามอายุ ตอบเป็นตัวเลข.' },
  { prompt: 'How many pencils?  ___', options: ['Five pencils.', 'Red pencils.', 'It is a pencil.', 'Yes, it is.'], explain: 'How many ถามจำนวน ตอบเป็นตัวเลข.' },
  { prompt: 'How is the weather today?  It is ___.', options: ['sunny', 'Sunday', 'seven', 'a sun'], explain: 'ถามสภาพอากาศ ตอบ sunny / rainy / cloudy ฯลฯ' },
  { prompt: 'My name ___ Ploy.', options: ['is', 'are', 'am', 'be'], explain: 'My name is ... = ฉันชื่อ ...' },
  { prompt: 'ข้อใดเขียนถูกต้อง', options: ['My name is Ben.', 'my name is ben.', 'My Name is ben.', 'my name is Ben'], explain: 'ต้นประโยคและชื่อคนขึ้นต้นด้วยตัวพิมพ์ใหญ่ และจบด้วยจุด (.)' },
  { prompt: 'ข้อใดเขียนถูกต้อง', options: ['How are you?', 'How are you.', 'how are you?', 'How are you,'], explain: 'ประโยคคำถามจบด้วยเครื่องหมาย ? และขึ้นต้นด้วยตัวพิมพ์ใหญ่' },
  { prompt: 'ข้อใดเรียงประโยคถูกต้อง', options: ['This is a pen.', 'Is this pen a.', 'A pen this is.', 'Pen is a this.'], explain: 'This is a pen. = นี่คือปากกา' },
  { prompt: 'ข้อใดเรียงประโยคถูกต้อง', options: ['I like milk.', 'Milk I like.', 'Like I milk.', 'I milk like.'], explain: 'ประธาน + กริยา + กรรม → I like milk.' },
  { prompt: 'ข้อใดเป็นจำนวนมากกว่า 1 (พหูพจน์)', options: ['two books', 'a book', 'one book', 'an book'], explain: 'มากกว่า 1 ต้องเติม s → two books.' },
  { prompt: 'Look! The elephant is very ___.', options: ['big', 'small', 'sad', 'Monday'], explain: 'ช้างตัวใหญ่ → big.' },
  { prompt: 'An ant is very ___.', options: ['small', 'big', 'tall', 'hot'], explain: 'มดตัวเล็ก → small.' },
  { prompt: 'I am hungry. I want to ___.', options: ['eat', 'sleep', 'swim', 'sing'], explain: 'hungry = หิว จึงอยากกิน (eat).' },
  { prompt: 'I am tired. I want to ___.', options: ['sleep', 'run', 'dance', 'jump'], explain: 'tired = เหนื่อย จึงอยากนอน (sleep).' },
  { prompt: 'It is rainy. Take your ___.', options: ['umbrella', 'kite', 'ice cream', 'ball'], explain: 'ฝนตกต้องใช้ร่ม (umbrella).' },
];

/** Dialogues: choose the best reply (บทสนทนา). */
P2.DIALOGUE_ITEMS = [
  { prompt: 'A: Hello!\nB: ___', options: ['Hi!', 'Goodbye.', 'Thank you.', "I'm sorry."], explain: 'ทักทาย Hello! ตอบ Hi! / Hello!' },
  { prompt: 'A: How are you?\nB: ___', options: ["I'm fine, thank you.", "I'm seven.", 'My name is Nok.', 'It is a cat.'], explain: 'How are you? = สบายดีไหม ตอบ I\'m fine, thank you.' },
  { prompt: 'A: Thank you.\nB: ___', options: ["You're welcome.", 'Thank you.', 'Hello.', 'Yes, I can.'], explain: 'เมื่อมีคนขอบคุณ ตอบ You\'re welcome. (ไม่เป็นไร ด้วยความยินดี)' },
  { prompt: 'A: Goodbye.\nB: ___', options: ['See you.', 'Good morning.', 'How are you?', 'Nice to meet you.'], explain: 'ลาก่อน ตอบ Goodbye. / See you.' },
  { prompt: "A: What's your name?\nB: ___", options: ['My name is Ploy.', "I'm fine.", "I'm eight.", 'It is red.'], explain: 'ถามชื่อ ตอบ My name is ...' },
  { prompt: 'A: How old are you?\nB: ___', options: ["I'm eight years old.", "I'm fine.", 'My name is Tom.', "It's Monday."], explain: 'How old = อายุเท่าไร' },
  { prompt: "A: I'm sorry.\nB: ___", options: ["That's OK.", 'Thank you.', 'Hello.', 'Yes, it is.'], explain: 'เมื่อมีคนขอโทษ ตอบ That\'s OK. / It\'s OK.' },
  { prompt: 'A: Good morning, teacher.\nB: ___', options: ['Good morning, class.', 'Good night.', 'Goodbye.', 'Thank you.'], explain: 'ทักทายตอนเช้า ตอบ Good morning.' },
  { prompt: 'A: Nice to meet you.\nB: ___', options: ['Nice to meet you, too.', "I'm sorry.", 'Goodbye.', "I'm seven."], explain: 'ยินดีที่ได้รู้จัก ตอบ Nice to meet you, too.' },
  { prompt: 'A: May I come in?\nB: ___', options: ['Yes, come in.', 'Goodbye.', "I'm fine.", 'It is a dog.'], explain: 'ขออนุญาตเข้าห้อง ครูตอบ Yes, come in.' },
  { prompt: 'A: What is this?\nB: ___', options: ["It's a pen.", "I'm fine.", 'Yes, I can.', "I'm seven."], explain: 'What is this? = นี่คืออะไร ตอบ It\'s a ...' },
  { prompt: 'A: Happy birthday!\nB: ___', options: ['Thank you.', "You're welcome.", "I'm sorry.", 'Good night.'], explain: 'เมื่อมีคนอวยพรวันเกิด ตอบ Thank you.' },
  { prompt: 'A: Can I borrow your pencil?\nB: ___', options: ['Here you are.', 'Goodbye.', "I'm eight.", 'Good morning.'], explain: 'ยื่นของให้ พูดว่า Here you are. (นี่จ้ะ)' },
  { prompt: 'A: Where is the cat?\nB: ___', options: ["It's under the table.", "It's red.", "It's Monday.", "It's three."], explain: 'Where = ที่ไหน ตอบตำแหน่ง เช่น under the table.' },
  { prompt: 'A: What do you like?\nB: ___', options: ['I like mangoes.', "I'm fine.", 'Yes, I do.', "It's sunny."], explain: 'What do you like? = ชอบอะไร ตอบ I like ...' },
  { prompt: 'A: Good night, Mom.\nB: ___', options: ['Good night.', 'Good morning.', 'Hello.', 'Thank you.'], explain: 'ก่อนนอน พูด Good night.' },
];

/** Classroom language and situations (คำสั่ง / สถานการณ์). */
P2.CLASSROOM_ITEMS = [
  { prompt: 'ครูพูดว่า "Stand up, please." นักเรียนต้องทำอย่างไร', options: ['ยืนขึ้น', 'นั่งลง', 'เปิดหนังสือ', 'ยกมือ'], explain: 'Stand up = ยืนขึ้น' },
  { prompt: 'ครูพูดว่า "Sit down, please." นักเรียนต้องทำอย่างไร', options: ['นั่งลง', 'ยืนขึ้น', 'ปิดประตู', 'เข้าแถว'], explain: 'Sit down = นั่งลง' },
  { prompt: 'ครูพูดว่า "Open your book." นักเรียนต้องทำอย่างไร', options: ['เปิดหนังสือ', 'ปิดหนังสือ', 'อ่านหนังสือ', 'เขียนชื่อ'], explain: 'Open = เปิด, book = หนังสือ' },
  { prompt: 'ครูพูดว่า "Close your book." นักเรียนต้องทำอย่างไร', options: ['ปิดหนังสือ', 'เปิดหนังสือ', 'ยืนขึ้น', 'ฟังครู'], explain: 'Close = ปิด' },
  { prompt: 'ครูพูดว่า "Be quiet, please." หมายความว่าอย่างไร', options: ['กรุณาเงียบ', 'กรุณาร้องเพลง', 'กรุณานั่งลง', 'กรุณาออกไป'], explain: 'Be quiet = เงียบ' },
  { prompt: 'ครูพูดว่า "Raise your hand." นักเรียนต้องทำอย่างไร', options: ['ยกมือ', 'ปรบมือ', 'ล้างมือ', 'ยืนขึ้น'], explain: 'Raise your hand = ยกมือ' },
  { prompt: 'ครูพูดว่า "Listen, please." นักเรียนต้องทำอย่างไร', options: ['ตั้งใจฟัง', 'เขียน', 'วาดรูป', 'วิ่ง'], explain: 'Listen = ฟัง' },
  { prompt: 'ครูพูดว่า "Line up, please." นักเรียนต้องทำอย่างไร', options: ['เข้าแถว', 'นั่งลง', 'กลับบ้าน', 'ร้องเพลง'], explain: 'Line up = เข้าแถว' },
  { prompt: 'ครูพูดว่า "Look at the board." นักเรียนต้องทำอย่างไร', options: ['มองที่กระดาน', 'เขียนบนกระดาน', 'ลบกระดาน', 'ปิดตา'], explain: 'Look at = มองดู, board = กระดาน' },
  { prompt: 'ถ้าต้องการให้เพื่อนเปิดประตู จะพูดว่าอย่างไร', options: ['Open the door, please.', 'Close the door, please.', 'Sit down, please.', 'Stand up, please.'], explain: 'Open the door = เปิดประตู' },
  { prompt: 'พบครูตอนเช้า ควรพูดว่าอย่างไร', options: ['Good morning, teacher.', 'Good night, teacher.', 'Goodbye, teacher.', 'Thank you, teacher.'], explain: 'Good morning = สวัสดีตอนเช้า' },
  { prompt: 'ทำของเพื่อนตกพื้น ควรพูดว่าอย่างไร', options: ["I'm sorry.", 'Thank you.', 'Hello.', 'Good morning.'], explain: 'I\'m sorry = ขอโทษ' },
  { prompt: 'เพื่อนให้ขนม ควรพูดว่าอย่างไร', options: ['Thank you.', "I'm sorry.", 'Goodbye.', 'Sit down.'], explain: 'Thank you = ขอบคุณ' },
  { prompt: 'ก่อนกลับบ้าน บอกลาครู ควรพูดว่าอย่างไร', options: ['Goodbye, teacher.', 'Good morning, teacher.', 'Hello, teacher.', 'Nice to meet you.'], explain: 'Goodbye = ลาก่อน' },
  { prompt: 'อยากเข้าห้องเรียนที่ครูกำลังสอน ควรพูดว่าอย่างไร', options: ['May I come in?', 'May I go out?', 'How are you?', 'What is this?'], explain: 'May I come in? = ขออนุญาตเข้าห้องค่ะ/ครับ' },
  { prompt: 'อยากไปเข้าห้องน้ำ ควรพูดกับครูว่าอย่างไร', options: ['May I go to the toilet?', 'May I come in?', 'Good morning.', 'Here you are.'], explain: 'May I go to the toilet? = ขออนุญาตไปห้องน้ำ' },
];

/**
 * Reading passages (การอ่าน). Short texts like the ones on P2 papers,
 * each followed by 3 questions. Options: first = correct.
 */
P2.READING_PASSAGES = [
  {
    text: 'My name is Ploy. I am eight years old. I have a cat. Its name is Mali. Mali is white. Mali likes fish.',
    questions: [
      { prompt: 'How old is Ploy?', options: ['eight', 'seven', 'nine', 'ten'], explain: '"I am eight years old."' },
      { prompt: 'What color is Mali?', options: ['white', 'black', 'brown', 'yellow'], explain: '"Mali is white."' },
      { prompt: 'What does Mali like?', options: ['fish', 'milk', 'rice', 'bread'], explain: '"Mali likes fish."' },
      { prompt: 'Mali คืออะไร', options: ['แมว', 'สุนัข', 'นก', 'ปลา'], explain: '"I have a cat. Its name is Mali." Mali เป็นแมว' },
    ],
  },
  {
    text: 'This is Tom. He is my brother. He can swim. He can ride a bike. He cannot sing. He likes bananas.',
    questions: [
      { prompt: 'Who is Tom?', options: ['my brother', 'my sister', 'my father', 'my teacher'], explain: '"He is my brother."' },
      { prompt: 'Tom cannot ___.', options: ['sing', 'swim', 'ride a bike', 'eat'], explain: '"He cannot sing."' },
      { prompt: 'What does Tom like?', options: ['bananas', 'apples', 'mangoes', 'cake'], explain: '"He likes bananas."' },
    ],
  },
  {
    text: 'Today is Monday. It is sunny. I go to school. I have a red bag. In my bag, there are two pencils and a book.',
    questions: [
      { prompt: 'What day is today?', options: ['Monday', 'Sunday', 'Friday', 'Tuesday'], explain: '"Today is Monday."' },
      { prompt: 'How is the weather?', options: ['sunny', 'rainy', 'cloudy', 'cold'], explain: '"It is sunny."' },
      { prompt: 'How many pencils are there?', options: ['two', 'one', 'three', 'four'], explain: '"there are two pencils"' },
      { prompt: 'What color is the bag?', options: ['red', 'blue', 'green', 'pink'], explain: '"I have a red bag."' },
    ],
  },
  {
    text: 'Look at the farm. There are three cows and five ducks. The dog is under the tree. The bird is in the tree.',
    questions: [
      { prompt: 'How many ducks are there?', options: ['five', 'three', 'two', 'four'], explain: '"five ducks"' },
      { prompt: 'Where is the dog?', options: ['under the tree', 'in the tree', 'on the tree', 'in the house'], explain: '"The dog is under the tree."' },
      { prompt: 'Where is the bird?', options: ['in the tree', 'under the tree', 'on the cow', 'in the water'], explain: '"The bird is in the tree."' },
    ],
  },
  {
    text: 'I am Nok. There are four people in my family: my father, my mother, my sister and me. My sister is five. We like noodles.',
    questions: [
      { prompt: 'How many people are in the family?', options: ['four', 'three', 'five', 'two'], explain: '"There are four people in my family"' },
      { prompt: 'How old is Nok\'s sister?', options: ['five', 'four', 'eight', 'seven'], explain: '"My sister is five."' },
      { prompt: 'What do they like?', options: ['noodles', 'rice', 'cake', 'milk'], explain: '"We like noodles."' },
    ],
  },
  {
    text: 'It is cold today. Ben has a blue hat and a brown coat. He drinks hot milk. He is happy.',
    questions: [
      { prompt: 'How is the weather today?', options: ['cold', 'hot', 'sunny', 'rainy'], explain: '"It is cold today."' },
      { prompt: 'What color is Ben\'s hat?', options: ['blue', 'brown', 'red', 'black'], explain: '"a blue hat"' },
      { prompt: 'What does Ben drink?', options: ['milk', 'water', 'juice', 'tea'], explain: '"He drinks hot milk."' },
    ],
  },
];
