/**
 * SBA Portal — Community Project
 * Starter item bank (OPTIONAL, fully editable/deletable from the admin
 * console → Item Bank). Seeded by first-run /setup so paper generation is
 * usable immediately — the admin can edit, import or delete every question.
 *
 * Content follows the KP textbook curriculum per grade band:
 *   L = Grades 1–3, M = Grades 4–5, U = Grades 6–8
 * Urdu-medium subjects (Urdu, Islamiat, General Knowledge) carry both
 * English and Nastaliq question text; the generator prints Urdu when the
 * subject is Urdu-medium and the Urdu text exists.
 */

export type Band = "L" | "M" | "U";

export const BAND_GRADES: Record<Band, number[]> = {
  L: [1, 2, 3],
  M: [4, 5],
  U: [6, 7, 8],
};

export interface BankMcq {
  en: { q: string; a: string; b: string; c: string; d: string; ans: "A" | "B" | "C" | "D" };
  ur?: { q: string; a: string; b: string; c: string; d: string };
}
export interface BankWritten {
  en: { q: string; answer: string };
  ur?: { q: string; answer: string };
}
export interface BankSet {
  subject: string;
  band: Band;
  mcq: BankMcq[];
  rrq: BankWritten[];
  erq: BankWritten[];
}

export const STARTER_BANK: BankSet[] = [
  // ───────────────────────── English ─────────────────────────
  {
    subject: "English",
    band: "L",
    mcq: [
      { en: { q: "What is the plural of \"book\"?", a: "books", b: "bookes", c: "bookies", d: "book", ans: "A" } },
      { en: { q: "Choose the correct spelling.", a: "skool", b: "school", c: "shool", d: "scool", ans: "B" } },
      { en: { q: "Which word is a vowel?", a: "b", b: "c", c: "e", d: "d", ans: "C" } },
      { en: { q: "What is the opposite of \"big\"?", a: "large", b: "huge", c: "tall", d: "small", ans: "D" } },
      { en: { q: "\"She ___ a letter yesterday.\" Choose the correct verb.", a: "write", b: "wrote", c: "writes", d: "writing", ans: "B" } },
      { en: { q: "Which word is a noun?", a: "run", b: "quickly", c: "school", d: "beautiful", ans: "C" } },
      { en: { q: "What is the past tense of \"eat\"?", a: "eated", b: "eating", c: "eaten", d: "ate", ans: "D" } },
      { en: { q: "Choose the correct article: \"___ apple a day.\"", a: "A", b: "An", c: "The", d: "Some", ans: "B" } },
      { en: { q: "Which sentence is correct?", a: "He go to school.", b: "He going school.", c: "He goes to school.", d: "He gone school.", ans: "C" } },
      { en: { q: "What is the opposite of \"day\"?", a: "night", b: "morning", c: "evening", d: "noon", ans: "A" } },
      { en: { q: "Which is a naming word (noun)?", a: "jump", b: "teacher", c: "sadly", d: "red", ans: "B" } },
      { en: { q: "Punctuate: \"where are you going\"", a: "Where are you going.", b: "where are you going?", c: "Where are you going?", d: "Where are you going!", ans: "C" } },
    ],
    rrq: [
      { en: { q: "Write two sentences about your school.", answer: "Any two correct sentences about the school." } },
      { en: { q: "Change into the past tense: \"I play cricket every day.\"", answer: "I played cricket every day." } },
      { en: { q: "Give two examples of naming words from your classroom.", answer: "e.g. desk, board, teacher, chair" } },
      { en: { q: "Write the plural of: pen, bird, mango.", answer: "pens, birds, mangoes" } },
      { en: { q: "Circle the vowels in the word \"education\".", answer: "e, u, a, i, o" } },
    ],
    erq: [
      { en: { q: "Write a short paragraph about your favourite book and why you like it.", answer: "Marks awarded for content, organisation, grammar and spelling." } },
      { en: { q: "Describe your best friend in five sentences.", answer: "Marks awarded for complete sentences, correct vocabulary and punctuation." } },
    ],
  },
  {
    subject: "English",
    band: "M",
    mcq: [
      { en: { q: "Choose the correct spelling.", a: "beautifull", b: "beautiful", c: "beutiful", d: "beatiful", ans: "B" } },
      { en: { q: "What is the plural of \"child\"?", a: "childs", b: "childes", c: "children", d: "childrens", ans: "C" } },
      { en: { q: "\"The sun rises in the east.\" This sentence is:", a: "a question", b: "a command", c: "an exclamation", d: "a statement", ans: "D" } },
      { en: { q: "Which word is an adjective?", a: "quickly", b: "bright", c: "run", d: "school", ans: "B" } },
      { en: { q: "Choose the correct verb: \"They ___ football now.\"", a: "plays", b: "played", c: "are playing", d: "play", ans: "C" } },
      { en: { q: "What is the opposite of \"ancient\"?", a: "old", b: "modern", c: "historic", d: "past", ans: "B" } },
      { en: { q: "Which is a collective noun?", a: "team", b: "boy", c: "river", d: "tree", ans: "A" } },
      { en: { q: "Pick the correct preposition: \"The book is ___ the table.\"", a: "in", b: "at", c: "under", d: "of", ans: "C" } },
      { en: { q: "What is the past tense of \"teach\"?", a: "teached", b: "taught", c: "teach", d: "teaching", ans: "B" } },
      { en: { q: "Which sentence shows a comma used correctly?", a: "I bought apples bananas and grapes.", b: "I bought, apples bananas and grapes.", c: "I bought apples, bananas, and grapes.", d: "I bought apples bananas, and grapes.", ans: "C" } },
      { en: { q: "A synonym for \"happy\" is:", a: "angry", b: "joyful", c: "tired", d: "sleepy", ans: "B" } },
      { en: { q: "Which word is an adverb?", a: "slowly", b: "slow", c: "slowness", d: "slowlyest", ans: "A" } },
    ],
    rrq: [
      { en: { q: "Write the past tense of: go, eat, take, write.", answer: "went, ate, took, wrote" } },
      { en: { q: "Make two sentences using \"and\" and \"but\".", answer: "Any two correct compound sentences." } },
      { en: { q: "Change into the plural: \"The boy is flying a kite.\"", answer: "The boys are flying kites." } },
      { en: { q: "Write two words that rhyme with \"night\".", answer: "light, right, sight, bright" } },
      { en: { q: "Punctuate: \"what a beautiful scene it is\"", answer: "What a beautiful scene it is!" } },
    ],
    erq: [
      { en: { q: "Write an application to your head teacher asking for two days' leave because you are sick.", answer: "Marks for correct format (address, salutation, body, closing), grammar and clarity." } },
      { en: { q: "Write a paragraph of eight sentences on \"A Rainy Day\".", answer: "Marks for content relevance, sentence structure, vocabulary and spelling." } },
    ],
  },
  {
    subject: "English",
    band: "U",
    mcq: [
      { en: { q: "Choose the correct spelling.", a: "occurrence", b: "ocurrence", c: "occurence", d: "occurrance", ans: "A" } },
      { en: { q: "\"Neither of the boys ___ present.\" Choose the correct verb.", a: "are", b: "is", c: "were", d: "have", ans: "B" } },
      { en: { q: "Which is a complex sentence?", a: "He ran fast.", b: "He ran and won.", c: "When the bell rang, he left.", d: "Run fast!", ans: "C" } },
      { en: { q: "A word opposite in meaning to \"generous\" is:", a: "kind", b: "selfish", c: "gentle", d: "honest", ans: "B" } },
      { en: { q: "Passive voice of \"Ali writes a letter\":", a: "A letter is written by Ali.", b: "A letter was written by Ali.", c: "A letter writes Ali.", d: "Ali is writing a letter.", ans: "A" } },
      { en: { q: "Which word is a conjunction?", a: "beneath", b: "although", c: "quickly", d: "bright", ans: "B" } },
      { en: { q: "The comparative form of \"difficult\" is:", a: "difficulter", b: "more difficult", c: "most difficult", d: "difficultest", ans: "B" } },
      { en: { q: "\"If I ___ rich, I would help the poor.\" Choose the correct verb.", a: "am", b: "was", c: "were", d: "will be", ans: "C" } },
      { en: { q: "Which is an abstract noun?", a: "honesty", b: "table", c: "river", d: "student", ans: "A" } },
      { en: { q: "Idiom \"to break the ice\" means:", a: "to break something", b: "to start a conversation", c: "to feel cold", d: "to be angry", ans: "B" } },
      { en: { q: "Choose the correctly punctuated sentence.", a: "Its a lovely morning.", b: "It's a lovely morning.", c: "Its' a lovely morning.", d: "Its a lovely morning?", ans: "B" } },
      { en: { q: "The word \"quickly\" is a/an:", a: "adjective", b: "noun", c: "adverb", d: "pronoun", ans: "C" } },
    ],
    rrq: [
      { en: { q: "Change into passive voice: \"The teacher praised the student.\"", answer: "The student was praised by the teacher." } },
      { en: { q: "Write two sentences using \"since\" and \"for\" correctly.", answer: "Any two correct sentences showing duration." } },
      { en: { q: "Correct the sentence: \"He don't like mangoes.\"", answer: "He doesn't like mangoes." } },
      { en: { q: "Give one word for: \"a person who teaches\".", answer: "teacher" } },
      { en: { q: "Use \"neither … nor\" in a sentence.", answer: "Any grammatically correct sentence using neither…nor." } },
    ],
    erq: [
      { en: { q: "Write a letter to your father telling him about your progress in studies.", answer: "Marks for format, content, expression and grammar." } },
      { en: { q: "Write a story that begins with: \"One hot afternoon, the classroom fan stopped…\"", answer: "Marks for plot, paragraphing, tenses, vocabulary and spelling." } },
    ],
  },

  // ───────────────────────── Urdu ─────────────────────────
  {
    subject: "Urdu",
    band: "L",
    mcq: [
      {
        en: { q: "What is the plural of \"کتاب\" (book)?", a: "کتابیں", b: "کتابون", c: "کتاب", d: "کتابی", ans: "A" },
        ur: { q: "”کتاب“ کی جمع کیا ہے؟", a: "کتابیں", b: "کتابون", c: "کتاب", d: "کتابی" },
      },
      {
        en: { q: "How many letters are in the Urdu alphabet?", a: "36", b: "38", c: "40", d: "42", ans: "B" },
        ur: { q: "اردو حروفِ تہجی کتنے ہیں؟", a: "چھتیس", b: "اڑتیس", c: "چالیس", d: "بیالیس" },
      },
      {
        en: { q: "\"ارے\" is called:", a: "حرفِ جار", b: "حرفِ ندا", c: "حرفِ عطف", d: "اسم", ans: "B" },
        ur: { q: "”ارے“ کو کیا کہتے ہیں؟", a: "حرفِ جار", b: "حرفِ ندا", c: "حرفِ عطف", d: "اسم" },
      },
      {
        en: { q: "The opposite of ”دن“ (day) is:", a: "رات", b: "صبح", c: "شام", d: "دوپہر", ans: "A" },
        ur: { q: "”دن“ کا متضاد بتائیں۔", a: "رات", b: "صبح", c: "شام", d: "دوپہر" },
      },
      {
        en: { q: "Which one is a noun (اسم)?", a: "کتاب", b: "سو", c: "اور", d: "کیوں", ans: "A" },
        ur: { q: "درج ذیل میں سے اسم کون سا ہے؟", a: "کتاب", b: "سو", c: "اور", d: "کیوں" },
      },
      {
        en: { q: "“پانی” is the plural of:", a: "پانیں", b: "پانیوں", c: "پانی کا واحد ہے", d: "پانے", ans: "C" },
        ur: { q: "”پانی“ کا واحد ہے:", a: "پانیں", b: "پانیوں", c: "پانی", d: "پانے" },
      },
      {
        en: { q: "The word ”مدرسے“ ends with which sound?", a: "الف", b: "واؤ", c: "یاء", d: "ہاء", ans: "B" },
        ur: { q: "”مدرسے“ آخر میں کون سی آواز ہے؟", a: "الف", b: "واؤ", c: "یاء", d: "ہاء" },
      },
      {
        en: { q: "Which is a Urdu word for “school”?", a: "مدرسہ", b: "بازار", c: "سبزی", d: "کھیل", ans: "A" },
        ur: { q: "”اسکول“ کے لیے کون سا لفظ درست ہے؟", a: "مدرسہ", b: "بازار", c: "سبزی", d: "کھیل" },
      },
      {
        en: { q: "”ہم سب ساتھ کھیلتے ہیں“ — the underlined word ”ساتھ“ is:", a: "اسم", b: "فعل", c: "متعلق فعل", d: "حرف", ans: "C" },
        ur: { q: "”ہم سب ساتھ کھیلتے ہیں“ — ”ساتھ“ کیا ہے؟", a: "اسم", b: "فعل", c: "متعلق فعل", d: "حرف" },
      },
      {
        en: { q: "Which is the correct order (اردو)?", a: "ت ب پ", b: "پ ب ت", c: "ب ت پ", d: "ت پ ب", ans: "B" },
        ur: { q: "درست ترتیب بتائیں:", a: "ت ب پ", b: "پ ب ت", c: "ب ت پ", d: "ت پ ب" },
      },
      {
        en: { q: "”ماں“ کا متضاد ہے:", a: "بہن", b: "باپ", c: "بھائی", d: "دادی", ans: "B" },
        ur: { q: "”ماں“ کا متضاد ہے:", a: "بہن", b: "باپ", c: "بھائی", d: "دادی" },
      },
      {
        en: { q: "درجہ اول میں ”الف“ سے پہلے کون سا حرف ہے؟", a: "الف", b: "بے", c: "پے", d: "تے", ans: "A" },
        ur: { q: "سب سے پہلا اردو حرف ہے:", a: "الف", b: "بے", c: "پے", d: "تے" },
      },
    ],
    rrq: [
      {
        en: { q: "Write any two sentences about your school in Urdu.", answer: "کوئی بھی دو درست جملے۔" },
        ur: { q: "اپنے مدرسے کے بارے میں دو جملے لکھیں۔", answer: "کوئی بھی دو درست جملے۔" },
      },
      {
        en: { q: "Write the plural of: قلم، لڑکا، سبزی.", answer: "قلمیں، لڑکے، سبزیاں" },
        ur: { q: "جمع لکھیں: قلم، لڑکا، سبزی۔", answer: "قلمیں، لڑکے، سبزیاں" },
      },
      {
        en: { q: "Fill in the opposite (متضاد): دن، سردی، آنکھ۔", answer: "رات، گرمی، کان" },
        ur: { q: "متضاد لکھیں: دن، سردی، آنکھ۔", answer: "رات، گرمی، کان" },
      },
      {
        en: { q: "Make a sentence with the word ”محنت“.", answer: "کوئی بھی درست جملہ۔" },
        ur: { q: "”محنت“ کے جملے میں استعمال کریں۔", answer: "کوئی بھی درست جملہ۔" },
      },
      {
        en: { q: "Separate حروفِ تہجی from: کتاب.", answer: "ک، ت، ا، ب" },
        ur: { q: "”کتاب“ کے حروفِ تہجی الگ کریں۔", answer: "ک، ت، ا، ب" },
      },
    ],
    erq: [
      {
        en: { q: "Write a short paragraph in Urdu about “My Mother”.", answer: "مواد، ترتیب اور املا پر نمبر عائد ہوں گے۔" },
        ur: { q: "”میری ماں“ کے عنوان پر ایک مختصر پیراگراف لکھیں۔", answer: "مواد، ترتیب اور املا پر نمبر عائد ہوں گے۔" },
      },
      {
        en: { q: "Write five sentences about a rainy day in Urdu.", answer: "درست جملوں، الفاظ اور املا پر نمبر دیے جائیں گے۔" },
        ur: { q: "بارش کے دن کے بارے میں پانچ جملے لکھیں۔", answer: "درست جملوں، الفاظ اور املا پر نمبر دیے جائیں گے۔" },
      },
    ],
  },
  {
    subject: "Urdu",
    band: "M",
    mcq: [
      {
        en: { q: "”درخت“ کی جمع ہے:", a: "درختیں", b: "درختون", c: "درختو", d: "درختے", ans: "A" },
        ur: { q: "”درخت“ کی جمع ہے:", a: "درختیں", b: "درختون", c: "درختو", d: "درختے" },
      },
      {
        en: { q: "”محنت کرنے والا“ کا مطلب ہے:", a: "سست", b: "محنتی", c: "کامیاب", d: "امیر", ans: "B" },
        ur: { q: "”محنتی“ کا مطلب ہے:", a: "سست", b: "محنت کرنے والا", c: "کامیاب", d: "امیر" },
      },
      {
        en: { q: "Which is حرفِ جار?", a: "نے", b: "کو", c: "ہے", d: "اور", ans: "B" },
        ur: { q: "درج ذیل میں حرفِ جار کون سا ہے؟", a: "نے", b: "کو", c: "ہے", d: "اور" },
      },
      {
        en: { q: "”قومی ترانہ“ کسے کہتے ہیں؟", a: "ملی نغمہ", b: "قوم کا ترانہ", c: "دعائیہ", d: "نعت", ans: "B" },
        ur: { q: "”قومی ترانہ“ کیا ہے؟", a: "ملی نغمہ", b: "قوم کا ترانہ", c: "دعائیہ", d: "نعت" },
      },
      {
        en: { q: "”علم“ کا متضاد ہے:", a: "جاہل", b: "جاہل فعل", c: "عالم", d: "علمی", ans: "A" },
        ur: { q: "”علم“ کا متضاد لفظ ہے:", a: "جهالت", b: "عالم", c: "علمی", d: "تعلیم" },
      },
      {
        en: { q: "The national language of Pakistan is:", a: "پنجابی", b: "پشتو", c: "اردو", d: "سندھی", ans: "C" },
        ur: { q: "پاکستان کی قومی زبان ہے:", a: "پنجابی", b: "پشتو", c: "اردو", d: "سندھی" },
      },
      {
        en: { q: "”صاف“ کا مترادف (ہم معنی) ہے:", a: "گندا", b: "پاک", c: "کالا", d: "مٹیلا", ans: "B" },
        ur: { q: "”صاف“ کا ہم معنی لفظ ہے:", a: "گندا", b: "پاک", c: "کالا", d: "مٹیلا" },
      },
      {
        en: { q: "Which word is a فعل (verb)?", a: "لڑکا", b: "کتاب", c: "پڑھتا", d: "سکول", ans: "C" },
        ur: { q: "فعل کون سا ہے؟", a: "لڑکا", b: "کتاب", c: "پڑھتا", d: "سکول" },
      },
      {
        en: { q: "”پاکستان کے قومی پرچم کا رنگ“ — پرچم میں سبز رنگ کی پٹی کتنے حصے پر ہے؟", a: "دو تہائی", b: "ایک تہائی", c: "آدھا", d: "چوتھائی", ans: "A" },
        ur: { q: "قومی پرچم میں سبز حصہ کتنا ہے؟", a: "دو تہائی", b: "ایک تہائی", c: "آدھا", d: "چوتھائی" },
      },
      {
        en: { q: "”سچ بولو“ — یہ جملہ ہے:", a: "خبریہ", b: "استفہامیہ", c: "امریہ", d: "تعجبیہ", ans: "C" },
        ur: { q: "”سچ بولو“ کیا جملہ ہے؟", a: "خبریہ", b: "استفہامیہ", c: "امریہ", d: "تعجبیہ" },
      },
      {
        en: { q: "Allama Iqbal کی مشہور نظم ”شکوہ“ میں کس سے شکوہ کیا گیا ہے؟", a: "دشمن سے", b: "اللہ سے", c: "دوست سے", d: "حاکم سے", ans: "B" },
        ur: { q: "علامہ اقبال کی مشہور نظم ”شکوہ“ میں کس سے شکوہ کیا گیا ہے؟", a: "دشمن سے", b: "اللہ سے", c: "دوست سے", d: "حاکم سے" },
      },
      {
        en: { q: "”شہر“ کی جمع ہے:", a: "شہریں", b: "شہروں", c: "شہرے", d: "شہر", ans: "A" },
        ur: { q: "”شہر“ کی جمع ہے:", a: "شہریں", b: "شہروں", c: "شہرے", d: "شہر" },
      },
    ],
    rrq: [
      {
        en: { q: "اپنے آبائی گاؤں کے بارے میں تین جملے لکھیں۔", answer: "کوئی بھی تین درست جملے۔" },
        ur: { q: "اپنے آبائی گاؤں کے بارے میں تین جملے لکھیں۔", answer: "کوئی بھی تین درست جملے۔" },
      },
      {
        en: { q: "مندرجہ ذیل الفاظ کے ہم معنی لکھیں: محنت، سچ، دوست۔", answer: "کوشش، راست، رفیق" },
        ur: { q: "ہم معنی لکھیں: محنت، سچ، دوست۔", answer: "کوشش، راست، رفیق" },
      },
      {
        en: { q: "جملہ بنائیں: ”صبح“ اور ”شام“۔", answer: "کوئی بھی دو درست جملے۔" },
        ur: { q: "”صبح“ اور ”شام“ کے جملے بنائیں۔", answer: "کوئی بھی دو درست جملے۔" },
      },
      {
        en: { q: "قومی ترانہ کس نے لکھا؟", answer: "حفیظ جالندھری" },
        ur: { q: "قومی ترانے کے خالق کون ہیں؟", answer: "حفیظ جالندھری" },
      },
      {
        en: { q: "”دیگر“ اور ”دگر“ میں کیا فرق ہے؟ ایک ایک جملہ لکھیں۔", answer: "دیگر = باقی لوگ، دگر = دوسرا۔ جملے کے مطابق۔" },
        ur: { q: "”دیگر“ اور ”دگر“ کے معنی کے فرق کو جملوں سے واضح کریں۔", answer: "دیگر = باقی، دگر = دوسرا۔ درست جملے۔" },
      },
    ],
    erq: [
      {
        en: { q: "”میری پہلی کتاب“ کے عنوان پر ایک پیراگراف لکھیں۔", answer: "مواد، زبان اور املا پر نمبر عائد ہوں گے۔" },
        ur: { q: "”میری پہلی کتاب“ کے عنوان پر ایک پیراگراف لکھیں۔", answer: "مواد، زبان اور املا پر نمبر عائد ہوں گے۔" },
      },
      {
        en: { q: "اپنے پسندیدیدہ شاعر کے بارے میں پانچ جملے لکھیں۔", answer: "درست معلومات اور اظہار پر نمبر دیے جائیں گے۔" },
        ur: { q: "اپنے پسندیدیدہ شاعر کے بارے میں پانچ جملے لکھیں۔", answer: "درست معلومات اور اظہار پر نمبر دیے جائیں گے۔" },
      },
    ],
  },
  {
    subject: "Urdu",
    band: "U",
    mcq: [
      {
        en: { q: "”شاعرِ مشرق“ کس کو کہا جاتا ہے؟", a: "غالب", b: "اقبال", c: "فیض", d: "فراز", ans: "B" },
        ur: { q: "”شاعرِ مشرق“ کسے کہتے ہیں؟", a: "غالب", b: "علامہ اقبال", c: "فیض احمد فیض", d: "احمد فراز" },
      },
      {
        en: { q: "”اردو کی پہلی کتاب“ جسے اردو نثر کا آغاز مانا جاتا ہے:", a: "دستانِ امیر حمزہ", b: "باغ و بہار", c: "رانی کیتکی", d: "سب رس", ans: "A" },
        ur: { q: "اردو نثر کی پہلی تصنیف مانے جانے والی کتاب ہے:", a: "دستانِ امیر حمزہ", b: "باغ و بہار", c: "رانی کیتکی", d: "سب رس" },
      },
      {
        en: { q: "”چراغ تھے اور تنہا تھے“ کس کا کلام ہے؟", a: "فیض", b: "ناصر", c: "منظر", d: "فراز", ans: "A" },
        ur: { q: "”چراغ تھے اور تنہا تھے“ کس شاعر کا مصرع ہے؟", a: "فیض احمد فیض", b: "ناصر کاظمی", c: "منظر نقوی", d: "احمد فراز" },
      },
      {
        en: { q: "”سفر نامہ“ کس صنفِ ادب میں آتا ہے؟", a: "افسانہ", b: "سوانح", c: "سفرنامہ", d: "مضمون", ans: "C" },
        ur: { q: "”سفر نامہ“ کس صنف میں شامل ہے؟", a: "افسانہ", b: "سوانح عمری", c: "سفرنامہ", d: "مقالہ" },
      },
      {
        en: { q: "The word ”غزل“ originated from which language?", a: "عربی", b: "فارسی", c: "ترکی", d: "ہندی", ans: "A" },
        ur: { q: "”غزل“ کا لفظ کس زبان سے نکلا ہے؟", a: "عربی", b: "فارسی", c: "ترکی", d: "ہندی" },
      },
      {
        en: { q: "”بہارِ اردو“ کے نام سے کس شاعر کو یاد کیا جاتا ہے؟", a: "میر", b: "سودا", c: "میر انیس", d: "غالب", ans: "A" },
        ur: { q: "”خدائے سخن“ کس شاعر کو کہا گیا؟", a: "میر تقی میر", b: "مرزا سودا", c: "میر انیس", d: "غالب" },
      },
      {
        en: { q: "”افسانہ“ کا لفظ کس زبان سے آیا ہے؟", a: "فارسی", b: "عربی", c: "ترکی", d: "انگریزی", ans: "B" },
        ur: { q: "”افسانہ“ کا لفظ کس زبان کا ہے؟", a: "فارسی", b: "عربی", c: "ترکی", d: "انگریزی" },
      },
      {
        en: { q: "جناب غالب کی صحافت کا مجموعہ کہلاتا ہے:", a: "دیوانِ غالب", b: "خطوطِ غالب", c: "کلیاتِ غالب", d: "سب", ans: "B" },
        ur: { q: "غالب کے خطوط کا مجموعہ کیا کہلاتا ہے؟", a: "دیوانِ غالب", b: "اودھے نالے خانہ آف کتاب (خطوط)", c: "کلیات", d: "سب" },
      },
      {
        en: { q: "درج ذیل میں سے صنفِ نظم ہے:", a: "مرثیہ", b: "قطعہ", c: "سانیک", d: "حمد", ans: "D" },
        ur: { q: "درج ذیل میں سے کون سی صنف نہیں ہے؟", a: "مرثیہ", b: "قطعہ", c: "مسدس", d: "حمد" },
      },
      {
        en: { q: "”عروس الادب“ کس صنف کو کہتے ہیں؟", a: "غزل", b: "مرثیہ", c: "افسانہ", d: "مضمون", ans: "A" },
        ur: { q: "”عروس الادب“ کس کو کہتے ہیں؟", a: "غزل", b: "مرثیہ", c: "افسانہ", d: "مضمون" },
      },
      {
        en: { q: "”اردو ادب“ کی پہلی کتاب کون سی ہے؟", a: "دستانِ امیر حمزہ", b: "مرزا کلیات", c: "نوں مضمون", d: "سب رس", ans: "A" },
        ur: { q: "اردو کی پہلی کتاب کون سی تسلیم کی جاتی ہے؟", a: "دستانِ امیر حمزہ", b: "کلیات", c: "نو مضمون", d: "سب رس" },
      },
      {
        en: { q: "”شہرِ سکوت“ کسے کہتے ہیں؟", a: "بشیر بدر", b: "راجندر سنگھ بیدی", c: "کرشن چندر", d: "پریم چند", ans: "A" },
        ur: { q: "”افسانہ نگاری“ میں کسے استاد مانا جاتا ہے؟", a: "پریم چند", b: "راجندر سنگھ بیدی", c: "کرشن چندر", d: "احمد ندیم قاسمی" },
      },
    ],
    rrq: [
      {
        en: { q: "علامہ اقبال کی زندگی کے بارے میں تین باتیں لکھیں۔", answer: "پیدائش ۱۸۷۷، شاعرِ مشرق، تصورِ خودی، پاکستان کا خواب وغیرہ میں سے تین۔" },
        ur: { q: "علامہ اقبال کے بارے میں تین اہم باتیں لکھیں۔", answer: "پیدائش ۱۸۷۷ء، شاعرِ مشرق، تصورِ خودی، پاکستان کا تصور وغیرہ۔" },
      },
      {
        en: { q: "غزل اور نظم میں دو فرق لکھیں۔", answer: "غزل میں متعدد اشعار اور مطلع و مقطع، نظم ایک موضوع؛ غزل قافیہ ردیف کی پابند ہو سکتی ہے، نظم آزاد بھی ہو سکتی ہے۔" },
        ur: { q: "غزل اور نظم میں دو فرق لکھیں۔", answer: "غزل میں مطلع و مقطع اور قافیہ ردیف لازم، نظم ایک ہی موضوع پر ہوتی ہے اور آزاد بھی ہو سکتی ہے۔" },
      },
      {
        en: { q: "”خودی“ کا مطلب آپ کے الفاظ میں لکھیں۔", answer: "بہتر جواب طالب علم کے اپنے الفاظ میں درست معنی پر مشتمل ہونا چاہیے۔" },
        ur: { q: "اقبال کے تصورِ ”خودی“ کو دو جملوں میں بیان کریں۔", answer: "خودی یعنی اپنی صلاحیتوں کا اعتماد اور خودی کے ذریعے ترقی۔" },
      },
      {
        en: { q: "فیض احمد فیض کی کوئی دو کتابیں لکھیں۔", answer: "نقشِ فریادی، دستِ صبا، زنداں نامہ (کوئی دو)" },
        ur: { q: "فیض احمد فیض کی دو کتابوں کے نام لکھیں۔", answer: "نقشِ فریادی، دستِ صبا، زنداں نامہ" },
      },
      {
        en: { q: "”افسانہ“ کی دو خصوصیات لکھیں۔", answer: "مختصر بیانیہ، ایک اثر، محدود کردار، کوئی بھی دو خصوصیات۔" },
        ur: { q: "افسانے کی دو خصوصیات لکھیں۔", answer: "مختصر بیانیہ، محدود کردار، ایک بنیادی اثر (کوئی دو)۔" },
      },
    ],
    erq: [
      {
        en: { q: "”علم حاصل کرنا ہر مسلمان مرد و عورت پر فرض ہے“ — اس حدیث کی روشنی میں تعلیم کی اہمیت پر پیراگراف لکھیں۔", answer: "مواد، دلائل، زبان اور املا پر نمبر عائد ہوں گے۔" },
        ur: { q: "”علم حاصل کرنا ہر مسلمان مرد و عورت پر فرض ہے“ — اس موضوع پر ایک مضمون لکھیں۔", answer: "مواد، دلائل، زبان اور املا پر نمبر عائد ہوں گے۔" },
      },
      {
        en: { q: "اپنے قومی ہیرو کے بارے میں مضمون لکھیں۔", answer: "درست معلومات، ترتیب اور اظہار پر نمبر دیے جائیں گے۔" },
        ur: { q: "”میرا قومی ہیرو“ کے عنوان پر مضمون لکھیں۔", answer: "درست معلومات، ترتیب اور اظہار پر نمبر دیے جائیں گے۔" },
      },
    ],
  },

  // ───────────────────────── Mathematics ─────────────────────────
  {
    subject: "Mathematics",
    band: "L",
    mcq: [
      { en: { q: "What is 5 + 3?", a: "7", b: "8", c: "9", d: "6", ans: "B" } },
      { en: { q: "Which number comes after 19?", a: "18", b: "21", c: "20", d: "10", ans: "C" } },
      { en: { q: "What is 10 − 4?", a: "6", b: "7", c: "5", d: "14", ans: "A" } },
      { en: { q: "How many sides does a triangle have?", a: "2", b: "3", c: "4", d: "5", ans: "B" } },
      { en: { q: "What is 2 × 3?", a: "5", b: "6", c: "8", d: "9", ans: "B" } },
      { en: { q: "Which is the smallest number?", a: "12", b: "21", c: "8", d: "17", ans: "C" } },
      { en: { q: "How many days are in a week?", a: "5", b: "6", c: "7", d: "8", ans: "C" } },
      { en: { q: "What is half of 10?", a: "4", b: "5", c: "6", d: "3", ans: "B" } },
      { en: { q: "Count the tens in 40:", a: "2", b: "3", c: "4", d: "5", ans: "C" } },
      { en: { q: "Which coin is worth 5 rupees?", a: "1 rupee coin", b: "2 rupee coin", c: "5 rupee coin", d: "10 rupee coin", ans: "C" } },
      { en: { q: "What is 6 + 6?", a: "11", b: "12", c: "13", d: "10", ans: "B" } },
      { en: { q: "A square has how many equal sides?", a: "2", b: "3", c: "4", d: "6", ans: "C" } },
    ],
    rrq: [
      { en: { q: "Ali has 4 pencils and buys 3 more. How many pencils does he have now? Show your working.", answer: "4 + 3 = 7 pencils" } },
      { en: { q: "Write the numbers that come between 15 and 19.", answer: "16, 17, 18" } },
      { en: { q: "Sara has 8 sweets and eats 2. How many are left?", answer: "8 − 2 = 6 sweets" } },
      { en: { q: "Add: 25 + 14", answer: "39" } },
      { en: { q: "Write the number 46 in tens and ones.", answer: "4 tens and 6 ones" } },
    ],
    erq: [
      { en: { q: "There are 3 baskets. Each basket has 4 apples. Draw and find the total number of apples.", answer: "3 × 4 = 12 apples (drawing + correct counting)" } },
      { en: { q: "Make your own story sum using the numbers 9 and 5, then solve it.", answer: "Any correct story with 9 + 5 = 14 or 9 − 5 = 4." } },
    ],
  },
  {
    subject: "Mathematics",
    band: "M",
    mcq: [
      { en: { q: "What is 25 × 4?", a: "75", b: "90", c: "100", d: "125", ans: "C" } },
      { en: { q: "Round 468 to the nearest ten.", a: "460", b: "470", c: "500", d: "400", ans: "B" } },
      { en: { q: "What is half of 90?", a: "30", b: "40", c: "45", d: "50", ans: "C" } },
      { en: { q: "Which fraction is equal to one half?", a: "2/3", b: "3/4", c: "4/8", d: "5/6", ans: "C" } },
      { en: { q: "The place value of 7 in 3,745 is:", a: "7", b: "70", c: "700", d: "7000", ans: "C" } },
      { en: { q: "What is 100 − 37?", a: "63", b: "67", c: "73", d: "57", ans: "A" } },
      { en: { q: "Perimeter of a square with side 6 cm is:", a: "12 cm", b: "24 cm", c: "36 cm", d: "18 cm", ans: "B" } },
      { en: { q: "Which number is divisible by 5?", a: "231", b: "356", c: "470", d: "893", ans: "C" } },
      { en: { q: "What is 3/10 + 4/10?", a: "7/20", b: "7/10", c: "12/10", d: "1/10", ans: "B" } },
      { en: { q: "The product of 1 and any number is:", a: "0", b: "1", c: "the number itself", d: "double the number", ans: "C" } },
      { en: { q: "How many minutes are in 2 hours?", a: "60", b: "90", c: "120", d: "150", ans: "C" } },
      { en: { q: "Area of a rectangle 8 cm × 3 cm is:", a: "11 cm²", b: "22 cm²", c: "24 cm²", d: "16 cm²", ans: "C" } },
    ],
    rrq: [
      { en: { q: "A rope is 48 metres long. It is cut into 4 equal pieces. How long is each piece?", answer: "48 ÷ 4 = 12 metres" } },
      { en: { q: "Sara walks 3 km daily. How many km does she walk in a week?", answer: "3 × 7 = 21 km" } },
      { en: { q: "Write 3/4 as an equivalent fraction with denominator 12.", answer: "9/12" } },
      { en: { q: "A shopkeeper sells 15 kg of rice each day. How much rice does he sell in March?", answer: "15 × 31 = 465 kg" } },
      { en: { q: "Find the missing number: 8 × ___ = 56", answer: "7" } },
    ],
    erq: [
      { en: { q: "A farmer has 24 goats. He keeps half of them in one pen and divides the rest equally into two pens. How many goats are in each pen? Show all steps.", answer: "Half = 12 in first pen; remaining 12 ÷ 2 = 6 in each of the other pens." } },
      { en: { q: "Make the largest and smallest 4-digit numbers using 7, 3, 0, 9 once each. Find their difference.", answer: "Largest 9730, smallest 3079 (0379 not allowed as leading zero), difference 9730 − 3079 = 6651." } },
    ],
  },
  {
    subject: "Mathematics",
    band: "U",
    mcq: [
      { en: { q: "What is 15% of 400?", a: "45", b: "60", c: "75", d: "80", ans: "B" } },
      { en: { q: "The LCM of 12 and 18 is:", a: "36", b: "54", c: "72", d: "24", ans: "A" } },
      { en: { q: "Simplify: (−8) + (+3) =", a: "−11", b: "−5", c: "+5", d: "+11", ans: "B" } },
      { en: { q: "The value of 2³ × 3² is:", a: "36", b: "72", c: "24", d: "64", ans: "B" } },
      { en: { q: "If x + 7 = 15, then x equals:", a: "7", b: "8", c: "22", d: "9", ans: "B" } },
      { en: { q: "Area of a circle is given by:", a: "2πr", b: "πr²", c: "πd", d: "r²", ans: "B" } },
      { en: { q: "Convert 3/8 to a decimal:", a: "0.375", b: "0.38", c: "0.83", d: "3.8", ans: "A" } },
      { en: { q: "The mean of 4, 8, 12, 16 is:", a: "8", b: "10", c: "12", d: "14", ans: "B" } },
      { en: { q: "A right angle measures:", a: "60°", b: "90°", c: "120°", d: "180°", ans: "B" } },
      { en: { q: "If 5 pens cost Rs 75, what do 8 pens cost?", a: "Rs 100", b: "Rs 110", c: "Rs 120", d: "Rs 135", ans: "C" } },
      { en: { q: "The HCF of 24 and 36 is:", a: "6", b: "8", c: "12", d: "18", ans: "C" } },
      { en: { q: "Which number is a perfect square?", a: "50", b: "64", c: "70", d: "99", ans: "B" } },
    ],
    rrq: [
      { en: { q: "Solve: 3x − 5 = 16", answer: "3x = 21, so x = 7" } },
      { en: { q: "Find the simple interest on Rs 5000 at 4% per year for 3 years.", answer: "I = PRT/100 = 5000×4×3/100 = Rs 600" } },
      { en: { q: "A car travels 180 km in 3 hours. Find its average speed.", answer: "Speed = 180 ÷ 3 = 60 km/h" } },
      { en: { q: "The angles of a triangle are 45° and 65°. Find the third angle.", answer: "180 − (45 + 65) = 70°" } },
      { en: { q: "Convert 2.5 km into metres.", answer: "2.5 × 1000 = 2500 m" } },
    ],
    erq: [
      { en: { q: "A shopkeeper buys a fan for Rs 2400 and sells it for Rs 2700. Find his profit percentage, showing every step.", answer: "Profit = 300; Profit % = (300/2400) × 100 = 12.5%" } },
      { en: { q: "The length of a rectangular garden is 20 m and its width is 15 m. Find its perimeter and area. Also find the cost of fencing at Rs 50 per metre.", answer: "Perimeter = 2(20+15) = 70 m; Area = 300 m²; fencing cost = 70 × 50 = Rs 3500." } },
    ],
  },

  // ───────────────────────── General Knowledge ─────────────────────────
  {
    subject: "General Knowledge",
    band: "L",
    mcq: [
      {
        en: { q: "What is the capital of Pakistan?", a: "Karachi", b: "Lahore", c: "Islamabad", d: "Peshawar", ans: "C" },
        ur: { q: "پاکستان کا دارالحکومت کون سا ہے؟", a: "کراچی", b: "لاہور", c: "اسلام آباد", d: "پشاور" },
      },
      {
        en: { q: "Which is the national flower of Pakistan?", a: "Rose", b: "Jasmine", c: "Sunflower", d: "Tulip", ans: "B" },
        ur: { q: "پاکستان کا قومی پھول کون سا ہے؟", a: "گلاب", b: "چنبیلی", c: "سورج مکھی", d: "ٹیولپ" },
      },
      {
        en: { q: "How many provinces does Pakistan have?", a: "3", b: "4", c: "5", d: "6", ans: "B" },
        ur: { q: "پاکستان میں کتنے صوبے ہیں؟", a: "تین", b: "چار", c: "پانچ", d: "چھ" },
      },
      {
        en: { q: "Which animal is called the \"Ship of the Desert\"?", a: "Horse", b: "Camel", c: "Goat", d: "Donkey", ans: "B" },
        ur: { q: "کون سے جانور کو ”ریگستان کا جہاز“ کہتے ہیں؟", a: "گھوڑا", b: "اونٹ", c: "بکری", d: "گدھا" },
      },
      {
        en: { q: "The sun rises from the:", a: "West", b: "North", c: "East", d: "South", ans: "C" },
        ur: { q: "سورج کس طرف سے طلوع ہوتا ہے؟", a: "مغرب", b: "شمال", c: "مشرق", d: "جنوب" },
      },
      {
        en: { q: "Which fruit is called the \"King of Fruits\"?", a: "Banana", b: "Mango", c: "Apple", d: "Orange", ans: "B" },
        ur: { q: "کون سا پھل ”پھلوں کا بادشاہ“ کہلاتا ہے؟", a: "کیلا", b: "آم", c: "سیب", d: "مالٹا" },
      },
      {
        en: { q: "We should brush our teeth:", a: "once a week", b: "twice a day", c: "never", d: "once a month", ans: "B" },
        ur: { q: "دانت صاف کرنے چاہئیں:", a: "ہفتے میں ایک بار", b: "دن میں دو بار", c: "کبھی نہیں", d: "مہینے میں ایک بار" },
      },
      {
        en: { q: "The national flag of Pakistan is mostly which colour?", a: "Red", b: "Blue", c: "Green", d: "Yellow", ans: "C" },
        ur: { q: "پاکستان کا پرچم زیادہ تر کس رنگ کا ہے؟", a: "سرخ", b: "نیلا", c: "سبز", d: "پیلا" },
      },
      {
        en: { q: "Which bird cannot fly?", a: "Sparrow", b: "Ostrich", c: "Crow", d: "Parrot", ans: "B" },
        ur: { q: "کون سا پرندہ اڑ نہیں سکتا؟", a: "چڑیا", b: "شترمرغ", c: "کوا", d: "طوطا" },
      },
      {
        en: { q: "Water freezes to ice at:", a: "0°C", b: "10°C", c: "50°C", d: "100°C", ans: "A" },
        ur: { q: "پانی کس درجے پر جم جاتا ہے؟", a: "صفر ڈگری", b: "دس ڈگری", c: "پچاس ڈگری", d: "سو ڈگری" },
      },
      {
        en: { q: "How many colours are in a rainbow?", a: "5", b: "6", c: "7", d: "8", ans: "C" },
        ur: { q: "قوسِ قزح میں کتنے رنگ ہوتے ہیں؟", a: "پانچ", b: "چھ", c: "سات", d: "آٹھ" },
      },
      {
        en: { q: "Who delivers letters to our homes?", a: "Teacher", b: "Postman", c: "Doctor", d: "Farmer", ans: "B" },
        ur: { q: "ہمارے گھر خط کون پہنچاتا ہے؟", a: "استاد", b: "ڈاکیہ", c: "ڈاکٹر", d: "کسان" },
      },
    ],
    rrq: [
      {
        en: { q: "Write the names of any two provinces of Pakistan.", answer: "Punjab, Sindh, Khyber Pakhtunkhwa, Balochistan (any two)" },
        ur: { q: "پاکستان کے کسی دو صوبوں کے نام لکھیں۔", answer: "پنجاب، سندھ، خیبر پختونخوا، بلوچستان (کوئی دو)" },
      },
      {
        en: { q: "Name two things we get from trees.", answer: "Fruits, wood, shade, oxygen (any two)" },
        ur: { q: "درختوں سے ہمیں کون سی دو چیزیں ملتی ہیں؟", answer: "پھل، لکڑی، سایہ، آکسیجن (کوئی دو)" },
      },
      {
        en: { q: "What should we do before eating?", answer: "Wash our hands with soap." },
        ur: { q: "کھانے سے پہلے ہمیں کیا کرنا چاہیے؟", answer: "صابن سے ہاتھ دھونا چاہئیں۔" },
      },
      {
        en: { q: "Name two helpers in our community.", answer: "Doctor, teacher, farmer, police (any two)" },
        ur: { q: "ہماری معاشرے کے دو مددگاروں کے نام لکھیں۔", answer: "ڈاکٹر، استاد، کسان، پولیس (کوئی دو)" },
      },
      {
        en: { q: "When is Independence Day of Pakistan celebrated?", answer: "14 August" },
        ur: { q: "پاکستان کا یومِ آزادی کب منایا جاتا ہے؟", answer: "۱۴ اگست" },
      },
    ],
    erq: [
      {
        en: { q: "Draw the flag of Pakistan and label its colours.", answer: "Correct crescent and star with green/white bands (drawing + labels)." },
        ur: { q: "پاکستان کا پرچم بنائیں اور رنگ لکھیں۔", answer: "درست ہلال، ستارہ اور سبز/سفید پٹی۔" },
      },
      {
        en: { q: "Write four sentences about why we should keep our village clean.", answer: "Any four sensible sentences on cleanliness." },
        ur: { q: "صفائی کی اہمیت پر چار جملے لکھیں۔", answer: "صفائی سے متعلق کوئی بھی چار درست جملے۔" },
      },
    ],
  },
  {
    subject: "General Knowledge",
    band: "M",
    mcq: [
      {
        en: { q: "The tallest mountain in Pakistan is:", a: "K2", b: "Nanga Parbat", c: "Rakaposhi", d: "Tirich Mir", ans: "A" },
        ur: { q: "پاکستان کی بلند ترین چوٹی ہے:", a: "کے ٹو", b: "نانگا پربت", c: "راکاپوشی", d: "ترچ میر" },
      },
      {
        en: { q: "Who is the founder of Pakistan?", a: "Allama Iqbal", b: "Quaid-e-Azam", c: "Liaquat Ali Khan", d: "Sir Syed", ans: "B" },
        ur: { q: "پاکستان کے بانی کون ہیں؟", a: "علامہ اقبال", b: "قائداعظم", c: "لیاقت علی خان", d: "سر سید" },
      },
      {
        en: { q: "The Indus River flows into the:", a: "Bay of Bengal", b: "Arabian Sea", c: "Red Sea", d: "Persian Gulf", ans: "B" },
        ur: { q: "دریائے سندھ کہاں گرتا ہے؟", a: "بنگال کی خلیج", b: "عرب سمندر", c: "بحیرہ احمر", d: "خلیج فارس" },
      },
      {
        en: { q: "The currency of Pakistan is:", a: "Dollar", b: "Riyal", c: "Rupee", d: "Taka", ans: "C" },
        ur: { q: "پاکستان کی کرنسی ہے:", a: "ڈالر", b: "ریال", c: "روپیہ", d: "ٹکا" },
      },
      {
        en: { q: "Which is the largest desert of Pakistan?", a: "Thar", b: "Cholistan", c: "Kharan", d: "Thal", ans: "A" },
        ur: { q: "پاکستان کا سب سے بڑا صحرا ہے:", a: "تھر", b: "چولستان", c: "خران", d: "تھل" },
      },
      {
        en: { q: "Pakistan came into being on:", a: "14 August 1947", b: "23 March 1940", c: "14 August 1857", d: "23 March 1947", ans: "A" },
        ur: { q: "پاکستان کب وجود میں آیا؟", a: "۱۴ اگست ۱۹۴۷", b: "۲۳ مارچ ۱۹۴۰", c: "۱۴ اگست ۱۸۵۷", d: "۲۳ مارچ ۱۹۴۷" },
      },
      {
        en: { q: "The national animal of Pakistan is:", a: "Lion", b: "Markhor", c: "Horse", d: "Deer", ans: "B" },
        ur: { q: "پاکستان کا قومی جانور ہے:", a: "شیر", b: "مارخور", c: "گھوڑا", d: "ہرن" },
      },
      {
        en: { q: "Which pass connects Pakistan with Afghanistan?", a: "Khunjerab", b: "Khyber", c: "Bolan", d: "Gomal", ans: "B" },
        ur: { q: "کون سا درہ پاکستان کو افغانستان سے ملاتا ہے؟", a: "خنجراب", b: "خیبر", c: "بولان", d: "گومل" },
      },
      {
        en: { q: "The largest city of Pakistan by population is:", a: "Islamabad", b: "Lahore", c: "Karachi", d: "Faisalabad", ans: "C" },
        ur: { q: "پاکستان کا سب سے بڑا شہر (آبادی) ہے:", a: "اسلام آباد", b: "لاہور", c: "کراچی", d: "فیصل آباد" },
      },
      {
        en: { q: "Tarbela Dam is built on the river:", a: "Jhelum", b: "Chenab", c: "Indus", d: "Ravi", ans: "C" },
        ur: { q: "تربیلا ڈیم کس دریا پر ہے؟", a: "جہلم", b: "چناب", c: "سندھ", d: "راوی" },
      },
      {
        en: { q: "Earth revolves around the:", a: "Moon", b: "Sun", c: "Mars", d: "Itself only", ans: "B" },
        ur: { q: "زمین کس کے گرد گھومتی ہے؟", a: "چاند", b: "سورج", c: "مریخ", d: "صرف اپنے گرد" },
      },
      {
        en: { q: "Who wrote the national anthem of Pakistan?", a: "Hafeez Jalandhri", b: "Faiz Ahmed Faiz", c: "Allama Iqbal", d: "Ahmad Nadeem Qasmi", ans: "A" },
        ur: { q: "قومی ترانہ کس نے لکھا؟", a: "حفیظ جالندھری", b: "فیض احمد فیض", c: "علامہ اقبال", d: "احمد ندیم قاسمی" },
      },
    ],
    rrq: [
      {
        en: { q: "Write two duties of a good citizen.", answer: "Follow the law, keep the surroundings clean, respect others, pay taxes (any two)" },
        ur: { q: "ایک اچھے شہری کے دو فرائض لکھیں۔", answer: "قانون کی پاسداری، صفائی، دوسروں کا احترام (کوئی دو)" },
      },
      {
        en: { q: "Name two rivers of Pakistan.", answer: "Indus, Jhelum, Chenab, Ravi, Sutlej (any two)" },
        ur: { q: "پاکستان کے دو دریاؤں کے نام لکھیں۔", answer: "سندھ، جہلم، چناب، راوی، ستلج (کوئی دو)" },
      },
      {
        en: { q: "Why is the Quaid-e-Azam called the founder of Pakistan?", answer: "He led the Pakistan Movement and founded the state on 14 August 1947." },
        ur: { q: "قائداعظم کو بانیِ پاکستان کیوں کہتے ہیں؟", answer: "انہوں نے تحریکِ پاکستان کی قیادت کر کے ۱۴ اگست ۱۹۴۷ کو پاکستان قائم کیا۔" },
      },
      {
        en: { q: "Write two ways to save water.", answer: "Close taps properly, reuse water, fix leaks, shorter showers (any two)" },
        ur: { q: "پانی بچانے کے دو طریقے لکھیں۔", answer: "ٹوٹی کوائیں بند کرنا، پانی دوبارہ استعمال کرنا (کوئی دو)" },
      },
      {
        en: { q: "What is the importance of 23rd March in our history?", answer: "The Lahore Resolution was passed in 1940." },
        ur: { q: "۲۳ مارچ کی تاریخی اہمیت کیا ہے؟", answer: "۱۹۴۰ء میں قراردادِ لاہور منظور ہوئی۔" },
      },
    ],
    erq: [
      {
        en: { q: "Write five sentences about the importance of cleanliness in our community.", answer: "Any five sensible sentences on hygiene and community cleanliness." },
        ur: { q: "معاشرے میں صفائی کی اہمیت پر پانچ جملے لکھیں۔", answer: "صفائی سے متعلق کوئی پانچ درست جملے۔" },
      },
      {
        en: { q: "Describe in a short paragraph how we can help our school.", answer: "Marks for relevant ideas (obey rules, keep it clean, study hard, respect teachers)." },
        ur: { q: "ہم اپنے مدرسے کی مدد کیسے کر سکتے ہیں؟ مختصر پیراگراف لکھیں۔", answer: "متعلقہ نکات: اصولوں کی پابندی، صفائی، محنت سے پڑھائی۔" },
      },
    ],
  },
  {
    subject: "General Knowledge",
    band: "U",
    mcq: [
      {
        en: { q: "Khyber Pakhtunkhwa's provincial capital is:", a: "Peshawar", b: "Mardan", c: "Abbottabad", d: "Swat", ans: "A" },
        ur: { q: "خیبر پختونخوا کا صوبائی دارالحکومت ہے:", a: "پشاور", b: "مردان", c: "ایبٹ آباد", d: "سوات" },
      },
      {
        en: { q: "The Siachen Glacier is located in:", a: "Sindh", b: "Gilgit-Baltistan", c: "Balochistan", d: "Punjab", ans: "B" },
        ur: { q: "سیاچن گلیشیئر کہاں واقع ہے؟", a: "سندھ", b: "گلگت بلتستان", c: "بلوچستان", d: "پنجاب" },
      },
      {
        en: { q: "Pakistan's first Nobel laureate was:", a: "Dr. Abdus Salam", b: "Dr. Atta-ur-Rahman", c: "Malala Yousafzai", d: "Dr. Samar Mubarakmand", ans: "A" },
        ur: { q: "پاکستان کے پہلے نوبل انعام یافتہ کون تھے؟", a: "ڈاکٹر عبدالسلام", b: "ڈاکٹر عطاالرحمان", c: "ملالہ یوسف زئی", d: "ڈاکٹر سمر مبارک منڈ" },
      },
      {
        en: { q: "The Objectives Resolution was passed in:", a: "1947", b: "1949", c: "1956", d: "1973", ans: "B" },
        ur: { q: "قراردادِ مقاصد کب منظور ہوئی؟", a: "۱۹۴۷", b: "۱۹۴۹", c: "۱۹۵۶", d: "۱۹۷۳" },
      },
      {
        en: { q: "The largest earth-filled dam of Pakistan is:", a: "Mangla", b: "Tarbela", c: "Warsak", d: "Diamer-Bhasha", ans: "B" },
        ur: { q: "پاکستان کا سب سے بڑا مٹی سے بنا ڈیم ہے:", a: "منگلا", b: "تربیلا", c: "وارسک", d: "دیمر بھاشہ" },
      },
      {
        en: { q: "The Durand Line separates Pakistan from:", a: "India", b: "China", c: "Afghanistan", d: "Iran", ans: "C" },
        ur: { q: "ڈیورنڈ لائن پاکستان کو کس ملک سے الگ کرتی ہے؟", a: "بھارت", b: "چین", c: "افغانستان", d: "ایران" },
      },
      {
        en: { q: "Gwadar Port is located in:", a: "Sindh", b: "Balochistan", c: "KP", d: "Gilgit-Baltistan", ans: "B" },
        ur: { q: "گوادر بندرگاہ کہاں ہے؟", a: "سندھ", b: "بلوچستان", c: "خیبر پختونخوا", d: "گلگت بلتستان" },
      },
      {
        en: { q: "The literacy rate of a country measures:", a: "wealth", b: "educated people percentage", c: "population", d: "births", ans: "B" },
        ur: { q: "شرحِ خواندگی کیا ظاہر کرتی ہے؟", a: "دولت", b: "تعلیم یافتہ افراد کی فیصد", c: "آبادی", d: "پیدائشیں" },
      },
      {
        en: { q: "Which body of the UN deals with children's rights?", a: "UNICEF", b: "WHO", c: "UNESCO", d: "WTO", ans: "A" },
        ur: { q: "اقوامِ متحدہ کا کون سا ادارہ بچوں کے حقوق سے متعلق ہے؟", a: "یونیسیف", b: "ڈبلیو ایچ او", c: "یونیسکو", d: "ڈبلیو ٹی او" },
      },
      {
        en: { q: "Malala Yousafzai won the Nobel Prize for:", a: "Literature", b: "Peace", c: "Physics", d: "Medicine", ans: "B" },
        ur: { q: "ملالہ یوسف زئی نے نوبل انعام کس شعبے میں ملا؟", a: "ادب", b: "امن", c: "فزکس", d: "طب" },
      },
      {
        en: { q: "CPEC connects Pakistan with:", a: "Iran", b: "China", c: "Turkey", d: "Saudi Arabia", ans: "B" },
        ur: { q: "سی پیک پاکستان کو کس ملک سے ملاتا ہے؟", a: "ایران", b: "چین", c: "ترکی", d: "سعودی عرب" },
      },
      {
        en: { q: "The 1973 Constitution of Pakistan was enforced on:", a: "14 August 1973", b: "23 March 1973", c: "1 July 1973", d: "6 September 1973", ans: "A" },
        ur: { q: "۱۹۷۳ء کا آئین کب نافذ ہوا؟", a: "۱۴ اگست ۱۹۷۳", b: "۲۳ مارچ ۱۹۷۳", c: "۱ جولائی ۱۹۷۳", d: "۶ ستمبر ۱۹۷۳" },
      },
    ],
    rrq: [
      {
        en: { q: "Write two natural resources of Pakistan.", answer: "Natural gas, coal, minerals, water, forests (any two)" },
        ur: { q: "پاکستان کے دو قدرتی وسائل کے نام لکھیں۔", answer: "قدرتی گیس، کوئلہ، معدنیات، پانی (کوئی دو)" },
      },
      {
        en: { q: "Why is education important for a country? Give two reasons.", answer: "Any two: awareness, jobs/skills, progress, good citizens." },
        ur: { q: "تعلیم کیوں ضروری ہے؟ دو وجوہات لکھیں۔", answer: "شعور، روزگار کی مہارتیں، ترقی (کوئی دو)" },
      },
      {
        en: { q: "Name the neighbouring countries of Pakistan.", answer: "India, Afghanistan, Iran, China" },
        ur: { q: "پاکستان کے ہمسایہ ممالک کے نام لکھیں۔", answer: "بھارت، افغانستان، ایران، چین" },
      },
      {
        en: { q: "Write two fundamental rights given by the Constitution of Pakistan.", answer: "Any two: security of person, education, freedom of speech, equality." },
        ur: { q: "آئینِ پاکستان کے دو بنیادی حقوق لکھیں۔", answer: "تحفظِ شخصی، تعلیم، آزادیِ اظہار، مساوات (کوئی دو)" },
      },
      {
        en: { q: "What is the role of the United Nations?", answer: "To maintain world peace and cooperation between countries." },
        ur: { q: "اقوامِ متحدہ کا کام کیا ہے؟", answer: "عالمی امن اور ملکوں کے درمیان تعاون قائم کرنا۔" },
      },
    ],
    erq: [
      {
        en: { q: "Write a paragraph on \"Population growth and its effects on Pakistan\".", answer: "Marks for relevant content: pressure on resources, education, health, jobs." },
        ur: { q: "”آبادی میں اضافہ اور اس کے اثرات“ پر پیراگراف لکھیں۔", answer: "وسائل پر دباؤ، تعلیم و صحت، بے روزگاری پر درست نکات۔" },
      },
      {
        en: { q: "Describe five qualities of a good citizen.", answer: "Any five: honesty, hard work, tolerance, law-abiding, community service." },
        ur: { q: "ایک اچھے شہری کی پانچ خوبیاں لکھیں۔", answer: "سچائی، محنت، بردباری، قانون کی پابندی، معاشرتی خدمت (کوئی پانچ)۔" },
      },
    ],
  },

  // ───────────────────────── Islamiat ─────────────────────────
  {
    subject: "Islamiat",
    band: "L",
    mcq: [
      {
        en: { q: "How many times a day do Muslims pray?", a: "3", b: "4", c: "5", d: "6", ans: "C" },
        ur: { q: "مسلمان دن میں کتنی بار نماز پڑھتے ہیں؟", a: "تین", b: "چار", c: "پانچ", d: "چھ" },
      },
      {
        en: { q: "What is the first pillar of Islam?", a: "Zakat", b: "Kalima Shahada", c: "Hajj", d: "Fasting", ans: "B" },
        ur: { q: "اسلام کا پہلا رکن کون سا ہے؟", a: "زکوٰۃ", b: "کلمہ شہادت", c: "حج", d: "روزہ" },
      },
      {
        en: { q: "Which surah do we recite in every prayer?", a: "Surah Ikhlas", b: "Surah Fatiha", c: "Surah Nas", d: "Surah Akhlas", ans: "B" },
        ur: { q: "ہر نماز میں کون سی سورہ پڑھی جاتی ہے؟", a: "سورہ اخلاص", b: "سورہ فاتحہ", c: "سورہ ناس", d: "سورہ ملک" },
      },
      {
        en: { q: "In which month do Muslims fast?", a: "Rajab", b: "Shaban", c: "Ramadan", d: "Muharram", ans: "C" },
        ur: { q: "مسلمان کس مہینے میں روزے رکھتے ہیں؟", a: "رجب", b: "شعبان", c: "رمضان", d: "محرم" },
      },
      {
        en: { q: "Who is the last Prophet of Allah?", a: "Hazrat Isa", b: "Hazrat Musa", c: "Hazrat Muhammad", d: "Hazrat Ibrahim", ans: "C" },
        ur: { q: "اللہ کے آخری نبی کون ہیں؟", a: "حضرت عیسیٰ", b: "حضرت موسیٰ", c: "حضرت محمد", d: "حضرت ابراہیم" },
      },
      {
        en: { q: "How many pillars of Islam are there?", a: "4", b: "5", c: "6", d: "7", ans: "B" },
        ur: { q: "اسلام کے کتنے ارکان ہیں؟", a: "چار", b: "پانچ", c: "چھ", d: "سات" },
      },
      {
        en: { q: "The holy book of Muslims is:", a: "Quran", b: "Bible", c: "Torah", d: "Zaboor", ans: "A" },
        ur: { q: "مسلمانوں کی مقدس کتاب ہے:", a: "قرآن", b: "انجیل", c: "تورات", d: "زبور" },
      },
      {
        en: { q: "Before prayer we make:", a: "breakfast", b: "wudu (ablution)", c: "lunch", d: "sleep", ans: "B" },
        ur: { q: "نماز سے پہلے کیا کرنا ضروری ہے؟", a: "ناشتہ", b: "وضو", c: "دوپہر کا کھانا", d: "نیند" },
      },
      {
        en: { q: "Eid-ul-Fitr comes after the month of:", a: "Ramadan", b: "Shawwal", c: "Hajj", d: "Muharram", ans: "A" },
        ur: { q: "عید الفطر کس مہینے کے بعد آتی ہے؟", a: "رمضان", b: "شوال", c: "حج", d: "محرم" },
      },
      {
        en: { q: "We should say ________ before eating.", a: "Alhamdulillah", b: "Bismillah", c: "Subhanallah", d: "InshaAllah", ans: "B" },
        ur: { q: "کھانے سے پہلے کیا پڑھتے ہیں؟", a: "الحمدللہ", b: "بسم اللہ", c: "سبحان اللہ", d: "انشاءاللہ" },
      },
      {
        en: { q: "Hazrat Muhammad was born in the city of:", a: "Makkah", b: "Madinah", c: "Taif", d: "Jeddah", ans: "A" },
        ur: { q: "حضرت محمد کی پیدائش کس شہر میں ہوئی؟", a: "مکہ", b: "مدینہ", c: "طائف", d: "جدة" },
      },
      {
        en: { q: "How many Kalimas are there?", a: "4", b: "5", c: "6", d: "7", ans: "C" },
        ur: { q: "کلیمے کتنے ہیں؟", a: "چار", b: "پانچ", c: "چھ", d: "سات" },
      },
    ],
    rrq: [
      {
        en: { q: "Name any two pillars of Islam.", answer: "Shahada, Salat, Zakat, Fasting, Hajj (any two)" },
        ur: { q: "اسلام کے کسی دو ارکان کے نام لکھیں۔", answer: "کلمہ، نماز، زکوٰۃ، روزہ، حج (کوئی دو)" },
      },
      {
        en: { q: "What does \"Alhamdulillah\" mean?", answer: "All praise is for Allah." },
        ur: { q: "”الحمدللہ“ کا مطلب کیا ہے؟", answer: "تمام تعریفیں اللہ کے لیے ہیں۔" },
      },
      {
        en: { q: "Write two good manners we learn from the Holy Prophet (PBUH).", answer: "Any two: truthfulness, kindness, cleanliness, respecting elders." },
        ur: { q: "نبی کریم سے سیکھے گئے دو اچھے اخلاق لکھیں۔", answer: "سچائی، نرمی، صفائی، بڑوں کا احترام (کوئی دو)" },
      },
      {
        en: { q: "What should we do when someone gives us something?", answer: "Say thank you (JazakAllah)." },
        ur: { q: "جب کوئی ہمیں کوئی چیز دے تو ہم کیا کہیں؟", answer: "شکریہ ادا کریں (جزاک اللہ)۔" },
      },
      {
        en: { q: "Name the holy book and the prophet who received it.", answer: "The Quran, revealed to Hazrat Muhammad (PBUH)." },
        ur: { q: "مقدس کتاب اور اس کے نبی کا نام لکھیں۔", answer: "قرآن پاک، نبی کریم پر نازل ہوا۔" },
      },
    ],
    erq: [
      {
        en: { q: "Write four sentences about why we pray.", answer: "Any four: to thank Allah, for guidance, peace, obedience." },
        ur: { q: "نماز کیوں ضروری ہے؟ چار جملے لکھیں۔", answer: "اللہ کا شکر، ہدایت، سکون، حکم کی تعمیل (کوئی چار)۔" },
      },
      {
        en: { q: "Write a short note on truthfulness.", answer: "Marks for content: meaning, example, reward." },
        ur: { q: "سچائی پر مختصر نوٹ لکھیں۔", answer: "معنی، مثال اور اس کا اجر بیان کریں۔" },
      },
    ],
  },
  {
    subject: "Islamiat",
    band: "M",
    mcq: [
      {
        en: { q: "How many surahs are in the Holy Quran?", a: "100", b: "110", c: "114", d: "120", ans: "C" },
        ur: { q: "قرآن پاک میں کتنی سورتیں ہیں؟", a: "۱۰۰", b: "۱۱۰", c: "۱۱۴", d: "۱۲۰" },
      },
      {
        en: { q: "Zakat is ______ of a Muslim's savings.", a: "1.5%", b: "2.5%", c: "5%", d: "10%", ans: "B" },
        ur: { q: "زکوٰۃ بچت کا کتنا حصہ ہے؟", a: "ڈیڑھ فیصد", b: "ڈھائی فیصد", c: "پانچ فیصد", d: "دس فیصد" },
      },
      {
        en: { q: "The first revelation came upon the Holy Prophet in:", a: "Cave Hira", b: "Cave Thawr", c: "Madinah", d: "Taif", ans: "A" },
        ur: { q: "پہلی وحی کس غار میں نازل ہوئی؟", a: "غارِ حرا", b: "غارِ ثور", c: "مدینہ", d: "طائف" },
      },
      {
        en: { q: "Hajj is performed in the month of:", a: "Ramadan", b: "Zil-Hajj", c: "Muharram", d: "Rajab", ans: "B" },
        ur: { q: "حج کس مہینے میں ادا کیا جاتا ہے؟", a: "رمضان", b: "ذوالحجہ", c: "محرم", d: "رجب" },
      },
      {
        en: { q: "The first Caliph of Islam was:", a: "Hazrat Umar", b: "Hazrat Abu Bakr", c: "Hazrat Usman", d: "Hazrat Ali", ans: "B" },
        ur: { q: "پہلے خلیفہِ اسلام کون تھے؟", a: "حضرت عمر", b: "حضرت ابوبکر", c: "حضرت عثمان", d: "حضرت علی" },
      },
      {
        en: { q: "Fasting teaches us:", a: "laziness", b: "patience and self-control", c: "anger", d: "wasting food", ans: "B" },
        ur: { q: "روزہ ہمیں کیا سکھاتا ہے؟", a: "سستی", b: "صبر اور خود پر قابو", c: "غصہ", d: "کھانے کا ضیاع" },
      },
      {
        en: { q: "The Battle of Badr was fought in:", a: "1 Hijri", b: "2 Hijri", c: "5 Hijri", d: "8 Hijri", ans: "B" },
        ur: { q: "غزوہ بدر کب ہوا؟", a: "پہلی ہجری", b: "دوسری ہجری", c: "پانچویں ہجری", d: "آٹھویں ہجری" },
      },
      {
        en: { q: "\"Surah Al-Fatiha\" is also called:", a: "Ummul Kitab", b: "Aayatul Kursi", c: "Sura Yaseen", d: "Asmaul Husna", ans: "A" },
        ur: { q: "سورہ فاتحہ کو کیا بھی کہتے ہیں؟", a: "ام الکتاب", b: "آیت الکرسی", c: "سورہ یٰسین", d: "اسماء الحسنیٰ" },
      },
      {
        en: { q: "The migration of the Holy Prophet from Makkah to Madinah is called:", a: "Fath", b: "Hijrat", c: "Isra", d: "Miraj", ans: "B" },
        ur: { q: "مکہ سے مدینہ کی ہجرت کو کہتے ہیں:", a: "فتح", b: "ہجرت", c: "اسرا", d: "معراج" },
      },
      {
        en: { q: "How many times is the word \"Zakat\" mentioned with Salat in the Quran?", a: "Many times", b: "Once", c: "Never", d: "Only in Hadith", ans: "A" },
        ur: { q: "قرآن میں نماز کے ساتھ زکوٰۃ کا کتنا ذکر آیا ہے؟", a: "کئی بار", b: "ایک بار", c: "کبھی نہیں", d: "صرف حدیث میں" },
      },
      {
        en: { q: "Sadaqah means:", a: "charity", b: "prayer", c: "fasting", d: "pilgrimage", ans: "A" },
        ur: { q: "صدقہ کا مطلب ہے:", a: "خیرات", b: "نماز", c: "روزہ", d: "حج" },
      },
      {
        en: { q: "The Holy Prophet (PBUH) is called \"Rehmat-ul-Alameen\" which means:", a: "mercy for all worlds", b: "king of Arabia", c: "chief of Makkah", d: "son of Abdullah", ans: "A" },
        ur: { q: "”رحمة للعالمین“ کا مطلب ہے:", a: "جہانوں کے لیے رحمت", b: "عرب کا بادشاہ", c: "مکہ کا سردار", d: "عبداللہ کے فرزند" },
      },
    ],
    rrq: [
      {
        en: { q: "Write two benefits of Zakat.", answer: "Any two: helps the poor, purifies wealth, reduces poverty, equality." },
        ur: { q: "زکوٰۃ کے دو فائدے لکھیں۔", answer: "غریبوں کی مدد، مال کی پاکی، غربت میں کمی (کوئی دو)۔" },
      },
      {
        en: { q: "What do we learn from the Hijrat?", answer: "Sacrifice, patience and striving for a good cause." },
        ur: { q: "ہجرت سے ہمیں کیا سبق ملتا ہے؟", answer: "قربانی، صبر اور نیک مقصد کے لیے کوشش۔" },
      },
      {
        en: { q: "Write two rights of parents.", answer: "Any two: obey them, speak kindly, look after them in old age, pray for them." },
        ur: { q: "والدین کے دو حقوق لکھیں۔", answer: "اطاعت، نرمی سے بات کرنا، بڑھاپے میں خدمت، دعا (کوئی دو)۔" },
      },
      {
        en: { q: "What is Wahi (revelation)?", answer: "Allah's message sent to His Prophets." },
        ur: { q: "وحی کیا ہے؟", answer: "اللہ کا پیغام جو انبیاء پر بھیجا جاتا ہے۔" },
      },
      {
        en: { q: "Name two things we must avoid in Ramadan while fasting.", answer: "Any two: eating, drinking, bad words, anger from dawn to sunset." },
        ur: { q: "روزے کی حالت میں کون سی دو چیزیں حرام ہیں؟", answer: "کھانا، پینا، گالی گلوچ (کوئی دو)۔" },
      },
    ],
    erq: [
      {
        en: { q: "Write a short note on the importance of Salat (prayer) in Islam.", answer: "Marks for content: pillar of faith, discipline, cleanliness, connection with Allah." },
        ur: { q: "نماز کی اہمیت پر مختصر نوٹ لکھیں۔", answer: "دین کا رکن، نظم و ضبط، طہارت، اللہ سے تعلق۔" },
      },
      {
        en: { q: "Describe any two events from the life of the Holy Prophet (PBUH) that teach us patience.", answer: "Marks for correct events + lesson." },
        ur: { q: "نبی کریم کی زندگی کے دو واقعات لکھیں جن سے صبر کا سبق ملتا ہے۔", answer: "درست واقعات اور سبق بیان کریں۔" },
      },
    ],
  },

  // ───────────────────────── Science ─────────────────────────
  {
    subject: "Science",
    band: "M",
    mcq: [
      { en: { q: "Which part of the plant absorbs water from the soil?", a: "Leaf", b: "Stem", c: "Root", d: "Flower", ans: "C" } },
      { en: { q: "The process by which plants make food is:", a: "Photosynthesis", b: "Respiration", c: "Digestion", d: "Evaporation", ans: "A" } },
      { en: { q: "Water boils at:", a: "0°C", b: "50°C", c: "100°C", d: "212°F only", ans: "C" } },
      { en: { q: "Which of these is a source of energy for our body?", a: "Food", b: "Sleep", c: "Air only", d: "Books", ans: "A" } },
      { en: { q: "The three states of matter are:", a: "solid, liquid, gas", b: "hot, cold, warm", c: "water, ice, steam", d: "metal, wood, plastic", ans: "A" } },
      { en: { q: "Which organ pumps blood in our body?", a: "Lungs", b: "Heart", c: "Brain", d: "Liver", ans: "B" } },
      { en: { q: "Animals that eat only plants are called:", a: "Carnivores", b: "Herbivores", c: "Omnivores", d: "Predators", ans: "B" } },
      { en: { q: "The sun is a:", a: "planet", b: "star", c: "comet", d: "moon", ans: "B" } },
      { en: { q: "Which gas do we breathe in to stay alive?", a: "Carbon dioxide", b: "Nitrogen", c: "Oxygen", d: "Helium", ans: "C" } },
      { en: { q: "A magnet attracts:", a: "plastic", b: "wood", c: "iron", d: "paper", ans: "C" } },
      { en: { q: "Which is a renewable source of energy?", a: "Coal", b: "Petrol", c: "Sunlight", d: "Natural gas", ans: "C" } },
      { en: { q: "The change of water into ice is called:", a: "melting", b: "freezing", c: "evaporation", d: "condensation", ans: "B" } },
    ],
    rrq: [
      { en: { q: "Write two differences between living and non-living things.", answer: "Living things grow, breathe, reproduce; non-living do not." } },
      { en: { q: "What happens to water when it is heated? Explain with a name of the process.", answer: "It evaporates — changes into water vapour." } },
      { en: { q: "Name two organs of the human digestive system.", answer: "Stomach, small intestine, mouth, liver (any two)" } },
      { en: { q: "Why should we drink clean water?", answer: "Dirty water has germs that cause diseases." } },
      { en: { q: "Draw and label a simple food chain.", answer: "e.g. grass → goat → human (arrow direction + labels)" } },
    ],
    erq: [
      { en: { q: "Explain the water cycle with a labelled diagram.", answer: "Marks for evaporation, condensation, precipitation and labels." } },
      { en: { q: "Write five ways to keep our environment clean.", answer: "Any five: use bins, plant trees, recycle, avoid plastic, keep water clean." } },
    ],
  },
  {
    subject: "Science",
    band: "U",
    mcq: [
      { en: { q: "The basic unit of life is:", a: "cell", b: "tissue", c: "organ", d: "blood", ans: "A" } },
      { en: { q: "The chemical formula of water is:", a: "CO₂", b: "H₂O", c: "O₂", d: "NaCl", ans: "B" } },
      { en: { q: "Which planet is called the Red Planet?", a: "Venus", b: "Jupiter", c: "Mars", d: "Mercury", ans: "C" } },
      { en: { q: "Force is measured in:", a: "joules", b: "newtons", c: "watts", d: "pascals", ans: "B" } },
      { en: { q: "The powerhouse of the cell is:", a: "nucleus", b: "ribosome", c: "mitochondria", d: "vacuole", ans: "C" } },
      { en: { q: "Sound cannot travel through:", a: "air", b: "water", c: "steel", d: "vacuum", ans: "D" } },
      { en: { q: "Which of these is a conductor of electricity?", a: "Rubber", b: "Copper", c: "Glass", d: "Wood", ans: "B" } },
      { en: { q: "The human body has how many bones (adult)?", a: "206", b: "300", c: "180", d: "256", ans: "A" } },
      { en: { q: "Acceleration due to gravity on Earth is about:", a: "8.9 m/s²", b: "9.8 m/s²", c: "10.8 m/s²", d: "6.1 m/s²", ans: "B" } },
      { en: { q: "Photosynthesis mainly takes place in the:", a: "roots", b: "stem", c: "leaves", d: "flowers", ans: "C" } },
      { en: { q: "Which blood cells fight infection?", a: "Red blood cells", b: "White blood cells", c: "Platelets", d: "Plasma", ans: "B" } },
      { en: { q: "An electric circuit must be:", a: "open", b: "closed", c: "broken", d: "empty", ans: "B" } },
    ],
    rrq: [
      { en: { q: "Define photosynthesis and write its word equation.", answer: "Carbon dioxide + water → (sunlight/chlorophyll) glucose + oxygen" } },
      { en: { q: "State Newton's first law of motion.", answer: "A body at rest stays at rest and a body in motion stays in motion unless acted upon by a force." } },
      { en: { q: "Differentiate between renewable and non-renewable energy with one example each.", answer: "Renewable: solar/wind; Non-renewable: coal/petrol." } },
      { en: { q: "Why do we see lightning before hearing thunder?", answer: "Light travels much faster than sound." } },
      { en: { q: "Write two functions of blood in our body.", answer: "Any two: transports oxygen, removes waste, fights disease, carries nutrients." } },
    ],
    erq: [
      { en: { q: "Draw and label a plant cell. Write the function of any two parts.", answer: "Marks for correct labelled diagram (cell wall, nucleus, chloroplast…) + functions." } },
      { en: { q: "Explain an electric circuit with a diagram. What happens if the circuit is open?", answer: "Marks for diagram, components and the open-circuit explanation." } },
    ],
  },

  // ───────────────────────── Computer Education ─────────────────────────
  {
    subject: "Computer Education",
    band: "U",
    mcq: [
      { en: { q: "CPU stands for:", a: "Central Processing Unit", b: "Computer Personal Unit", c: "Central Program Unit", d: "Control Processing Unit", ans: "A" } },
      { en: { q: "1 Kilobyte (KB) equals:", a: "1000 bits", b: "1024 bytes", c: "1024 bits", d: "100 bytes", ans: "B" } },
      { en: { q: "Which is an input device?", a: "Monitor", b: "Printer", c: "Keyboard", d: "Speaker", ans: "C" } },
      { en: { q: "The brain of the computer is the:", a: "RAM", b: "CPU", c: "Hard disk", d: "Monitor", ans: "B" } },
      { en: { q: "Which of these is an operating system?", a: "MS Word", b: "Windows 10", c: "Google Chrome", d: "Excel", ans: "B" } },
      { en: { q: "RAM is a:", a: "permanent memory", b: "temporary memory", c: "storage disk", d: "printer part", ans: "B" } },
      { en: { q: "The full form of WWW is:", a: "World Wide Web", b: "Web World Wide", c: "Wide World Web", d: "World Web Wide", ans: "A" } },
      { en: { q: "Which key deletes text to the LEFT of the cursor?", a: "Delete", b: "Backspace", c: "Insert", d: "Escape", ans: "B" } },
      { en: { q: "A scanner is a/an:", a: "output device", b: "input device", c: "processing device", d: "storage device", ans: "B" } },
      { en: { q: "Which software is used for calculations?", a: "MS Paint", b: "MS Excel", c: "Notepad", d: "Media Player", ans: "B" } },
      { en: { q: "The smallest unit of data in a computer is:", a: "byte", b: "bit", c: "kilobyte", d: "word", ans: "B" } },
      { en: { q: "A mouse is used to:", a: "type text", b: "point and click", c: "print pages", d: "store files", ans: "B" } },
    ],
    rrq: [
      { en: { q: "Write two differences between hardware and software with examples.", answer: "Hardware: physical parts (keyboard); Software: programs (Windows)." } },
      { en: { q: "What is an algorithm? Give an everyday example.", answer: "Step-by-step instructions, e.g. making tea or brushing teeth steps." } },
      { en: { q: "List two advantages of using a computer.", answer: "Speed, accuracy, storage, communication (any two)" } },
      { en: { q: "Name two storage devices.", answer: "Hard disk, USB flash drive, DVD, SD card (any two)" } },
      { en: { q: "What is the difference between Save and Save As?", answer: "Save keeps the same file; Save As makes a new copy/name/location." } },
    ],
    erq: [
      { en: { q: "Draw a labelled block diagram of a computer system and explain each unit briefly.", answer: "Marks for input, CPU (control, ALU, memory), output units + explanation." } },
      { en: { q: "Explain the steps to create a document in MS Word, save it and print it.", answer: "Marks for correct ordered steps." } },
    ],
  },
];
