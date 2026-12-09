/**
 * SBA Portal — Community Project
 * PUT  /api/students/[id] — update a student.
 * DELETE /api/students/[id] — delete a student (school-scoped).
 */
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { getSession } from "@/lib/auth";

const updateSchema = z.object({
  student_name: z.string().trim().min(2).max(190),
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
  status: z.enum(["active", "promoted", "retained", "archived"]).optional(),
});

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ success: false, message: "Not authenticated." }, { status: 401 });
  }
  const { id } = await params;
  const studentId = Number(id);
  if (!Number.isInteger(studentId)) {
    return NextResponse.json({ success: false, message: "Invalid student id." }, { status: 400 });
  }

  // Ownership check: student must belong to this school
  const existing = await prisma.student.findFirst({
    where: { id: studentId, schoolId: session.schoolId },
  });
  if (!existing) {
    return NextResponse.json({ success: false, message: "Student not found." }, { status: 404 });
  }

  const body = await request.json().catch(() => null);
  const parsed = updateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { success: false, message: parsed.error.issues[0]?.message ?? "Invalid input." },
      { status: 422 }
    );
  }
  const d = parsed.data;

  const student = await prisma.student.update({
    where: { id: studentId },
    data: {
      studentName: d.student_name,
      fatherName: d.father_name || null,
      academicYear: d.academic_year,
      gradeId: d.grade_id,
      section: d.section || null,
      gender: d.gender || null,
      dateOfBirth: d.date_of_birth ? new Date(d.date_of_birth) : null,
      bForm: d.b_form || null,
      ...(d.status ? { status: d.status } : {}),
    },
  });
  return NextResponse.json({ success: true, student });
}

export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ success: false, message: "Not authenticated." }, { status: 401 });
  }
  const { id } = await params;
  const studentId = Number(id);
  if (!Number.isInteger(studentId)) {
    return NextResponse.json({ success: false, message: "Invalid student id." }, { status: 400 });
  }

  const existing = await prisma.student.findFirst({
    where: { id: studentId, schoolId: session.schoolId },
  });
  if (!existing) {
    return NextResponse.json({ success: false, message: "Student not found." }, { status: 404 });
  }

  await prisma.student.delete({ where: { id: studentId } });
  return NextResponse.json({ success: true });
}
