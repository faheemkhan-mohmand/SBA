/**
 * SBA Portal
 * /api/admin/schools/[id] — PUT update a school profile (live fields),
 * quick toggle { toggleActive }, DELETE a school. Super-admin only.
 */
import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { getAdminSession } from "@/lib/auth";
import { SCHOOL_GENDERS, SCHOOL_LEVELS, SCHOOL_TYPES, ZONES } from "@/lib/constants";

const schoolUpdateSchema = z.object({
  emisCode: z.string().trim().regex(/^\d{1,12}$/, "EMIS code must be numeric"),
  name: z.string().trim().min(3, "School name is required").max(190),
  schoolType: z.enum(SCHOOL_TYPES).default("E&SED"),
  level: z.enum(SCHOOL_LEVELS),
  zone: z.enum(ZONES),
  districtId: z.coerce.number().int().positive("Select a district"),
  tehsilId: z.coerce.number().int().positive("Select a tehsil"),
  headTeacher: z.string().trim().min(2, "Head teacher name is required").max(190),
  headTeacherPhone: z.string().trim().max(40).optional().or(z.literal("")),
  email: z.string().trim().toLowerCase().email("Enter a valid email").optional().or(z.literal("")),
  numberOfTeachers: z.coerce.number().int().min(0).max(10000).default(0),
  gender: z.enum(SCHOOL_GENDERS),
  currentAcademicYear: z.string().trim().regex(/^\d{4}-\d{2}$/),
  isActive: z.boolean().optional(),
  password: z.string().max(200).optional().or(z.literal("")),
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
  if (!Number.isInteger(schoolId) || schoolId <= 0) {
    return NextResponse.json({ success: false, message: "Invalid school id." }, { status: 400 });
  }
  const existing = await prisma.school.findUnique({ where: { id: schoolId } });
  if (!existing) {
    return NextResponse.json({ success: false, message: "School not found." }, { status: 404 });
  }

  const body = await request.json().catch(() => null);

  // Quick toggle path: { toggleActive: boolean } — one-click suspend / activate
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

  const parsed = schoolUpdateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { success: false, message: parsed.error.issues[0]?.message ?? "Invalid input." },
      { status: 422 }
    );
  }
  const d = parsed.data;
  if (d.password && d.password.length < 6) {
    return NextResponse.json({ success: false, message: "Password must be at least 6 characters." }, { status: 422 });
  }
  const clash = await prisma.school.findUnique({ where: { emisCode: d.emisCode } });
  if (clash && clash.id !== schoolId) {
    return NextResponse.json({ success: false, message: "Another school already uses this EMIS code." }, { status: 422 });
  }
  const [district, tehsil] = await Promise.all([
    prisma.district.findUnique({ where: { id: d.districtId } }),
    prisma.tehsil.findUnique({ where: { id: d.tehsilId } }),
  ]);
  if (!district) {
    return NextResponse.json({ success: false, message: "Selected district does not exist." }, { status: 422 });
  }
  if (!tehsil || tehsil.districtId !== district.id) {
    return NextResponse.json({ success: false, message: "Selected tehsil does not belong to the selected district." }, { status: 422 });
  }

  const school = await prisma.school.update({
    where: { id: schoolId },
    data: {
      emisCode: d.emisCode,
      name: d.name,
      schoolType: d.schoolType,
      level: d.level,
      zone: d.zone,
      district: district.name,
      districtId: district.id,
      tehsil: tehsil.name,
      tehsilId: tehsil.id,
      headTeacher: d.headTeacher,
      headTeacherPhone: d.headTeacherPhone || null,
      phone: d.headTeacherPhone || null,
      email: d.email || null,
      numberOfTeachers: d.numberOfTeachers,
      gender: d.gender,
      currentAcademicYear: d.currentAcademicYear,
      isActive: d.isActive ?? existing.isActive,
      ...(d.password ? { passwordHash: await bcrypt.hash(d.password, 12) } : {}),
    },
  });
  return NextResponse.json({ success: true, message: "School saved.", school: { id: school.id, name: school.name } });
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
  if (!Number.isInteger(schoolId) || schoolId <= 0) {
    return NextResponse.json({ success: false, message: "Invalid school id." }, { status: 400 });
  }
  const existing = await prisma.school.findUnique({ where: { id: schoolId } });
  if (!existing) {
    return NextResponse.json({ success: false, message: "School not found." }, { status: 404 });
  }

  await prisma.school.delete({ where: { id: schoolId } });
  return NextResponse.json({ success: true, message: "School deleted." });
}
