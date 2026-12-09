/**
 * SBA Portal — Community Project
 * POST /api/results/fetch-paper — replica of the original AJAX endpoint:
 * returns the generated paper, its questions, the grade's students and
 * any already-entered marks.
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
    return NextResponse.json({ error: "Not authenticated." }, { status: 401 });
  }

  const body = await request.json().catch(() => null);
  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid selection." },
      { status: 422 }
    );
  }
  const { paper_type, month, semester, grade_id, subject_id } = parsed.data;
  const school = await prisma.school.findUnique({ where: { id: session.schoolId } });
  if (!school) {
    return NextResponse.json({ error: "School not found." }, { status: 404 });
  }
  const academicYear = school.currentAcademicYear;

  // Latest generated paper matching the selection
  const paper = await prisma.paper.findFirst({
    where: {
      schoolId: session.schoolId,
      gradeId: grade_id,
      subjectId: subject_id,
      paperType: paper_type,
      academicYear,
      ...(paper_type === "formative" ? { month: month || "" } : { month: "" }),
      ...(paper_type === "semester" ? { semester: semester === "Fall" ? 2 : 1 } : {}),
    },
    include: { grade: true, subject: true },
    orderBy: { createdAt: "desc" },
  });

  if (!paper) {
    return NextResponse.json(
      {
        error:
          "No generated paper found for this selection. Generate the paper first from the Generate Papers screen.",
      },
      { status: 404 }
    );
  }

  const itemIds = JSON.parse(paper.itemIds) as number[];
  const items = await prisma.itemBankQuestion.findMany({
    where: { id: { in: itemIds } },
  });
  const order = { MCQ: 0, RRQ: 1, ERQ: 2 } as Record<string, number>;
  const questions = items
    .sort((a, b) => (order[a.type] ?? 9) - (order[b.type] ?? 9))
    .map((q) => ({
      id: q.id,
      item_description: q.questionEn, // Urdu rendering handled client-side
      description: q.questionEn,
      total_marks: q.marks,
    }));

  const students = await prisma.student.findMany({
    where: {
      schoolId: session.schoolId,
      gradeId: grade_id,
      academicYear,
      status: { in: ["active", "promoted"] },
    },
    select: { id: true, studentName: true, fatherName: true },
    orderBy: { id: "asc" },
  });

  // Already-entered marks for this paper
  const existingResults = await prisma.result.findMany({
    where: { paperId: paper.id, schoolId: session.schoolId },
    include: { details: true },
  });
  const existing: Record<string, Record<string, number>> = {};
  for (const r of existingResults) {
    existing[String(r.studentId)] = {};
    for (const d of r.details) {
      existing[String(r.studentId)][String(d.itemId)] = d.marks;
    }
  }

  return NextResponse.json({
    paper: {
      id: paper.id,
      grade: paper.grade.name,
      subject: paper.subject.name,
      paper_type: paper.paperType,
      total_marks: paper.totalMarks,
    },
    questions,
    students: students.map((s) => ({
      id: s.id,
      student_name: s.studentName,
      father_name: s.fatherName ?? "—",
    })),
    existing,
  });
}
