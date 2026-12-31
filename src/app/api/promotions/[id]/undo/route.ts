/**
 * SBA Portal
 * POST /api/promotions/[id]/undo — revert a batch exactly like the live
 * portal ("Results will not change"): the copies created in the target year
 * are removed (with any results recorded against them) and the source
 * records return to Active.
 */
import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getSession } from "@/lib/auth";
import { logEvent } from "@/lib/log";

/** Parse a batch's student list — plain ids (legacy) or "src:dst" pairs. */
function parsePairs(raw: string): { src: number; dst: number | null }[] {
  return (JSON.parse(raw) as (number | string)[]).map((v) => {
    if (typeof v === "number") return { src: v, dst: null };
    const [s, d] = String(v).split(":");
    return { src: Number(s), dst: d ? Number(d) : null };
  });
}

export async function POST(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ success: false, message: "Not authenticated." }, { status: 401 });
  }

  const { id } = await params;
  const batchId = Number(id);
  if (!Number.isInteger(batchId)) {
    return NextResponse.json({ success: false, message: "Invalid batch id." }, { status: 400 });
  }

  const batch = await prisma.promotionBatch.findFirst({
    where: { id: batchId, schoolId: session.schoolId },
  });
  if (!batch) {
    return NextResponse.json({ success: false, message: "Batch not found." }, { status: 404 });
  }

  const pairs = parsePairs(batch.studentIds);

  await prisma.$transaction(async (tx) => {
    for (const { src, dst } of pairs) {
      // Remove the copy created in the target year (results recorded against
      // the copy go with it — source-year results never change).
      if (dst) {
        await tx.result.deleteMany({ where: { studentId: dst, schoolId: session.schoolId } });
        await tx.student.deleteMany({ where: { id: dst, schoolId: session.schoolId } });
      }
      // Source record returns to Active in its original grade/year
      await tx.student.updateMany({
        where: { id: src, schoolId: session.schoolId },
        data: { gradeId: batch.fromGradeId, academicYear: batch.fromYear, status: "active" },
      });
    }
    await tx.promotionBatch.delete({ where: { id: batch.id } });
  });

  const school = await prisma.school.findUnique({ where: { id: session.schoolId }, select: { name: true, tehsil: true } });
  await logEvent({
    actionType: "promotion_undo",
    description: "Batch #" + batch.id + " undone by school #" + session.schoolId + ".",
    schoolId: session.schoolId,
    schoolName: school?.name ?? session.schoolName,
    tehsilName: school?.tehsil ?? null,
  });

  return NextResponse.json({ success: true, reverted: pairs.length });
}
