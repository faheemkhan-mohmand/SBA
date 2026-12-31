/**
 * SBA Portal
 * /api/admin/item-bank/[id] — GET one question, PUT update, DELETE.
 * PUT accepts JSON or multipart/form-data (full live-parity item form).
 */
import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getAdminSession } from "@/lib/auth";
import { parseItemPayload } from "@/lib/itemPayload";

export const runtime = "nodejs";

export async function PUT(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const admin = await getAdminSession();
  if (!admin) {
    return NextResponse.json({ success: false, message: "Admin access required." }, { status: 401 });
  }
  const itemId = Number((await params).id);
  if (!Number.isInteger(itemId) || itemId <= 0) {
    return NextResponse.json({ success: false, message: "Invalid item id." }, { status: 400 });
  }
  const existing = await prisma.itemBankQuestion.findUnique({ where: { id: itemId }, select: { id: true } });
  if (!existing) {
    return NextResponse.json({ success: false, message: "Question not found." }, { status: 404 });
  }

  const parsed = await parseItemPayload(request);
  if (!parsed.ok) {
    return NextResponse.json({ success: false, message: parsed.message }, { status: 422 });
  }
  const d = parsed.data;
  if (d.type === "MCQ" && (!d.optionAEn || !d.optionBEn || !d.correctOption)) {
    return NextResponse.json(
      { success: false, message: "MCQ needs at least options A, B and the correct option." },
      { status: 422 }
    );
  }
  const [grade, subject] = await Promise.all([
    prisma.grade.findUnique({ where: { id: d.gradeId }, select: { id: true } }),
    prisma.subject.findUnique({ where: { id: d.subjectId }, select: { id: true } }),
  ]);
  if (!grade || !subject) {
    return NextResponse.json({ success: false, message: "Selected grade or subject does not exist." }, { status: 422 });
  }

  await prisma.itemBankQuestion.update({ where: { id: itemId }, data: d });
  return NextResponse.json({ success: true, message: "Item updated." });
}

export async function DELETE(_request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const admin = await getAdminSession();
  if (!admin) {
    return NextResponse.json({ success: false, message: "Admin access required." }, { status: 401 });
  }
  const itemId = Number((await params).id);
  if (!Number.isInteger(itemId) || itemId <= 0) {
    return NextResponse.json({ success: false, message: "Invalid item id." }, { status: 400 });
  }
  const existing = await prisma.itemBankQuestion.findUnique({ where: { id: itemId }, select: { id: true } });
  if (!existing) {
    return NextResponse.json({ success: false, message: "Question not found." }, { status: 404 });
  }
  await prisma.itemBankQuestion.delete({ where: { id: itemId } });
  return NextResponse.json({ success: true, message: "Item deleted." });
}
