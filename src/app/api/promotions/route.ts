/**
 * SBA Portal — Community Project
 * POST /api/promotions — promote students (single or bulk) to the next
 * grade + academic year. POST /api/promotions/[id]/undo — revert a batch.
 */
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { getSession } from "@/lib/auth";

const schema = z.object({
  mode: z.enum(["single", "bulk"]),
  student_ids: z.array(z.coerce.number().int().positive()).min(1),
  source_year: z.string().regex(/^\d{4}-\d{2}$/),
  grade_id: z.coerce.number().int().positive().optional(),
  confirm_without_results: z.boolean().optional(),
  remark: z.string().trim().max(500).optional(),
});

function nextYear(year: string): string {
  const [a, b] = year.split("-").map(Number);
  return `${a + 1}-${String(b + 1).padStart(2, "0")}`;
}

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
  const { mode, student_ids, source_year, confirm_without_results, remark } = parsed.data;

  const students = await prisma.student.findMany({
    where: { id: { in: student_ids }, schoolId: session.schoolId },
    include: { grade: true, results: { select: { id: true } } },
  });
  if (students.length === 0) {
    return NextResponse.json({ success: false, message: "No students selected." }, { status: 422 });
  }

  // Guard: promoting without results needs explicit confirmation
  const noResults = students.filter((s) => s.results.length === 0);
  if (noResults.length > 0 && !confirm_without_results) {
    return NextResponse.json(
      {
        success: false,
        message: `${noResults.length} student(s) have no recorded results. Tick "I confirm this action without results" to promote anyway.`,
      },
      { status: 422 }
    );
  }

  const targetYear = nextYear(source_year);

  // Promote each student to the next grade order (cap at Grade-8)
  let fromGradeId = 0;
  let toGradeId = 0;
  for (const s of students) {
    const nextGrade = await prisma.grade.findFirst({
      where: { order: s.grade.order + 1 },
    });
    if (!nextGrade) {
      return NextResponse.json(
        {
          success: false,
          message: `${s.studentName} is already in the final grade (${s.grade.name}) and cannot be promoted further. Use archive instead.`,
        },
        { status: 422 }
      );
    }
    fromGradeId = s.gradeId;
    toGradeId = nextGrade.id;
    await prisma.student.update({
      where: { id: s.id },
      data: {
        gradeId: nextGrade.id,
        academicYear: targetYear,
        status: "promoted",
      },
    });
  }

  const batch = await prisma.promotionBatch.create({
    data: {
      schoolId: session.schoolId,
      studentIds: JSON.stringify(students.map((s) => s.id)),
      fromGradeId,
      toGradeId,
      fromYear: source_year,
      toYear: targetYear,
      remark: remark || null,
    },
  });

  return NextResponse.json({
    success: true,
    mode,
    batch_id: batch.id,
    promoted: students.length,
    to_year: targetYear,
  });
}
