/**
 * SBA Portal — Community Project
 * /api/admin/item-bank/[id] — PUT update / DELETE a question (super-admin).
 */
import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getAdminSession } from "@/lib/auth";
import { itemSchema } from "@/lib/itemSchema";

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const admin = await getAdminSession();
  if (!admin) {
    return NextResponse.json({ success: false, message: "Admin access required." }, { status: 401 });
  }
  const { id } = await params;
  const itemId = Number(id);
  if (!Number.isInteger(itemId)) {
    return NextResponse.json({ success: false, message: "Invalid item id." }, { status: 400 });
  }
  const existing = await prisma.itemBankQuestion.findUnique({ where: { id: itemId } });
  if (!existing) {
    return NextResponse.json({ success: false, message: "Question not found." }, { status: 404 });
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

  await prisma.itemBankQuestion.update({
    where: { id: itemId },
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
  return NextResponse.json({ success: true });
}

export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const admin = await getAdminSession();
  if (!admin) {
    return NextResponse.json({ success: false, message: "Admin access required." }, { status: 401 });
  }
  const { id } = await params;
  const itemId = Number(id);
  if (!Number.isInteger(itemId)) {
    return NextResponse.json({ success: false, message: "Invalid item id." }, { status: 400 });
  }
  const existing = await prisma.itemBankQuestion.findUnique({ where: { id: itemId } });
  if (!existing) {
    return NextResponse.json({ success: false, message: "Question not found." }, { status: 404 });
  }
  await prisma.itemBankQuestion.delete({ where: { id: itemId } });
  return NextResponse.json({ success: true });
}
