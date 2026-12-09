/**
 * SBA Portal — Community Project
 * OPTIONAL demo data (`npm run db:seed-demo`) — NOT run by default.
 * The platform starts empty: create your admin + first school at /setup.
 * This script only adds SAMPLE item-bank questions (so paper generation
 * can be tried immediately) and a few sample students to the first school.
 * Delete or ignore it for production use.
 */
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

function mathItems(grade: number) {
  const n = grade * 3;
  const mcqs = [
    { q: `What is ${n} + ${n}?`, a: `${n + n}`, b: `${n + n + 1}`, c: `${n + n - 1}`, d: `${n * 2 + 2}`, correct: "A" },
    { q: `What is ${n} × 2?`, a: `${n * 2}`, b: `${n * 2 + 1}`, c: `${n + 2}`, d: `${n * 3}`, correct: "A" },
    { q: `What is ${n * 2} − ${n}?`, a: `${n}`, b: `${n + 1}`, c: `${n - 1}`, d: `${n * 2}`, correct: "A" },
    { q: `Which number is even?`, a: `${n * 2}`, b: `${n * 2 + 1}`, c: `${n * 2 + 3}`, d: `${n * 2 + 5}`, correct: "A" },
    { q: `What is half of ${n * 4}?`, a: `${n * 2}`, b: `${n}`, c: `${n * 3}`, d: `${n * 4}`, correct: "A" },
    { q: `Round ${n * 10 + 4} to the nearest ten.`, a: `${n * 10}`, b: `${n * 10 + 10}`, c: `${n * 10 + 5}`, d: `${n * 10 - 10}`, correct: "A" },
    { q: `What is ${n} ÷ 1?`, a: `${n}`, b: `1`, c: `${n + 1}`, d: `0`, correct: "A" },
    { q: `Which is the largest number?`, a: `${n * 5}`, b: `${n * 4}`, c: `${n * 3}`, d: `${n * 2}`, correct: "A" },
    { q: `What is 25% of ${n * 4 * 2}?`, a: `${n * 2}`, b: `${n * 4}`, c: `${n}`, d: `${n * 3}`, correct: "A" },
    { q: `The number ${n * 3} comes in the table of:`, a: `3`, b: `7`, c: `9`, d: `11`, correct: "A" },
  ];
  const rrqs = [
    { q: `Ali has ${n} pencils and buys ${n} more. How many pencils does he have now? Show your working.`, ans: `${n} + ${n} = ${n + n} pencils` },
    { q: `A rope is ${n * 4} metres long. It is cut into 4 equal pieces. How long is each piece?`, ans: `${n * 4} ÷ 4 = ${n} metres` },
    { q: `Write the number that is ${n} more than ${n * 9}.`, ans: `${n * 9 + n}` },
    { q: `Sara walks ${n} km daily. How many km does she walk in a week?`, ans: `${n} × 7 = ${n * 7} km` },
  ];
  const erqs = [
    { q: `A shopkeeper sells ${n} kg of rice each day. Explain, step by step, how you would find how much rice he sells in the month of March, and state the answer.`, ans: `${n} × 31 = ${n * 31} kg` },
  ];
  return { mcqs, rrqs, erqs };
}

