/**
 * SBA Portal
 * POST /api/promotions — promote or archive students (single or bulk),
 * replicating the live portal's flow:
 *  - promote: the source record stays in the previous year (status
 *    "promoted", visible in the list with Undo) and a NEW student record
 *    is created in the current year + next grade;
 *  - archive: the source record is marked "archived" (no copy);
 *  - undo: removes the copies / restores the source records.
 * POST /api/promotions/[id]/undo — revert a whole batch.
 */
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { getSession } from "@/lib/auth";
import { prevYear } from "@/lib/years";
import { logEvent } from "@/lib/log";

const schema = z.object({
  mode: z.enum(["single", "bulk"]),
  action: z.enum(["promote", "archive"]).default("promote"),
  student_ids: z.array(z.coerce.number().int().positive()).min(1),
  grade_id: z.coerce.number().int().positive().optional(),
  confirm_without_results: z.boolean().optional(),
  remark: z.string().trim().max(500).optional(),
});

/** Parse a batch's student list — plain ids (legacy) or "src:dst" pairs. */
function parsePairs(raw: string): { src: number; dst: number | null }[] {
  return (JSON.parse(raw) as (number | string)[]).map((v) => {
    if (typeof v === "number") return { src: v, dst: null };
    const [s, d] = String(v).split(":");
    return { src: Number(s), dst: d ? Number(d) : null };
  });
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
  const { mode, action, student_ids, confirm_without_results, remark } = parsed.data;

  const school = await prisma.school.findUnique({ where: { id: session.schoolId } });
  if (!school) {
    return NextResponse.json({ success: false, message: "School not found." }, { status: 401 });
  }

  const sourceYear = prevYear(school.currentAcademicYear);
  const targetYear = school.currentAcademicYear;

  // Only still-selectable source-year students of this school may be processed
  const students = await prisma.student.findMany({
    where: {
      id: { in: student_ids },
      schoolId: session.schoolId,
      academicYear: sourceYear,
      status: "active",
    },
    include: { grade: true, results: { select: { id: true } } },
  });
  if (students.length === 0) {
    return NextResponse.json(
      { success: false, message: "No selectable students found for this action." },
      { status: 422 }
    );
  }

  // Guard: processing without results needs explicit confirmation
  const noResults = students.filter((s) => s.results.length === 0);
  if (noResults.length > 0 && !confirm_without_results) {
    return NextResponse.json(
      {
        success: false,
        message: `${noResults.length} student(s) have no recorded results. Tick "I confirm this action without results" to continue.`,
      },
      { status: 422 }
    );
  }

  const pairs: string[] = [];
  let fromGradeId = students[0].gradeId;
  let toGradeId = students[0].gradeId;
  let batchId = 0;

  // Whole batch succeeds or fails together
  await prisma.$transaction(async (tx) => {
    for (const s of students) {
      fromGradeId = s.gradeId;

      if (action === "promote") {
        const nextGrade = await tx.grade.findFirst({
          where: { order: s.grade.order + 1 },
        });
        if (!nextGrade) {
          throw new Error(
            `${s.studentName} is already in the final grade (${s.grade.name}) and cannot be promoted further. Use archive instead.`
          );
        }
        toGradeId = nextGrade.id;

        // New record in the target year + next grade (live-portal copy flow)
        const existingCount = await tx.student.count({
          where: {
            schoolId: session.schoolId,
            gradeId: nextGrade.id,
            academicYear: targetYear,
          },
        });
        for (let attempt = 0; attempt < 10; attempt++) {
          const roll = existingCount + 1 + attempt;
          try {
            const copy = await tx.student.create({
              data: {
                studentCode: `${school.emisCode}-C${nextGrade.order}-${roll}`,
                studentName: s.studentName,
                fatherName: s.fatherName,
                academicYear: targetYear,
                gradeId: nextGrade.id,
                section: s.section,
                gender: s.gender,
                dateOfBirth: s.dateOfBirth,
                bForm: s.bForm,
                status: "active",
                schoolId: session.schoolId,
              },
            });
            pairs.push(`${s.id}:${copy.id}`);
            break;
          } catch (error) {
            const code =
              typeof error === "object" && error !== null && "code" in error
                ? String((error as { code?: unknown }).code)
                : "";
            if (code === "P2002" && attempt === 9) throw error; // keep retrying rolls
          }
        }
        await tx.student.update({
          where: { id: s.id },
          data: { status: "promoted" },
        });
      } else {
        // Archive: keep grade/year, mark archived (recoverable by undo)
        await tx.student.update({
          where: { id: s.id },
          data: { status: "archived" },
        });
        pairs.push(`${s.id}:0`);
      }
    }

    const batch = await tx.promotionBatch.create({
      data: {
        schoolId: session.schoolId,
        studentIds: JSON.stringify(pairs),
        fromGradeId,
        toGradeId,
        fromYear: sourceYear,
        toYear: targetYear,
        remark: remark || null,
      },
      select: { id: true },
    });
    batchId = batch.id;
  });

  const promotedCount = action === "promote" ? students.length : 0;
  const archivedCount = action === "archive" ? students.length : 0;
  await logEvent({
    actionType: "student_promotion",
    description: "Batch #" + batchId + ": " + students.length + " considered, " + promotedCount + " promoted, 0 retained, " + archivedCount + " archived, 0 skipped.",
    schoolId: school.id,
    schoolName: school.name,
    tehsilName: school.tehsil,
  });

  return NextResponse.json({
    success: true,
    mode,
    action,
    processed: students.length,
    to_year: targetYear,
  });
}
