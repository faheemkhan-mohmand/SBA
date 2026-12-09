/**
 * SBA Portal — Community Project
 * /api/admin/paper-controls/[id] — PUT update (toggle/edit window),
 * DELETE a window. Super-admin only.
 */
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { getAdminSession } from "@/lib/auth";

const schema = z.object({
  academicYear: z.string().regex(/^\d{4}-\d{2}$/).optional(),
  gradeIds: z.array(z.coerce.number().int().positive()).min(1).optional(),
  subjectIds: z.array(z.coerce.number().int().positive()).min(1).optional(),
  zone: z.enum(["Summer Zone", "Winter Zone"]).optional().or(z.literal("")),
  semester: z.union([z.literal(1), z.literal(2), z.null()]).optional(),
  isActive: z.boolean().optional(),
});

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const admin = await getAdminSession();
  if (!admin) {
    return NextResponse.json({ success: false, message: "Admin access required." }, { status: 401 });
  }
  const { id } = await params;
  const controlId = Number(id);
  if (!Number.isInteger(controlId)) {
    return NextResponse.json({ success: false, message: "Invalid control id." }, { status: 400 });
  }
  const existing = await prisma.paperControl.findUnique({ where: { id: controlId } });
  if (!existing) {
    return NextResponse.json({ success: false, message: "Window not found." }, { status: 404 });
  }

  const body = await request.json().catch(() => null);
  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { success: false, message: parsed.error.issues[0]?.message ?? "Invalid input." },
      { status: 422 }
    );
  }
  const d = parsed.data;

  await prisma.paperControl.update({
    where: { id: controlId },
    data: {
      ...(d.academicYear ? { academicYear: d.academicYear } : {}),
      ...(d.gradeIds ? { gradeIds: JSON.stringify(d.gradeIds) } : {}),
      ...(d.subjectIds ? { subjectIds: JSON.stringify(d.subjectIds) } : {}),
      ...(d.zone !== undefined ? { zone: d.zone || null } : {}),
      ...(d.semester !== undefined ? { semester: d.semester } : {}),
      ...(d.isActive !== undefined ? { isActive: d.isActive } : {}),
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
  const controlId = Number(id);
  if (!Number.isInteger(controlId)) {
    return NextResponse.json({ success: false, message: "Invalid control id." }, { status: 400 });
  }
  const existing = await prisma.paperControl.findUnique({ where: { id: controlId } });
  if (!existing) {
    return NextResponse.json({ success: false, message: "Window not found." }, { status: 404 });
  }
  await prisma.paperControl.delete({ where: { id: controlId } });
  return NextResponse.json({ success: true });
}
