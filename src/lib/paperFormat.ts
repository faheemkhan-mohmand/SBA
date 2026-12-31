/**
 * SBA Portal
 * Shared paper-format field schema and totals calculation (used by the
 * admin paper-formats API routes and forms).
 */
import { z } from "zod";

export const countField = z.coerce.number().int().min(0).max(5000).default(0);

export const paperFormatSchema = z.object({
  gradeId: z.coerce.number().int().positive("Select a grade"),
  subjectId: z.coerce.number().int().positive("Select a subject"),
  paperType: z.enum(["formative", "semester"]),
  perMonthQs: countField,
  mcqEasy: countField,
  mcqMedium: countField,
  mcqHard: countField,
  mcqKnowledge: countField,
  mcqApplication: countField,
  mcqUnderstand: countField,
  rrqEasy: countField,
  rrqMedium: countField,
  rrqHard: countField,
  rrqKnowledge: countField,
  rrqApplication: countField,
  rrqUnderstand: countField,
  erqEasy: countField,
  erqMedium: countField,
  erqHard: countField,
  erqKnowledge: countField,
  erqApplication: countField,
  erqUnderstand: countField,
  totalMarks: z.coerce.number().int().min(0).max(100000).default(0),
});

export type PaperFormatInput = z.infer<typeof paperFormatSchema>;

/** Totals mirror the live modal: MCQ = easy+medium+hard, etc. */
export function withTotals(d: PaperFormatInput) {
  const totalMcq = d.mcqEasy + d.mcqMedium + d.mcqHard;
  const totalRrq = d.rrqEasy + d.rrqMedium + d.rrqHard;
  const totalErq = d.erqEasy + d.erqMedium + d.erqHard;
  return { ...d, totalMcq, totalRrq, totalErq, totalQuestions: totalMcq + totalRrq + totalErq };
}

export const PAPER_FORMAT_COUNT_FIELDS = [
  "perMonthQs",
  "mcqEasy", "mcqMedium", "mcqHard", "mcqKnowledge", "mcqApplication", "mcqUnderstand",
  "rrqEasy", "rrqMedium", "rrqHard", "rrqKnowledge", "rrqApplication", "rrqUnderstand",
  "erqEasy", "erqMedium", "erqHard", "erqKnowledge", "erqApplication", "erqUnderstand",
  "totalMarks",
] as const;