function englishItems() {
  const mcqs = [
    { q: `Choose the correct spelling.`, a: "beautiful", b: "beutiful", c: "beautifull", d: "beatiful", correct: "A" },
    { q: `What is the plural of "book"?`, a: "books", b: "bookes", c: "book", d: "bookies", correct: "A" },
    { q: `"She ___ a letter yesterday." Choose the correct verb.`, a: "wrote", b: "write", c: "writes", d: "writing", correct: "A" },
    { q: `What is the opposite of "big"?`, a: "small", b: "tall", c: "huge", d: "large", correct: "A" },
    { q: `Which word is a noun?`, a: "school", b: "quickly", c: "jump", d: "blue", correct: "A" },
    { q: `Choose the correct sentence.`, a: "He goes to school.", b: "He go to school.", c: "He going school.", d: "He gone school.", correct: "A" },
    { q: `What is the past tense of "eat"?`, a: "ate", b: "eated", c: "eating", d: "eaten", correct: "A" },
    { q: `Which is a vowel?`, a: "e", b: "b", c: "c", d: "d", correct: "A" },
    { q: `"The sun rises in the east." This sentence is:`, a: "a statement", b: "a question", c: "a command", d: "an exclamation", correct: "A" },
    { q: `Choose the correct article: "___ apple a day."`, a: "An", b: "A", c: "The", d: "Some", correct: "A" },
  ];
  const rrqs = [
    { q: `Write two sentences about your school using the present tense.`, ans: "Any two grammatically correct present-tense sentences." },
    { q: `Change into the past tense: "I play cricket every day."`, ans: "I played cricket every day." },
    { q: `Give two examples of naming words (nouns) from your classroom.`, ans: "e.g. desk, board, teacher" },
    { q: `Punctuate: "where are you going"`, ans: "Where are you going?" },
  ];
  const erqs = [
    { q: `Write a short paragraph describing your favourite book and why you like it.`, ans: "Marks awarded for content, organisation, grammar and spelling." },
  ];
  return { mcqs, rrqs, erqs };
}

