/**
 * SBA Portal
 * POST /api/admin/paper-controls — create a paper-generation permission
 * (the live "Paper Permissions" control). Super-admin only.
 */
import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getAdminSession } from "@/lib/auth";
import { paperControlSchema, paperControlToDb } from "@/lib/paperControl";

export async function POST(request: NextRequest) {
  const admin = await getAdminSession();
  if (!admin) {
    return NextResponse.json({ success: false, message: "Admin access required." }, { status: 401 });
  }
  const parsed = paperControlSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ success: false, message: parsed.error.issues[0]?.message ?? "Invalid input." }, { status: 422 });
  }
  let data;
  try {
    data = paperControlToDb(parsed.data);
  } catch (error) {
    return NextResponse.json({ success: false, message: (error as Error).message }, { status: 422 });
  }
  const [gradeCount, subjectCount] = await Promise.all([
    prisma.grade.count({ where: { id: { in: parsed.data.gradeIds } } }),
    prisma.subject.count({ where: { id: { in: parsed.data.subjectIds } } }),
  ]);
  if (gradeCount !== parsed.data.gradeIds.length || subjectCount !== parsed.data.subjectIds.length) {
    return NextResponse.json({ success: false, message: "One or more selected grades or subjects do not exist." }, { status: 422 });
  }
  const control = await prisma.paperControl.create({ data });
  return NextResponse.json({ success: true, message: "Paper permission created.", control: { id: control.id } });
}
