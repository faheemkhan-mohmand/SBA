/**
 * SBA Portal — Community Project
 * POST /api/promotions/[id]/undo — revert a promotion batch.
 */
import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getSession } from "@/lib/auth";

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

  const ids = JSON.parse(batch.studentIds) as number[];
  const students = await prisma.student.findMany({
    where: { id: { in: ids }, schoolId: session.schoolId },
  });

  for (const s of students) {
    await prisma.student.update({
      where: { id: s.id },
      data: {
        gradeId: batch.fromGradeId,
        academicYear: batch.fromYear,
        status: "active",
      },
    });
  }

  await prisma.promotionBatch.delete({ where: { id: batch.id } });

  return NextResponse.json({ success: true, reverted: students.length });
}