/** G-Science sample items (grades 6-8) — supports the advertised G-Science papers. */
function gScienceItems(grade: number) {
  const sets: Record<number, {
    mcqs: { q: string; a: string; b: string; c: string; d: string; correct: string }[];
    rrqs: { q: string; ans: string }[];
    erqs: { q: string; ans: string }[];
  }> = {
    6: {
      mcqs: [
        { q: "The basic unit of life is:", a: "Cell", b: "Tissue", c: "Organ", d: "Organ system", correct: "A" },
        { q: "Which gas do plants absorb from the air for photosynthesis?", a: "Oxygen", b: "Carbon dioxide", c: "Nitrogen", d: "Hydrogen", correct: "B" },
        { q: "Pure water boils at sea level at:", a: "50°C", b: "100°C", c: "150°C", d: "200°C", correct: "B" },
        { q: "The change of state from liquid to gas is called:", a: "Evaporation", b: "Condensation", c: "Freezing", d: "Melting", correct: "A" },
        { q: "Which planet is known as the Red Planet?", a: "Venus", b: "Mars", c: "Jupiter", d: "Saturn", correct: "B" },
        { q: "The SI unit of force is the:", a: "Joule", b: "Newton", c: "Watt", d: "Pascal", correct: "B" },
        { q: "Which of these conducts electricity?", a: "Plastic", b: "Rubber", c: "Copper", d: "Wood", correct: "C" },
        { q: "The male part of a flower is the:", a: "Pistil", b: "Stamen", c: "Sepal", d: "Petal", correct: "B" },
        { q: "Bones are joined to each other at:", a: "Joints", b: "Muscles", c: "The skin", d: "Nerves", correct: "A" },
        { q: "Which sense organ helps us to hear?", a: "Eye", b: "Ear", c: "Nose", d: "Tongue", correct: "B" },
      ],
      rrqs: [
        { q: "Define photosynthesis and name the gas it produces.", ans: "The process by which green plants make food using sunlight, water and carbon dioxide; it produces oxygen." },
        { q: "Differentiate between conductors and insulators with one example each.", ans: "Conductors let electricity/heat pass through (e.g. copper); insulators do not (e.g. plastic)." },
        { q: "Why do we need a balanced diet?", ans: "It provides all nutrients in the right amounts for growth, energy and protection from disease." },
        { q: "List two ways to reduce water pollution.", ans: "Do not throw household waste into rivers; treat sewage before it is disposed of." },
      ],
      erqs: [
        { q: "Describe the water cycle in your own words.", ans: "Marks for evaporation, condensation, precipitation and collection explained in the correct sequence." },
      ],
    },
    7: {
      mcqs: [
        { q: "The powerhouse of the cell is the:", a: "Nucleus", b: "Mitochondria", c: "Ribosome", d: "Vacuole", correct: "B" },
        { q: "Which blood cells fight infection?", a: "Red blood cells", b: "White blood cells", c: "Platelets", d: "Plasma", correct: "B" },
        { q: "Sound cannot travel through:", a: "Air", b: "Water", c: "Steel", d: "A vacuum", correct: "D" },
        { q: "The unit of electric current is the:", a: "Volt", b: "Ampere", c: "Ohm", d: "Watt", correct: "B" },
        { q: "Acids turn blue litmus paper:", a: "Blue", b: "Red", c: "Green", d: "No change", correct: "B" },
        { q: "The largest organ of the human body is the:", a: "Heart", b: "Liver", c: "Skin", d: "Lungs", correct: "C" },
        { q: "Which of these is a chemical change?", a: "Melting ice", b: "Burning paper", c: "Breaking glass", d: "Boiling water", correct: "B" },
        { q: "Distance travelled per unit time is called:", a: "Speed", b: "Acceleration", c: "Force", d: "Momentum", correct: "A" },
        { q: "A seedling growing towards light shows:", a: "Geotropism", b: "Phototropism", c: "Hydrotropism", d: "Thigmotropism", correct: "B" },
        { q: "Which planet is famous for its large ring system?", a: "Earth", b: "Mars", c: "Saturn", d: "Mercury", correct: "C" },
      ],
      rrqs: [
        { q: "State two differences between plant and animal cells.", ans: "Plant cells have a cell wall and chloroplasts; animal cells have neither." },
        { q: "What is digestion? Name two organs of the digestive system.", ans: "The breaking down of food into small absorbable molecules; e.g. the stomach and the small intestine." },
        { q: "Define refraction with one example.", ans: "The bending of light as it passes from one medium into another; e.g. a straw in a glass of water looks bent." },
        { q: "Why is rainwater harvesting important?", ans: "It saves water, reduces flooding and recharges groundwater." },
      ],
      erqs: [
        { q: "Explain how electricity is generated at a hydropower plant.", ans: "Marks for: water stored behind a dam, falling water turns a turbine, the turbine drives a generator, electricity is transmitted." },
      ],
    },
    8: {
      mcqs: [
        { q: "The chemical formula of water is:", a: "CO2", b: "H2O", c: "O2", d: "NaCl", correct: "B" },
        { q: "Which organelle controls all activities of the cell?", a: "Nucleus", b: "Cytoplasm", c: "Cell membrane", d: "Vacuole", correct: "A" },
        { q: "The SI unit of pressure is the:", a: "Newton", b: "Joule", c: "Pascal", d: "Watt", correct: "C" },
        { q: "In which state of matter do particles have fixed positions?", a: "Solid", b: "Liquid", c: "Gas", d: "Plasma", correct: "A" },
        { q: "Which of the following is a base?", a: "Vinegar", b: "Lemon juice", c: "Soap solution", d: "Stomach acid", correct: "C" },
        { q: "How many chambers does the human heart have?", a: "Two", b: "Three", c: "Four", d: "Five", correct: "C" },
        { q: "A rainbow is formed by:", a: "Reflection only", b: "Refraction and dispersion", c: "Absorption", d: "Diffraction", correct: "B" },
        { q: "The speed of light in a vacuum is about:", a: "3 × 10^5 m/s", b: "3 × 10^8 m/s", c: "3 × 10^3 m/s", d: "3 × 10^6 m/s", correct: "B" },
        { q: "Which gas contributes the most to global warming?", a: "Oxygen", b: "Nitrogen", c: "Carbon dioxide", d: "Argon", correct: "C" },
        { q: "Friction always acts:", a: "Along the motion", b: "Opposite to the motion", c: "Perpendicular to the motion", d: "Upward", correct: "B" },
      ],
      rrqs: [
        { q: "Define a balanced chemical equation with an example.", ans: "Equal numbers of atoms of every element on both sides, e.g. 2H2 + O2 → 2H2O." },
        { q: "State Newton's first law of motion.", ans: "A body stays at rest or continues in uniform motion unless acted upon by an external force." },
        { q: "What is the difference between speed and velocity?", ans: "Speed is distance per unit time; velocity is speed in a stated direction." },
        { q: "Name two renewable sources of energy and one non-renewable source.", ans: "Renewable: solar and wind; non-renewable: coal." },
      ],
      erqs: [
        { q: "Describe the path of air in the human respiratory system.", ans: "Marks for: nostrils, trachea, bronchi, lungs and gaseous exchange in the alveoli." },
      ],
    },
  };
  return sets[grade] ?? { mcqs: [], rrqs: [], erqs: [] };
}

