/**
 * SBA Portal — Community Project
 * POST /api/results/manual/students — list the grade's students with any
 * existing manual result for the selection (for prefill).
 */
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { getSession } from "@/lib/auth";

const schema = z.object({
  paper_type: z.enum(["formative", "semester"]),
  month: z.string().optional().or(z.literal("")),
  semester: z.string().optional().or(z.literal("")),
  grade_id: z.coerce.number().int().positive(),
  subject_id: z.coerce.number().int().positive(),
});

export async function POST(request: NextRequest) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ message: "Not authenticated." }, { status: 401 });
  }

  const body = await request.json().catch(() => null);
  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { message: parsed.error.issues[0]?.message ?? "Invalid selection." },
      { status: 422 }
    );
  }
  const { paper_type, month, semester, grade_id, subject_id } = parsed.data;
  const school = await prisma.school.findUnique({ where: { id: session.schoolId } });
  if (!school) {
    return NextResponse.json({ message: "School not found." }, { status: 404 });
  }
  const academicYear = school.currentAcademicYear;

  const students = await prisma.student.findMany({
    where: {
      schoolId: session.schoolId,
      gradeId: grade_id,
      academicYear,
      status: { in: ["active", "promoted"] },
    },
    orderBy: { id: "asc" },
  });

  const existingResults = await prisma.result.findMany({
    where: {
      schoolId: session.schoolId,
      gradeId: grade_id,
      subjectId: subject_id,
      paperType: paper_type,
      month: paper_type === "formative" ? (month || "") : "",
      semester: semester === "Fall" ? 2 : 1,
      academicYear,
    },
  });
  const existingByStudent = new Map(existingResults.map((r) => [r.studentId, r.obtainedMarks]));

  return NextResponse.json({
    students: students.map((s) => ({
      id: s.id,
      studentCode: s.studentCode,
      studentName: s.studentName,
      fatherName: s.fatherName,
      existing: existingByStudent.get(s.id) ?? null,
    })),
  });
}
