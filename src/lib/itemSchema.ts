/**
 * SBA Portal
 * Shared zod schema for item-bank questions (admin API + import).
 * Mirrors the live "Item / Question Entry" form fields.
 */
import { z } from "zod";

const optText = (max = 4000) => z.string().trim().max(max).optional().or(z.literal(""));

export const itemSchema = z.object({
  gradeId: z.coerce.number().int().positive(),
  subjectId: z.coerce.number().int().positive(),
  type: z.enum(["MCQ", "RRQ", "ERQ"]),
  questionEn: z.string().trim().min(3, "Question text is required").max(12000),
  questionUr: optText(),
  stimulus: optText(8000),
  optionAEn: optText(2000),
  optionBEn: optText(2000),
  optionCEn: optText(2000),
  optionDEn: optText(2000),
  optionAUr: optText(2000),
  optionBUr: optText(2000),
  optionCUr: optText(2000),
  optionDUr: optText(2000),
  correctOption: z.enum(["A", "B", "C", "D"]).optional().or(z.literal("")),
  answerNotes: optText(),
  marks: z.coerce.number().int().min(1).max(100).default(1),
  totalMarks: z.coerce.number().int().min(0).max(1000).optional(),
  difficulty: z.enum(["easy", "medium", "hard"]).default("medium"),
  isActive: z.boolean().default(true),
  // ── live-console fields ──
  slo: optText(2000),
  sloNo: optText(100),
  semester: z.enum(["Fall", "Spring"]).optional().or(z.literal("")),
  zone: z.enum(["Summer Zone", "Winter Zone"]).optional().or(z.literal("")),
  month: optText(20),
  category: z.enum(["Knowledge", "application", "understand"]).optional().or(z.literal("")),
  skill: optText(500),
  itemImage: optText(1000),
  optionType: z.enum(["text", "image"]).default("text"),
  optionAImage: optText(1000),
  optionBImage: optText(1000),
  optionCImage: optText(1000),
  optionDImage: optText(1000),
  possibleAnswers: optText(),
  markingHints: optText(),
  rubric: optText(),
});

export type ItemInput = z.infer<typeof itemSchema>;

/** Convert validated input into a Prisma create/update payload. */
export function itemToDb(d: ItemInput) {
  return {
    gradeId: d.gradeId,
    subjectId: d.subjectId,
    type: d.type,
    questionEn: d.questionEn,
    questionUr: d.questionUr || null,
    stimulus: d.stimulus || null,
    optionAEn: d.optionAEn || null,
    optionBEn: d.optionBEn || null,
    optionCEn: d.optionCEn || null,
    optionDEn: d.optionDEn || null,
    optionAUr: d.optionAUr || null,
    optionBUr: d.optionBUr || null,
    optionCUr: d.optionCUr || null,
    optionDUr: d.optionDUr || null,
    correctOption: d.correctOption || null,
    answerNotes: d.answerNotes || null,
    marks: d.marks,
    totalMarks: d.totalMarks ?? 0,
    difficulty: d.difficulty,
    isActive: d.isActive,
    slo: d.slo || null,
    sloNo: d.sloNo || null,
    semester: d.semester || null,
    zone: d.zone || null,
    month: d.month || null,
    category: d.category || null,
    skill: d.skill || null,
    itemImage: d.itemImage || null,
    optionType: d.optionType,
    optionAImage: d.optionAImage || null,
    optionBImage: d.optionBImage || null,
    optionCImage: d.optionCImage || null,
    optionDImage: d.optionDImage || null,
    possibleAnswers: d.possibleAnswers || null,
    markingHints: d.markingHints || null,
    rubric: d.rubric || null,
  };
}
