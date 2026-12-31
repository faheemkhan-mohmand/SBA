import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { getAdminSession } from "@/lib/auth";

const schema = z.object({ name: z.string().trim().min(2, "Grade name is required").max(60) });

export async function PUT(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const admin = await getAdminSession();
  if (!admin) return NextResponse.json({ success: false, message: "Admin access required." }, { status: 401 });
  const id = Number((await params).id);
  if (!Number.isInteger(id) || id <= 0) return NextResponse.json({ success: false, message: "Invalid grade." }, { status: 400 });
  const existing = await prisma.grade.findUnique({ where: { id } });
  if (!existing) return NextResponse.json({ success: false, message: "Grade not found." }, { status: 404 });
  const parsed = schema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ success: false, message: parsed.error.issues[0]?.message ?? "Invalid input." }, { status: 422 });
  const clash = await prisma.grade.findUnique({ where: { name: parsed.data.name } });
  if (clash && clash.id !== id) return NextResponse.json({ success: false, message: "Another grade already uses this name." }, { status: 422 });
  await prisma.grade.update({ where: { id }, data: { name: parsed.data.name } });
  return NextResponse.json({ success: true, message: "Grade updated." });
}

export async function DELETE(_request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const admin = await getAdminSession();
  if (!admin) return NextResponse.json({ success: false, message: "Admin access required." }, { status: 401 });
  const id = Number((await params).id);
  if (!Number.isInteger(id) || id <= 0) return NextResponse.json({ success: false, message: "Invalid grade." }, { status: 400 });
  const existing = await prisma.grade.findUnique({ where: { id } });
  if (!existing) return NextResponse.json({ success: false, message: "Grade not found." }, { status: 404 });
  try {
    await prisma.grade.delete({ where: { id } });
    return NextResponse.json({ success: true, message: "Grade deleted." });
  } catch {
    return NextResponse.json({ success: false, message: "This grade is in use by students, papers, results or the item bank and cannot be deleted." }, { status: 409 });
  }
}
