/**
 * SBA Portal — Community Project
 * /api/admin/schools — POST create a school, GET list (admin console).
 * Creating a school is a super-admin action; the school then logs in
 * with its EMIS code + the password set here (changeable later).
 */
import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { getAdminSession } from "@/lib/auth";

const createSchema = z.object({
  emisCode: z.string().trim().regex(/^\d{1,12}$/, "EMIS code must be numeric"),
  password: z.string().min(6, "School password must be at least 6 characters"),
  name: z.string().trim().min(3).max(190),
  level: z.enum(["Primary", "Middle", "High"]),
  zone: z.enum(["Summer Zone", "Winter Zone"]),
  district: z.string().trim().min(2).max(120),
  tehsil: z.string().trim().min(2).max(120),
  headTeacher: z.string().trim().min(2).max(190),
  phone: z.string().trim().max(40).optional().or(z.literal("")),
  email: z.string().trim().toLowerCase().email().optional().or(z.literal("")),
  currentAcademicYear: z.string().regex(/^\d{4}-\d{2}$/),
});

async function requireAdmin() {
  const session = await getAdminSession();
  if (!session) return null;
  return session;
}

export async function POST(request: NextRequest) {
  const admin = await requireAdmin();
  if (!admin) {
    return NextResponse.json({ success: false, message: "Admin access required." }, { status: 401 });
  }

  const body = await request.json().catch(() => null);
  const parsed = createSchema.safeParse(body);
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
      { success: false, message: `EMIS code ${d.emisCode} is already registered.` },
      { status: 422 }
    );
  }

  const school = await prisma.school.create({
    data: {
      emisCode: d.emisCode,
      passwordHash: await bcrypt.hash(d.password, 12),
      name: d.name,
      level: d.level,
      zone: d.zone,
      district: d.district,
      tehsil: d.tehsil,
      headTeacher: d.headTeacher,
      phone: d.phone || null,
      email: d.email || null,
      currentAcademicYear: d.currentAcademicYear,
    },
    select: { id: true, name: true, emisCode: true },
  });

  return NextResponse.json({ success: true, school });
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
      createdAt: true, _count: { select: { students: true, results: true, papers: true } },
    },
  });
  return NextResponse.json({ success: true, schools });
}
