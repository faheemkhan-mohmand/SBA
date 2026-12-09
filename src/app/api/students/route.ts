/**
 * SBA Portal — Community Project
 * POST /api/students — create a student (auto Student ID: {EMIS}-C{grade}-{roll}).
 */
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { getSession } from "@/lib/auth";

const schema = z.object({
  student_name: z.string().trim().min(2, "Student name is required").max(190),
  father_name: z.string().trim().max(190).optional().or(z.literal("")),
  academic_year: z.string().regex(/^\d{4}-\d{2}$/),
  grade_id: z.coerce.number().int().positive(),
  section: z.string().trim().max(50).optional().or(z.literal("")),
  gender: z.enum(["Male", "Female", "Other", ""]).optional(),
  date_of_birth: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/)
    .optional()
    .or(z.literal("")),
  b_form: z.string().trim().max(30).optional().or(z.literal("")),
});

export async function POST(request: NextRequest) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ success: false, message: "Not authenticated." }, { status: 401 });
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
  const grade = await prisma.grade.findUnique({ where: { id: d.grade_id } });
  if (!grade) {
    return NextResponse.json(
      { success: false, message: "Selected grade does not exist." },
      { status: 422 }
    );
  }

  // Auto roll number within school + grade + academic year.
  // Retry a few times: concurrent submissions can race on the roll number
  // (unique studentCode) — re-count and retry with the next free roll.
  for (let attempt = 0; attempt < 5; attempt++) {
    const existingCount = await prisma.student.count({
      where: {
        schoolId: session.schoolId,
        gradeId: d.grade_id,
        academicYear: d.academic_year,
      },
    });
    const roll = existingCount + 1;
    const studentCode = `${session.emisCode}-C${grade.order}-${roll}`;

    try {
      const student = await prisma.student.create({
        data: {
          studentCode,
          studentName: d.student_name,
          fatherName: d.father_name || null,
          academicYear: d.academic_year,
          gradeId: d.grade_id,
          section: d.section || null,
          gender: d.gender || null,
          dateOfBirth: d.date_of_birth ? new Date(d.date_of_birth) : null,
          bForm: d.b_form || null,
          schoolId: session.schoolId,
        },
      });
      return NextResponse.json({ success: true, student });
    } catch (error) {
      const code =
        typeof error === "object" && error !== null && "code" in error
          ? String((error as { code?: unknown }).code)
          : "";
      if (code === "P2002") continue; // unique race on studentCode → retry
      console.error("create student", error);
      return NextResponse.json(
        { success: false, message: "Could not save the student. Is the Student ID already used?" },
        { status: 500 }
      );
    }
  }
  return NextResponse.json(
    { success: false, message: "Too many concurrent saves — please retry." },
    { status: 503 }
  );
}
