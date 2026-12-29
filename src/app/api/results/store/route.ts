/**
 * SBA Portal — Community Project
 * POST /api/results/store — save per-student per-question marks for a
 * generated paper (upsert: re-entering marks updates them).
 */
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { getSession } from "@/lib/auth";

const schema = z.object({
  paper_id: z.coerce.number().int().positive(),
  remarks_global: z.string().trim().max(500).optional().or(z.literal("")),
  student_ids: z.array(z.coerce.number().int().positive()),
  results: z.record(z.string(), z.record(z.string(), z.coerce.number().int().min(0))),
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
  const { paper_id, remarks_global, student_ids, results } = parsed.data;

  const paper = await prisma.paper.findFirst({
    where: { id: paper_id, schoolId: session.schoolId },
  });
  if (!paper) {
    return NextResponse.json({ success: false, message: "Paper not found." }, { status: 404 });
  }

  // Validate marks against each question's maximum
  const itemIds = JSON.parse(paper.itemIds) as number[];
  const items = await prisma.itemBankQuestion.findMany({
    where: { id: { in: itemIds } },
  });
  const maxById = new Map(items.map((i) => [i.id, i.marks]));

  // TENANCY GUARD: every student in the payload must belong to the caller's
  // school. Without this a school session could upsert results for another
  // school's students (cross-tenant write).
  const ownedStudents = await prisma.student.findMany({
    where: { id: { in: student_ids }, schoolId: session.schoolId },
    select: { id: true },
  });
  const ownedIds = new Set(ownedStudents.map((s) => s.id));
  const foreign = student_ids.filter((sid) => !ownedIds.has(sid));
  if (foreign.length > 0) {
    return NextResponse.json(
      { success: false, message: "One or more students do not belong to your school." },
      { status: 403 }
    );
  }

  for (const sid of student_ids) {
    const marks = results[String(sid)];
    if (!marks) continue;

    let obtained = 0;
    const valid: { itemId: number; marks: number }[] = [];
    for (const [itemIdStr, m] of Object.entries(marks)) {
      const itemId = Number(itemIdStr);
      const max = maxById.get(itemId);
      if (max === undefined) continue;
      if (m > max) {
        return NextResponse.json(
          {
            success: false,
            message: `Marks for a question exceed the maximum (${m} > ${max}).`,
          },
          { status: 422 }
        );
      }
      obtained += m;
      valid.push({ itemId, marks: m });
    }

    await prisma.result.upsert({
      where: {
        studentId_subjectId_semester_paperType_month_academicYear: {
          studentId: sid,
          subjectId: paper.subjectId,
          semester: paper.semester,
          paperType: paper.paperType,
          month: paper.month ?? "",
          academicYear: paper.academicYear,
        },
      },
      update: {
        totalMarks: paper.totalMarks,
        obtainedMarks: obtained,
        remarks: remarks_global || null,
        paperId: paper.id,
      },
      create: {
        studentId: sid,
        gradeId: paper.gradeId,
        subjectId: paper.subjectId,
        schoolId: session.schoolId,
        academicYear: paper.academicYear,
        semester: paper.semester,
        paperType: paper.paperType,
        month: paper.month ?? "",
        paperId: paper.id,
        totalMarks: paper.totalMarks,
        obtainedMarks: obtained,
        resultType: "auto",
        remarks: remarks_global || null,
      },
    });

    // Replace per-question details (idempotent re-entry)
    const student = await prisma.student.findUnique({ where: { id: sid } });
    if (student) {
      const resultRow = await prisma.result.findFirst({
        where: { studentId: sid, paperId: paper.id },
      });
      if (resultRow) {
        await prisma.resultItem.deleteMany({ where: { resultId: resultRow.id } });
        await prisma.resultItem.createMany({
          data: valid.map((v) => ({ resultId: resultRow.id, itemId: v.itemId, marks: v.marks })),
        });
      }
    }
  }

  return NextResponse.json({
    success: true,
    message: `Results saved for ${student_ids.length} student(s).`,
  });
}
