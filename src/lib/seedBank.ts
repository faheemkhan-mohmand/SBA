/**
 * SBA Portal — Community Project
 * Seeds the starter item bank (see starterBank.ts) — called by first-run
 * /setup so paper generation works immediately. The bank is ordinary
 * item-bank content: the admin can edit, import or delete any question
 * from the console. No school or student data is ever seeded.
 */
import { prisma } from "@/lib/db";
import { STARTER_BANK, BAND_GRADES } from "@/lib/starterBank";

export async function seedStarterBank(): Promise<number> {
  // Already seeded? (idempotent — safe on re-runs)
  const existing = await prisma.itemBankQuestion.count();
  if (existing > 0) return 0;

  const grades = await prisma.grade.findMany();
  const gradeIdByOrder = new Map(grades.map((g) => [g.order, g.id]));
  const subjects = await prisma.subject.findMany();
  const subjectByName = new Map(subjects.map((s) => [s.name, s.id]));

  const MCQ_MARKS = 1;
  const RRQ_MARKS = 3;
  const ERQ_MARKS = 5;
  const DIFFS = ["easy", "medium", "hard"] as const;

  let inserted = 0;
  for (const set of STARTER_BANK) {
    const subjectId = subjectByName.get(set.subject);
    if (!subjectId) continue;

    for (const order of BAND_GRADES[set.band]) {
      const gradeId = gradeIdByOrder.get(order);
      if (!gradeId) continue;

      const rows: {
        gradeId: number;
        subjectId: number;
        type: string;
        questionEn: string;
        questionUr: string | null;
        optionAEn: string | null;
        optionBEn: string | null;
        optionCEn: string | null;
        optionDEn: string | null;
        optionAUr: string | null;
        optionBUr: string | null;
        optionCUr: string | null;
        optionDUr: string | null;
        correctOption: string | null;
        answerNotes: string | null;
        marks: number;
        difficulty: string;
      }[] = [];

      set.mcq.forEach((m, i) => {
        rows.push({
          gradeId,
          subjectId,
          type: "MCQ",
          questionEn: m.en.q,
          questionUr: m.ur?.q ?? null,
          optionAEn: m.en.a,
          optionBEn: m.en.b,
          optionCEn: m.en.c,
          optionDEn: m.en.d,
          optionAUr: m.ur?.a ?? null,
          optionBUr: m.ur?.b ?? null,
          optionCUr: m.ur?.c ?? null,
          optionDUr: m.ur?.d ?? null,
          correctOption: m.en.ans,
          answerNotes: null,
          marks: MCQ_MARKS,
          difficulty: DIFFS[i % DIFFS.length],
        });
      });

      set.rrq.forEach((w, i) => {
        rows.push({
          gradeId,
          subjectId,
          type: "RRQ",
          questionEn: w.en.q,
          questionUr: w.ur?.q ?? null,
          optionAEn: null,
          optionBEn: null,
          optionCEn: null,
          optionDEn: null,
          optionAUr: null,
          optionBUr: null,
          optionCUr: null,
          optionDUr: null,
          correctOption: null,
          answerNotes: w.ur?.answer ?? w.en.answer,
          marks: RRQ_MARKS,
          difficulty: DIFFS[i % DIFFS.length],
        });
      });

      set.erq.forEach((w, i) => {
        rows.push({
          gradeId,
          subjectId,
          type: "ERQ",
          questionEn: w.en.q,
          questionUr: w.ur?.q ?? null,
          optionAEn: null,
          optionBEn: null,
          optionCEn: null,
          optionDEn: null,
          optionAUr: null,
          optionBUr: null,
          optionCUr: null,
          optionDUr: null,
          correctOption: null,
          answerNotes: w.ur?.answer ?? w.en.answer,
          marks: ERQ_MARKS,
          difficulty: DIFFS[(i + 1) % DIFFS.length],
        });
      });

      await prisma.itemBankQuestion.createMany({ data: rows });
      inserted += rows.length;
    }
  }
  return inserted;
}
