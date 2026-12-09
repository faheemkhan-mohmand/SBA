/**
 * SBA Portal — Community Project
 * POST /api/auth/change-password — current + new + confirm password.
 */
import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { getSession } from "@/lib/auth";

const schema = z
  .object({
    current_password: z.string().min(4),
    password: z
      .string()
      .min(6, "New password must be at least 6 characters")
      .regex(/[A-Za-z]/, "Password must contain a letter")
      .regex(/\d/, "Password must contain a number"),
    password_confirmation: z.string(),
  })
  .refine((d) => d.password === d.password_confirmation, {
    message: "Password confirmation does not match.",
    path: ["password_confirmation"],
  });

export async function POST(request: NextRequest) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json(
      { success: false, message: "Not authenticated." },
      { status: 401 }
    );
  }

  const body = await request.json().catch(() => null);
  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        success: false,
        message: parsed.error.issues[0]?.message ?? "Invalid input.",
      },
      { status: 422 }
    );
  }

  const school = await prisma.school.findUnique({
    where: { id: session.schoolId },
  });
  if (!school) {
    return NextResponse.json(
      { success: false, message: "Account not found." },
      { status: 404 }
    );
  }

  const ok = await bcrypt.compare(
    parsed.data.current_password,
    school.passwordHash
  );
  if (!ok) {
    return NextResponse.json(
      { success: false, message: "Current password is incorrect." },
      { status: 422 }
    );
  }

  const newHash = await bcrypt.hash(parsed.data.password, 12);
  await prisma.school.update({
    where: { id: school.id },
    data: { passwordHash: newHash },
  });

  return NextResponse.json({
    success: true,
    message: "Password updated successfully.",
  });
}
