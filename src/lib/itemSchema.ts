/**
 * SBA Portal — Community Project
 * Shared zod schema for item-bank questions (admin API + import).
 */
import { z } from "zod";

export const itemSchema = z.object({
  gradeId: z.coerce.number().int().positive(),
  subjectId: z.coerce.number().int().positive(),
  type: z.enum(["MCQ", "RRQ", "ERQ"]),
  questionEn: z.string().trim().min(3, "Question text is required"),
  questionUr: z.string().trim().optional().or(z.literal("")),
  optionAEn: z.string().trim().optional().or(z.literal("")),
  optionBEn: z.string().trim().optional().or(z.literal("")),
  optionCEn: z.string().trim().optional().or(z.literal("")),
  optionDEn: z.string().trim().optional().or(z.literal("")),
  optionAUr: z.string().trim().optional().or(z.literal("")),
  optionBUr: z.string().trim().optional().or(z.literal("")),
  optionCUr: z.string().trim().optional().or(z.literal("")),
  optionDUr: z.string().trim().optional().or(z.literal("")),
  correctOption: z.enum(["A", "B", "C", "D"]).optional().or(z.literal("")),
  answerNotes: z.string().trim().optional().or(z.literal("")),
  marks: z.coerce.number().int().min(1).max(100),
  difficulty: z.enum(["easy", "medium", "hard"]).default("medium"),
  isActive: z.boolean().default(true),
});

export type ItemInput = z.infer<typeof itemSchema>;
