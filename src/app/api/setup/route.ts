/**
 * SBA Portal — Community Project
 * POST /api/setup — first-run bootstrap. Only works while NO admin
 * exists. Creates the super-admin account, the first school and the
 * reference data (grades, subjects, paper windows). The app ships with
 * no built-in accounts or data.
 */
import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { ensureReferenceData } from "@/lib/reference";
import { seedStarterBank } from "@/lib/seedBank";
import { createAdminSession } from "@/lib/auth";

const schema = z.object({
  admin: z.object({
    name: z.string().trim().min(2, "Admin name is required").max(120),
    email: z.string().trim().toLowerCase().email("A valid admin email is required"),
    password: z
      .string()
      .min(8, "Admin password must be at least 8 characters")
      .regex(/[A-Za-z]/, "Password must contain a letter")
      .regex(/\d/, "Password must contain a number"),
  }),
  school: z.object({
    emisCode: z.string().trim().regex(/^\d{1,12}$/, "EMIS code must be numeric"),
    password: z.string().min(6, "School password must be at least 6 characters"),
    name: z.string().trim().min(3, "School name is required").max(190),
    level: z.enum(["Primary", "Middle", "High"]),
    zone: z.enum(["Summer Zone", "Winter Zone"]),
    district: z.string().trim().min(2).max(120),
    tehsil: z.string().trim().min(2).max(120),
    headTeacher: z.string().trim().min(2).max(190),
    phone: z.string().trim().max(40).optional().or(z.literal("")),
    email: z.string().trim().toLowerCase().email().optional().or(z.literal("")),
    currentAcademicYear: z.string().regex(/^\d{4}-\d{2}$/),
  }),
});

export async function POST(request: NextRequest) {
  const adminCount = await prisma.admin.count();
  if (adminCount > 0) {
    return NextResponse.json(
      { success: false, message: "Setup already completed. Sign in instead." },
      { status: 403 }
    );
  }

  const body = await request.json().catch(() => null);
  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { success: false, message: parsed.error.issues[0]?.message ?? "Invalid input." },
      { status: 422 }
    );
  }
  const { admin, school } = parsed.data;

  // Reference data (grades, subjects, paper windows) for the chosen year
  await ensureReferenceData(school.currentAcademicYear);

  // Starter item bank (editable/deletable from the admin console) so paper
  // generation is fully usable immediately after setup.
  const bankCount = await seedStarterBank();

  const existingSchool = await prisma.school.findUnique({ where: { emisCode: school.emisCode } });
  if (existingSchool) {
    return NextResponse.json(
      { success: false, message: `EMIS code ${school.emisCode} is already registered.` },
      { status: 422 }
    );
  }

  const [adminHash, schoolHash] = await Promise.all([
    bcrypt.hash(admin.password, 12),
    bcrypt.hash(school.password, 12),
  ]);

  // Atomic: both accounts are created together or not at all, so a failure
  // can never leave a half-configured platform that blocks re-running setup.
  const { createdSchool, createdAdmin } = await prisma.$transaction(async (tx) => {
    const createdSchool = await tx.school.create({
      data: {
        emisCode: school.emisCode,
        passwordHash: schoolHash,
        name: school.name,
        level: school.level,
        zone: school.zone,
        district: school.district,
        tehsil: school.tehsil,
        headTeacher: school.headTeacher,
        phone: school.phone || null,
        email: school.email || null,
        currentAcademicYear: school.currentAcademicYear,
      },
    });
    const createdAdmin = await tx.admin.create({
      data: {
        email: admin.email,
        passwordHash: adminHash,
        name: admin.name,
      },
    });
    return { createdSchool, createdAdmin };
  });

  await createAdminSession({
    adminId: createdAdmin.id,
    email: createdAdmin.email,
    name: createdAdmin.name,
  });

  return NextResponse.json({
    success: true,
    message:
      `Setup complete. School ${createdSchool.name} (EMIS ${createdSchool.emisCode}) registered.` +
      (bankCount > 0 ? ` ${bankCount} starter item-bank questions installed (editable in the admin console).` : ""),
    redirect: "/admin",
  });
}
