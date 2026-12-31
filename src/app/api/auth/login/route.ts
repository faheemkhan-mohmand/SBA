/**
 * SBA Portal
 * POST /api/auth/login — EMIS code + password authentication.
 */
import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { createSession } from "@/lib/auth";
import { allow, reset as resetRate, allowKey, resetKey } from "@/lib/rateLimit";
import { logEvent } from "@/lib/log";

const loginSchema = z.object({
  emis_code: z
    .string()
    .trim()
    .regex(/^\d{1,12}$/, "EMIS code must be numeric"),
  password: z.string().min(4, "Password must be at least 4 characters"),
});

export async function POST(request: NextRequest) {
  try {
    // Brute-force protection: 10 attempts per 5 minutes per IP
    if (!allow(request, "school-login")) {
      return NextResponse.json(
        {
          success: false,
          message: "Too many login attempts. Please try again in a few minutes.",
        },
        { status: 429 }
      );
    }

    const body = await request.json().catch(() => null);
    if (!body) {
      return NextResponse.json(
        { success: false, message: "Invalid request body." },
        { status: 400 }
      );
    }

    const parsed = loginSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          success: false,
          message: "Please provide a valid EMIS code and password.",
        },
        { status: 422 }
      );
    }

    // Per-account lockout: 5 failures per EMIS code per 15 minutes
    // cannot be bypassed by rotating X-Forwarded-For (defense in depth
    // on top of the per-IP bucket above).
    if (!allowKey("school-emis:" + parsed.data.emis_code, 5)) {
      return NextResponse.json(
        {
          success: false,
          message: "Too many failed attempts for this EMIS code. Try again in 15 minutes.",
        },
        { status: 429 }
      );
    }

    const school = await prisma.school.findUnique({
      where: { emisCode: parsed.data.emis_code },
    });

    // Constant-time-ish: always run a bcrypt compare even when user missing
    const hash =
      school?.passwordHash ?? "$2a$10$invalidinvalidinvalidinvalidinvalidinvalidinvalidinva";
    const valid = await bcrypt.compare(parsed.data.password, hash);

    if (!school || !valid || !school.isActive) {
      return NextResponse.json(
        {
          success: false,
          message: "These credentials do not match our records.",
        },
        { status: 401 }
      );
    }

    await createSession({
      schoolId: school.id,
      emisCode: school.emisCode,
      schoolName: school.name,
      district: school.district,
    });
    resetRate(request, "school-login");
    resetKey("school-emis:" + parsed.data.emis_code);
    await logEvent({
      actionType: "login",
      description: "School logged in",
      schoolId: school.id,
      schoolName: school.name,
      tehsilName: school.tehsil,
    });

    return NextResponse.json({ success: true, redirect: "/school/dashboard" });
  } catch (error) {
    console.error("login error", error);
    return NextResponse.json(
      { success: false, message: "Something went wrong. Please try again." },
      { status: 500 }
    );
  }
}
