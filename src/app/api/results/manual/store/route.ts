/**
 * SBA Portal
 * POST /api/results/manual/store — save manual results (obtained marks
 * per student for the selected assessment).
 */
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { getSession } from "@/lib/auth";
import { logEvent } from "@/lib/log";

const schema = z.object({
  paper_type: z.enum(["formative", "semester"]),
  month: z.string().optional().or(z.literal("")),
  semester: z.string().optional().or(z.literal("")),
  grade_id: z.coerce.number().int().positive(),
  subject_id: z.coerce.number().int().positive(),
  total_marks: z.coerce.number().int().min(1).max(1000),
  obtained_marks: z.record(z.string(), z.coerce.number().int().min(0)),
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
      { success: false, message: parsed.error.issues[0]?.message ?? "Invalid payload." },
      { status: 422 }
    );
  }
  const { paper_type, month, semester, grade_id, subject_id, total_marks, obtained_marks } =
    parsed.data;
  const school = await prisma.school.findUnique({ where: { id: session.schoolId } });
  if (!school) {
    return NextResponse.json({ success: false, message: "School not found." }, { status: 404 });
  }
  const academicYear = school.currentAcademicYear;
  const semesterInt = semester === "Fall" ? 2 : 1;

  const students = await prisma.student.findMany({
    where: {
      id: { in: Object.keys(obtained_marks).map(Number) },
      schoolId: session.schoolId,
    },
  });
  if (students.length === 0) {
    return NextResponse.json(
      { success: false, message: "No students with marks in the payload." },
      { status: 422 }
    );
  }

  for (const s of students) {
    const obtained = obtained_marks[String(s.id)] ?? 0;
    if (obtained > total_marks) {
      return NextResponse.json(
        {
          success: false,
          message: `${s.studentName}: obtained marks (${obtained}) exceed total marks (${total_marks}).`,
        },
        { status: 422 }
      );
    }

    await prisma.result.upsert({
      where: {
        studentId_subjectId_semester_paperType_month_academicYear: {
          studentId: s.id,
          subjectId: subject_id,
          semester: semesterInt,
          paperType: paper_type,
          month: paper_type === "formative" ? (month || "") : "",
          academicYear,
        },
      },
      update: {
        gradeId: grade_id,
        totalMarks: total_marks,
        obtainedMarks: obtained,
        resultType: "manual",
      },
      create: {
        studentId: s.id,
        gradeId: grade_id,
        subjectId: subject_id,
        schoolId: session.schoolId,
        academicYear,
        semester: semesterInt,
        paperType: paper_type,
        month: paper_type === "formative" ? (month || "") : "",
        totalMarks: total_marks,
        obtainedMarks: obtained,
        resultType: "manual",
      },
    });
  }

  await logEvent({
    actionType: "results_recorded",
    description: "Manual results recorded (" + (paper_type === "formative" ? month || "Formative" : semester || "Semester") + ") for " + students.length + " student(s).",
    schoolId: school.id,
    schoolName: school.name,
    tehsilName: school.tehsil,
  });

  return NextResponse.json({
    success: true,
    message: `Manual results saved for ${students.length} student(s).`,
  });
}
