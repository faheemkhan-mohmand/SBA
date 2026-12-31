/**
 * SBA Portal
 * Shared item selection for the admin "Create Paper" generator:
 * counts come from the latest PaperFormat for the grade+subject+type
 * (mcq/rrq/erq totals); when no format exists the built-in defaults are
 * used (Semester 10/4/1, Formative 5/2/0). Items are preferred when their
 * zone / month / semester match the request (null = applies to all).
 */
import { prisma } from "@/lib/db";

export const DEFAULT_COUNTS: Record<string, { MCQ: number; RRQ: number; ERQ: number }> = {
  formative: { MCQ: 5, RRQ: 2, ERQ: 0 },
  semester: { MCQ: 10, RRQ: 4, ERQ: 1 },
};

export interface SelectedItem {
  id: number;
  item_type: string;
  item_description: string;
  option_a: string | null;
  option_b: string | null;
  option_c: string | null;
  option_d: string | null;
  correct_answer: string | null;
  possible_answers: string | null;
  marking_hints: string | null;
  rubric: string | null;
  stimulus: string | null;
  item_image: string | null;
  option_images: { a: string | null; b: string | null; c: string | null; d: string | null };
  option_type: string;
  total_marks: number;
  is_urdu: boolean;
}

export async function selectItemsForPaper(opts: {
  gradeId: number;
  subjectId: number;
  paperType: "formative" | "semester";
  month?: string;
  semesterNo?: number; // 2 = Fall, 1 = Spring
  zone?: string;
  hasUrdu: boolean;
}): Promise<{ items: SelectedItem[]; formatVersion: number | null; counts: { MCQ: number; RRQ: number; ERQ: number }; requested: { MCQ: number; RRQ: number; ERQ: number } }> {
  const format = await prisma.paperFormat.findFirst({
    where: { gradeId: opts.gradeId, subjectId: opts.subjectId, paperType: opts.paperType },
    orderBy: { version: "desc" },
  });
  const hasFormat = format && format.totalQuestions > 0;
  const requested = hasFormat
    ? { MCQ: format.totalMcq, RRQ: format.totalRrq, ERQ: format.totalErq }
    : DEFAULT_COUNTS[opts.paperType];
  const semesterName = opts.semesterNo === 2 ? "Fall" : opts.semesterNo === 1 ? "Spring" : "";

  const picked: { id: number; type: string }[] = [];
  for (const type of ["MCQ", "RRQ", "ERQ"] as const) {
    const count = requested[type];
    if (count <= 0) continue;
    const pool = await prisma.itemBankQuestion.findMany({
      where: { gradeId: opts.gradeId, subjectId: opts.subjectId, type, isActive: true },
      select: { id: true, zone: true, month: true, semester: true },
    });
    const scored = pool.map((it) => {
      let score = 0;
      if (opts.zone) score += it.zone === opts.zone ? 4 : it.zone === null ? 2 : -5;
      if (opts.paperType === "formative" && opts.month) {
        score += it.month === opts.month ? 3 : it.month === null ? 1 : -5;
      }
      if (opts.paperType === "semester" && semesterName) {
        score += it.semester === semesterName ? 3 : it.semester === null ? 1 : -5;
      }
      return { id: it.id, score, rnd: Math.random() };
    });
    scored.sort((a, b) => b.score - a.score || a.rnd - b.rnd);
    picked.push(...scored.slice(0, count).map((s) => ({ id: s.id, type })));
  }

  const rows = picked.length
    ? await prisma.itemBankQuestion.findMany({ where: { id: { in: picked.map((p) => p.id) } } })
    : [];
  const byId = new Map(rows.map((r) => [r.id, r]));
  const order = { MCQ: 0, RRQ: 1, ERQ: 2 } as Record<string, number>;

  const items: SelectedItem[] = picked
    .map((p) => byId.get(p.id))
    .filter((r): r is NonNullable<typeof r> => Boolean(r))
    .map((r) => {
      const useUrdu = opts.hasUrdu && Boolean(r.questionUr);
      return {
        id: r.id,
        item_type: r.type,
        item_description: (useUrdu ? r.questionUr : r.questionEn) ?? r.questionEn,
        option_a: useUrdu ? r.optionAUr : r.optionAEn,
        option_b: useUrdu ? r.optionBUr : r.optionBEn,
        option_c: useUrdu ? r.optionCUr : r.optionCEn,
        option_d: useUrdu ? r.optionDUr : r.optionDEn,
        correct_answer: r.correctOption,
        possible_answers: r.possibleAnswers || r.answerNotes || null,
        marking_hints: r.markingHints,
        rubric: r.rubric,
        stimulus: r.stimulus,
        item_image: r.itemImage,
        option_images: { a: r.optionAImage, b: r.optionBImage, c: r.optionCImage, d: r.optionDImage },
        option_type: r.optionType || "text",
        total_marks: r.marks,
        is_urdu: useUrdu,
      };
    })
    .sort((a, b) => (order[a.item_type] ?? 9) - (order[b.item_type] ?? 9) || a.id - b.id);

  return { items, formatVersion: format?.version ?? null, counts: requested, requested };
}