const STUDENTS = [
  { name: "Ayesha Khan", father: "Imran Khan", gender: "Female" },
  { name: "Ali Raza", father: "Ghulam Raza", gender: "Male" },
  { name: "Fatima Noor", father: "Abdul Noor", gender: "Female" },
  { name: "Hamza Ullah", father: "Saif Ullah", gender: "Male" },
];

async function main() {
  console.log("== SBA Portal — OPTIONAL demo data ==");

  const school = await prisma.school.findFirst({ orderBy: { id: "asc" } });
  if (!school) {
    console.log("No school found. Run /setup first (admin + first school), then re-run this script.");
    return;
  }

  // ── Sample item-bank questions (English + Mathematics, grades 1-8) ──
  const existingItems = await prisma.itemBankQuestion.count();
  if (existingItems > 0) {
    console.log(`item bank already has ${existingItems} questions — skipping questions`);
  } else {
    let created = 0;
    for (const order of [1, 2, 3, 4, 5, 6, 7, 8]) {
      const grade = await prisma.grade.findFirst({ where: { order } });
      if (!grade) continue;
      for (const subjectName of ["English", "Mathematics", "G-Science"]) {
        const subject = await prisma.subject.findUnique({ where: { name: subjectName } });
        if (!subject) continue;
        // G-Science sample content is provided for grades 6-8 only
        if (subjectName === "G-Science" && !(order >= 6)) continue;
        const build =
          subjectName === "Mathematics"
            ? mathItems(order)
            : subjectName === "G-Science"
              ? gScienceItems(order)
              : englishItems();
        for (const [type, list] of [
          ["MCQ", build.mcqs] as const,
          ["RRQ", build.rrqs] as const,
          ["ERQ", build.erqs] as const,
        ]) {
          for (const item of list as { q: string; a?: string; b?: string; c?: string; d?: string; correct?: string; ans?: string }[]) {
            await prisma.itemBankQuestion.create({
              data: {
                gradeId: grade.id,
                subjectId: subject.id,
                type,
                questionEn: item.q,
                optionAEn: item.a ?? null,
                optionBEn: item.b ?? null,
                optionCEn: item.c ?? null,
                optionDEn: item.d ?? null,
                correctOption: item.correct ?? null,
                answerNotes: item.ans ?? null,
                marks: type === "MCQ" ? 1 : type === "RRQ" ? 4 : 8,
                difficulty: "medium",
              },
            });
            created++;
          }
        }
      }
    }
    console.log(`item bank: ${created} sample questions added (English + Mathematics Grade-1..8, G-Science Grade-6..8)`);
  }

  // ── A few sample students for the first school's Grade-6 ──
  const existingStudents = await prisma.student.count({ where: { schoolId: school.id } });
  if (existingStudents > 0) {
    console.log(`school already has ${existingStudents} students — skipping students`);
  } else {
    const grade6 = await prisma.grade.findFirst({ where: { order: 6 } });
    if (grade6) {
      let roll = 0;
      for (const st of STUDENTS) {
        roll++;
        await prisma.student.create({
          data: {
            studentCode: `${school.emisCode}-C6-${roll}`,
            studentName: st.name,
            fatherName: st.father,
            academicYear: school.currentAcademicYear,
            gradeId: grade6.id,
            section: "A",
            gender: st.gender,
            schoolId: school.id,
          },
        });
      }
      console.log(`students: ${roll} sample students added to ${school.name} (Grade-6, section A)`);
    }
  }

  console.log("== demo data done (sample content only — replace with your own) ==");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
