/**
 * SBA Portal
 * /api/admin/schools — POST create a school, GET list (admin console).
 * Mirrors the live "Add New School" fields: EMIS code, school name,
 * type, level, zone, district, tehsil, head teacher + phone, email,
 * password, number of teachers and school gender.
 */
import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { getAdminSession } from "@/lib/auth";
import { SCHOOL_GENDERS, SCHOOL_LEVELS, SCHOOL_TYPES, ZONES } from "@/lib/constants";
import { logEvent } from "@/lib/log";

const schoolCreateSchema = z.object({
  emisCode: z.string().trim().regex(/^\d{1,12}$/, "EMIS code must be numeric"),
  password: z.string().min(6, "School password must be at least 6 characters").max(200),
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
  currentAcademicYear: z.string().trim().regex(/^\d{4}-\d{2}$/).optional(),
});

async function requireAdmin() {
  const session = await getAdminSession();
  return session;
}

export async function POST(request: NextRequest) {
  const admin = await requireAdmin();
  if (!admin) {
    return NextResponse.json({ success: false, message: "Admin access required." }, { status: 401 });
  }

  const body = await request.json().catch(() => null);
  const parsed = schoolCreateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { success: false, message: parsed.error.issues[0]?.message ?? "Invalid input." },
      { status: 422 }
    );
  }
  const d = parsed.data;

  const exists = await prisma.school.findUnique({ where: { emisCode: d.emisCode } });
  if (exists) {
    return NextResponse.json(
      { success: false, message: "EMIS code " + d.emisCode + " is already registered." },
      { status: 422 }
    );
  }
  const [district, tehsil, zoneSetting] = await Promise.all([
    prisma.district.findUnique({ where: { id: d.districtId } }),
    prisma.tehsil.findUnique({ where: { id: d.tehsilId } }),
    prisma.zoneSetting.findUnique({ where: { zone: d.zone } }),
  ]);
  if (!district) {
    return NextResponse.json({ success: false, message: "Selected district does not exist." }, { status: 422 });
  }
  if (!tehsil || tehsil.districtId !== district.id) {
    return NextResponse.json({ success: false, message: "Selected tehsil does not belong to the selected district." }, { status: 422 });
  }

  const school = await prisma.school.create({
    data: {
      emisCode: d.emisCode,
      passwordHash: await bcrypt.hash(d.password, 12),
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
      currentAcademicYear: d.currentAcademicYear || zoneSetting?.currentAcademicYear || "2026-27",
    },
    select: { id: true, name: true, emisCode: true, tehsil: true },
  });
  await logEvent({
    actionType: "school_registered",
    description: "New institution added to the system",
    schoolId: school.id,
    schoolName: school.name,
    tehsilName: school.tehsil,
  });

  return NextResponse.json({ success: true, message: "School created.", school });
}

export async function GET() {
  const admin = await requireAdmin();
  if (!admin) {
    return NextResponse.json({ success: false, message: "Admin access required." }, { status: 401 });
  }
  const schools = await prisma.school.findMany({
    orderBy: { createdAt: "desc" },
    select: {
      id: true, emisCode: true, name: true, level: true, district: true,
      tehsil: true, zone: true, isActive: true, currentAcademicYear: true,
      schoolType: true, gender: true, createdAt: true,
      _count: { select: { students: true, results: true, papers: true } },
    },
  });
  return NextResponse.json({ success: true, schools });
}
