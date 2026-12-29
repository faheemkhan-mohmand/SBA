/**
 * SBA Portal — Community Project
 * POST /api/admin/change-password — super-admin self-service password
 * change (current + new + confirmation). Zod-validated, bcrypt-hashed.
 */
import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { getAdminSession } from "@/lib/auth";

const schema = z
  .object({
    current_password: z.string().min(6, "Enter your current password."),
    password: z
      .string()
      .min(8, "New password must be at least 8 characters")
      .regex(/[A-Za-z]/, "Password must contain a letter")
      .regex(/\d/, "Password must contain a number"),
    password_confirmation: z.string(),
  })
  .refine((d) => d.password === d.password_confirmation, {
    message: "New password and confirmation do not match.",
    path: ["password_confirmation"],
  });

export async function POST(request: NextRequest) {
  const admin = await getAdminSession();
  if (!admin) {
    return NextResponse.json({ success: false, message: "Admin access required." }, { status: 401 });
  }

  const body = await request.json().catch(() => null);
  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { success: false, message: parsed.error.issues[0]?.message ?? "Invalid input." },
      { status: 422 }
    );
  }
  const { current_password, password } = parsed.data;

  const row = await prisma.admin.findUnique({ where: { id: admin.adminId } });
  if (!row) {
    return NextResponse.json({ success: false, message: "Account not found." }, { status: 404 });
  }

  const ok = await bcrypt.compare(current_password, row.passwordHash);
  if (!ok) {
    return NextResponse.json(
      { success: false, message: "Current password is incorrect." },
      { status: 401 }
    );
  }

  if (await bcrypt.compare(password, row.passwordHash)) {
    return NextResponse.json(
      { success: false, message: "New password must be different from the current one." },
      { status: 422 }
    );
  }

  await prisma.admin.update({
    where: { id: row.id },
    data: { passwordHash: await bcrypt.hash(password, 12) },
  });

  return NextResponse.json({ success: true, message: "Password updated successfully." });
}
