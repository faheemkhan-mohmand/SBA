import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { getAdminSession } from "@/lib/auth";

const schema = z.object({ name: z.string().trim().min(2, "Grade name is required").max(60) });

export async function POST(request: NextRequest) {
  const admin = await getAdminSession();
  if (!admin) return NextResponse.json({ success: false, message: "Admin access required." }, { status: 401 });
  const parsed = schema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ success: false, message: parsed.error.issues[0]?.message ?? "Invalid input." }, { status: 422 });
  const name = parsed.data.name;
  if (await prisma.grade.findUnique({ where: { name } })) {
    return NextResponse.json({ success: false, message: "This grade already exists." }, { status: 422 });
  }
  const last = await prisma.grade.findFirst({ orderBy: { order: "desc" }, select: { order: true } });
  const grade = await prisma.grade.create({ data: { name, order: (last?.order ?? 0) + 1 } });
  return NextResponse.json({ success: true, message: "Grade added.", grade: { id: grade.id, name: grade.name } });
}
