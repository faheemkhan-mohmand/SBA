/**
 * SBA Portal
 * POST /api/admin/paper-formats — create a paper format (question
 * distribution by difficulty / category for a grade+subject+type).
 * Totals are computed server-side; a new version number is assigned.
 */
import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getAdminSession } from "@/lib/auth";
import { paperFormatSchema, withTotals } from "@/lib/paperFormat";

export async function POST(request: NextRequest) {
  const admin = await getAdminSession();
  if (!admin) {
    return NextResponse.json({ success: false, message: "Admin access required." }, { status: 401 });
  }
  const parsed = paperFormatSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ success: false, message: parsed.error.issues[0]?.message ?? "Invalid input." }, { status: 422 });
  }
  const [grade, subject] = await Promise.all([
    prisma.grade.findUnique({ where: { id: parsed.data.gradeId }, select: { id: true } }),
    prisma.subject.findUnique({ where: { id: parsed.data.subjectId }, select: { id: true } }),
  ]);
  if (!grade || !subject) {
    return NextResponse.json({ success: false, message: "Selected grade or subject does not exist." }, { status: 422 });
  }
  const last = await prisma.paperFormat.findFirst({
    where: { gradeId: parsed.data.gradeId, subjectId: parsed.data.subjectId, paperType: parsed.data.paperType },
    orderBy: { version: "desc" },
    select: { version: true },
  });
  const version = (last?.version ?? 0) + 1;
  const format = await prisma.paperFormat.create({
    data: { ...withTotals(parsed.data), version },
  });
  return NextResponse.json({ success: true, message: "Paper format created (v" + format.version + ").", format: { id: format.id } });
}
