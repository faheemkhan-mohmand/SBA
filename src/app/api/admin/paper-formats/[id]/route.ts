/**
 * SBA Portal
 * PUT / DELETE /api/admin/paper-formats/[id] — edit a format's
 * grade/subject/type and distribution (totals recomputed) or delete it.
 */
import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getAdminSession } from "@/lib/auth";
import { paperFormatSchema, withTotals } from "@/lib/paperFormat";

export async function PUT(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const admin = await getAdminSession();
  if (!admin) {
    return NextResponse.json({ success: false, message: "Admin access required." }, { status: 401 });
  }
  const id = Number((await params).id);
  if (!Number.isInteger(id) || id <= 0) {
    return NextResponse.json({ success: false, message: "Invalid paper format." }, { status: 400 });
  }
  const existing = await prisma.paperFormat.findUnique({ where: { id } });
  if (!existing) {
    return NextResponse.json({ success: false, message: "Paper format not found." }, { status: 404 });
  }
  const parsed = paperFormatSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ success: false, message: parsed.error.issues[0]?.message ?? "Invalid input." }, { status: 422 });
  }
  const d = parsed.data;
  const [grade, subject] = await Promise.all([
    prisma.grade.findUnique({ where: { id: d.gradeId }, select: { id: true } }),
    prisma.subject.findUnique({ where: { id: d.subjectId }, select: { id: true } }),
  ]);
  if (!grade || !subject) {
    return NextResponse.json({ success: false, message: "Selected grade or subject does not exist." }, { status: 422 });
  }
  try {
    await prisma.paperFormat.update({ where: { id }, data: withTotals(d) });
  } catch {
    return NextResponse.json(
      { success: false, message: "A format with this grade, subject, type and version already exists." },
      { status: 409 }
    );
  }
  return NextResponse.json({ success: true, message: "Paper format updated." });
}

export async function DELETE(_request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const admin = await getAdminSession();
  if (!admin) {
    return NextResponse.json({ success: false, message: "Admin access required." }, { status: 401 });
  }
  const id = Number((await params).id);
  if (!Number.isInteger(id) || id <= 0) {
    return NextResponse.json({ success: false, message: "Invalid paper format." }, { status: 400 });
  }
  const existing = await prisma.paperFormat.findUnique({ where: { id } });
  if (!existing) {
    return NextResponse.json({ success: false, message: "Paper format not found." }, { status: 404 });
  }
  await prisma.paperFormat.delete({ where: { id } });
  return NextResponse.json({ success: true, message: "Paper format deleted." });
}
