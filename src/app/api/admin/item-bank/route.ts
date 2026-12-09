/**
 * SBA Portal — Community Project
 * /api/admin/item-bank — POST create a question (super-admin).
 * The item bank is platform-global: schools generate papers from it.
 */
import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getAdminSession } from "@/lib/auth";
import { itemSchema } from "@/lib/itemSchema";

export async function POST(request: NextRequest) {
  const admin = await getAdminSession();
  if (!admin) {
    return NextResponse.json({ success: false, message: "Admin access required." }, { status: 401 });
  }

  const body = await request.json().catch(() => null);
  const parsed = itemSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { success: false, message: parsed.error.issues[0]?.message ?? "Invalid input." },
      { status: 422 }
    );
  }
  const d = parsed.data;

  if (d.type === "MCQ" && (!d.optionAEn || !d.optionBEn || !d.correctOption)) {
    return NextResponse.json(
      { success: false, message: "MCQ needs at least options A, B and the correct option." },
      { status: 422 }
    );
  }

  const item = await prisma.itemBankQuestion.create({
    data: {
      gradeId: d.gradeId,
      subjectId: d.subjectId,
      type: d.type,
      questionEn: d.questionEn,
      questionUr: d.questionUr || null,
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
      difficulty: d.difficulty,
      isActive: d.isActive,
    },
  });
  return NextResponse.json({ success: true, item: { id: item.id } });
}
