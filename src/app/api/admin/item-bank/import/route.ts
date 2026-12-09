/**
 * SBA Portal — Community Project
 * POST /api/admin/item-bank/import — bulk-import questions from a JSON
 * array. Grade and subject are resolved by NAME so the payload is
 * portable (see README → Item bank import format).
 */
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { getAdminSession } from "@/lib/auth";

const itemImportSchema = z.object({
  grade: z.string().trim().min(3), // "Grade-6"
  subject: z.string().trim().min(3), // "Mathematics"
  type: z.enum(["MCQ", "RRQ", "ERQ"]),
  questionEn: z.string().trim().min(3),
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
  marks: z.coerce.number().int().min(1).max(100).optional(),
  difficulty: z.enum(["easy", "medium", "hard"]).optional(),
});

const schema = z.object({ items: z.array(itemImportSchema).min(1).max(5000) });

function normalizeGradeName(raw: string): string[] {
  const g = raw.trim().toLowerCase().replace(/\s+/g, "");
  const noPrefix = g.replace(/^grade-?/, "");
  return [`grade-${noPrefix}`, g];
}

export async function POST(request: NextRequest) {
  const admin = await getAdminSession();
  if (!admin) {
    return NextResponse.json({ success: false, message: "Admin access required." }, { status: 401 });
  }

  const body = await request.json().catch(() => null);
  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { success: false, message: parsed.error.issues[0]?.message ?? "Invalid payload." },
      { status: 422 }
    );
  }

  const grades = await prisma.grade.findMany();
  const subjects = await prisma.subject.findMany();
  const gradeByKey = new Map<string, typeof grades[number]>();
  for (const g of grades) {
    gradeByKey.set(g.name.toLowerCase().replace(/\s+/g, ""), g);
    gradeByKey.set(g.name.toLowerCase().replace(/^grade-?/, ""), g); // "6" too
  }
  const subjectByName = new Map(
    subjects.map((s) => [s.name.trim().toLowerCase(), s])
  );

  let imported = 0;
  const errors: string[] = [];

  for (let i = 0; i < parsed.data.items.length; i++) {
    const it = parsed.data.items[i];
    const grade = normalizeGradeName(it.grade)
      .map((k) => gradeByKey.get(k))
      .find(Boolean);
    const subject = subjectByName.get(it.subject.trim().toLowerCase());
    if (!grade) {
      errors.push(`Row ${i + 1}: unknown grade "${it.grade}"`);
      continue;
    }
    if (!subject) {
      errors.push(`Row ${i + 1}: unknown subject "${it.subject}"`);
      continue;
    }
    try {
      await prisma.itemBankQuestion.create({
        data: {
          gradeId: grade.id,
          subjectId: subject.id,
          type: it.type,
          questionEn: it.questionEn,
          questionUr: it.questionUr || null,
          optionAEn: it.optionAEn || null,
          optionBEn: it.optionBEn || null,
          optionCEn: it.optionCEn || null,
          optionDEn: it.optionDEn || null,
          optionAUr: it.optionAUr || null,
          optionBUr: it.optionBUr || null,
          optionCUr: it.optionCUr || null,
          optionDUr: it.optionDUr || null,
          correctOption: it.correctOption || null,
          answerNotes: it.answerNotes || null,
          marks: it.marks ?? (it.type === "MCQ" ? 1 : it.type === "RRQ" ? 4 : 8),
          difficulty: it.difficulty ?? "medium",
        },
      });
      imported++;
    } catch (e) {
      errors.push(`Row ${i + 1}: ${e instanceof Error ? e.message.slice(0, 120) : "error"}`);
    }
  }

  return NextResponse.json({
    success: true,
    imported,
    message:
      `Imported ${imported} question(s).` +
      (errors.length ? ` ${errors.length} row(s) skipped — first: ${errors[0]}` : ""),
  });
}
