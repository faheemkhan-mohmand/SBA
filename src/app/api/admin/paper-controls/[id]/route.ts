/**
 * SBA Portal
 * PUT / DELETE /api/admin/paper-controls/[id] — edit a permission, quick
 * toggle its enabled flag ({ isActive }), or delete it. Super-admin only.
 */
import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getAdminSession } from "@/lib/auth";
import { paperControlSchema, paperControlToDb } from "@/lib/paperControl";

export async function PUT(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const admin = await getAdminSession();
  if (!admin) {
    return NextResponse.json({ success: false, message: "Admin access required." }, { status: 401 });
  }
  const controlId = Number((await params).id);
  if (!Number.isInteger(controlId) || controlId <= 0) {
    return NextResponse.json({ success: false, message: "Invalid control id." }, { status: 400 });
  }
  const existing = await prisma.paperControl.findUnique({ where: { id: controlId } });
  if (!existing) {
    return NextResponse.json({ success: false, message: "Window not found." }, { status: 404 });
  }

  const body = await request.json().catch(() => null);
  // Quick toggle path used by compact switches
  if (body && typeof body === "object") {
    const keys = Object.keys(body as Record<string, unknown>);
    if (keys.length === 1 && keys[0] === "isActive" && typeof (body as { isActive?: unknown }).isActive === "boolean") {
      await prisma.paperControl.update({ where: { id: controlId }, data: { isActive: (body as { isActive: boolean }).isActive } });
      return NextResponse.json({ success: true, message: (body as { isActive: boolean }).isActive ? "Permission enabled." : "Permission disabled." });
    }
  }

  const parsed = paperControlSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ success: false, message: parsed.error.issues[0]?.message ?? "Invalid input." }, { status: 422 });
  }
  let data;
  try {
    data = paperControlToDb(parsed.data);
  } catch (error) {
    return NextResponse.json({ success: false, message: (error as Error).message }, { status: 422 });
  }
  const [gradeCount, subjectCount] = await Promise.all([
    prisma.grade.count({ where: { id: { in: parsed.data.gradeIds } } }),
    prisma.subject.count({ where: { id: { in: parsed.data.subjectIds } } }),
  ]);
  if (gradeCount !== parsed.data.gradeIds.length || subjectCount !== parsed.data.subjectIds.length) {
    return NextResponse.json({ success: false, message: "One or more selected grades or subjects do not exist." }, { status: 422 });
  }
  await prisma.paperControl.update({ where: { id: controlId }, data });
  return NextResponse.json({ success: true, message: "Paper permission updated." });
}

export async function DELETE(_request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const admin = await getAdminSession();
  if (!admin) {
    return NextResponse.json({ success: false, message: "Admin access required." }, { status: 401 });
  }
  const controlId = Number((await params).id);
  if (!Number.isInteger(controlId) || controlId <= 0) {
    return NextResponse.json({ success: false, message: "Invalid control id." }, { status: 400 });
  }
  const existing = await prisma.paperControl.findUnique({ where: { id: controlId } });
  if (!existing) {
    return NextResponse.json({ success: false, message: "Window not found." }, { status: 404 });
  }
  await prisma.paperControl.delete({ where: { id: controlId } });
  return NextResponse.json({ success: true, message: "Paper permission deleted." });
}
