/**
 * SBA Portal — Community Project
 * POST /api/admin/schools/[id]/reset-password — super-admin sets a new
 * school login password.
 */
import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { getAdminSession } from "@/lib/auth";

const schema = z.object({
  password: z.string().min(6, "New password must be at least 6 characters"),
});

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const admin = await getAdminSession();
  if (!admin) {
    return NextResponse.json({ success: false, message: "Admin access required." }, { status: 401 });
  }
  const { id } = await params;
  const schoolId = Number(id);
  if (!Number.isInteger(schoolId)) {
    return NextResponse.json({ success: false, message: "Invalid school id." }, { status: 400 });
  }

  const body = await request.json().catch(() => null);
  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { success: false, message: parsed.error.issues[0]?.message },
      { status: 422 }
    );
  }

  const school = await prisma.school.findUnique({ where: { id: schoolId } });
  if (!school) {
    return NextResponse.json({ success: false, message: "School not found." }, { status: 404 });
  }

  await prisma.school.update({
    where: { id: schoolId },
    data: { passwordHash: await bcrypt.hash(parsed.data.password, 12) },
  });

  return NextResponse.json({ success: true, message: "School password reset." });
}
