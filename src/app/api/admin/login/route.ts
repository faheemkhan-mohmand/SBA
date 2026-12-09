/**
 * SBA Portal — Community Project
 * POST /api/admin/login — super-admin email + password sign-in.
 */
import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { createAdminSession } from "@/lib/auth";
import { allow, reset as resetRate } from "@/lib/rateLimit";

const schema = z.object({
  email: z.string().trim().toLowerCase().email(),
  password: z.string().min(6),
});

export async function POST(request: NextRequest) {
  // Brute-force protection: 10 attempts per 5 minutes per IP
  if (!allow(request, "admin-login")) {
    return NextResponse.json(
      {
        success: false,
        message: "Too many login attempts. Please try again in a few minutes.",
      },
      { status: 429 }
    );
  }

  const body = await request.json().catch(() => null);
  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { success: false, message: "Enter a valid email and password." },
      { status: 422 }
    );
  }

  const admin = await prisma.admin.findUnique({ where: { email: parsed.data.email } });

  // Always run a bcrypt compare to avoid user enumeration timing
  const hash =
    admin?.passwordHash ??
    "$2a$12$invalidinvalidinvalidinvalidinvalidinvalidinvalidinvalidinvalidin";
  const valid = await bcrypt.compare(parsed.data.password, hash);

  if (!admin || !valid) {
    return NextResponse.json(
      { success: false, message: "These credentials do not match our records." },
      { status: 401 }
    );
  }

  await createAdminSession({
    adminId: admin.id,
    email: admin.email,
    name: admin.name,
  });
  resetRate(request, "admin-login");

  return NextResponse.json({ success: true, redirect: "/admin" });
}
