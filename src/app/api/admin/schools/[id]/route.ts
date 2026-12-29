/**
 * SBA Portal — Community Project
 * /api/admin/schools/[id] — PUT update school profile, DELETE school.
 * Super-admin only. Deleting a school cascades its students/results/papers.
 */
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { getAdminSession } from "@/lib/auth";

const updateSchema = z.object({
  name: z.string().trim().min(3).max(190),
  level: z.enum(["Primary", "Middle", "High"]),
  zone: z.enum(["Summer Zone", "Winter Zone"]),
  district: z.string().trim().min(2).max(120),
  tehsil: z.string().trim().min(2).max(120),
  headTeacher: z.string().trim().min(2).max(190),
  phone: z.string().trim().max(40).optional().or(z.literal("")),
  email: z.string().trim().toLowerCase().email().optional().or(z.literal("")),
  currentAcademicYear: z.string().regex(/^\d{4}-\d{2}$/),
  isActive: z.boolean(),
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
  const schoolId = Number(id);
  if (!Number.isInteger(schoolId)) {
    return NextResponse.json({ success: false, message: "Invalid school id." }, { status: 400 });
  }
  const existing = await prisma.school.findUnique({ where: { id: schoolId } });
  if (!existing) {
    return NextResponse.json({ success: false, message: "School not found." }, { status: 404 });
  }

  const body = await request.json().catch(() => null);

  // Quick toggle path: { toggleActive: boolean } — used by the Schools list
  // for one-click suspend / activate without resending the whole profile.
  if (
    body &&
    typeof body === "object" &&
    "toggleActive" in body &&
    typeof (body as { toggleActive?: unknown }).toggleActive === "boolean"
  ) {
    const school = await prisma.school.update({
      where: { id: schoolId },
      data: { isActive: (body as { toggleActive: boolean }).toggleActive },
      select: { id: true, name: true, isActive: true },
    });
    return NextResponse.json({
      success: true,
      message: school.isActive ? "School activated." : "School suspended.",
      school: { id: school.id, name: school.name },
    });
  }

  const parsed = updateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { success: false, message: parsed.error.issues[0]?.message ?? "Invalid input." },
      { status: 422 }
    );
  }
  const d = parsed.data;

  const school = await prisma.school.update({
    where: { id: schoolId },
    data: {
      name: d.name,
      level: d.level,
      zone: d.zone,
      district: d.district,
      tehsil: d.tehsil,
      headTeacher: d.headTeacher,
      phone: d.phone || null,
      email: d.email || null,
      currentAcademicYear: d.currentAcademicYear,
      isActive: d.isActive,
    },
  });
  return NextResponse.json({ success: true, school: { id: school.id, name: school.name } });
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
  const schoolId = Number(id);
  if (!Number.isInteger(schoolId)) {
    return NextResponse.json({ success: false, message: "Invalid school id." }, { status: 400 });
  }
  const existing = await prisma.school.findUnique({ where: { id: schoolId } });
  if (!existing) {
    return NextResponse.json({ success: false, message: "School not found." }, { status: 404 });
  }

  await prisma.school.delete({ where: { id: schoolId } });
  return NextResponse.json({ success: true });
}
