/**
 * SBA Portal — Community Project
 * POST /api/auth/forgot-password — record a password reset request.
 * Always answers the same way so the endpoint cannot be used to
 * enumerate registered emails. Wire a mail provider for delivery.
 */
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/db";

const schema = z.object({
  email: z.string().trim().email("Please enter a valid email address."),
});

export async function POST(request: NextRequest) {
  const body = await request.json().catch(() => null);
  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { success: false, message: parsed.error.issues[0]?.message },
      { status: 422 }
    );
  }

  const school = await prisma.school.findFirst({
    where: { email: parsed.data.email.toLowerCase() },
  });
  if (school) {
    // Community edition: log the request server-side.
    // Integrate a mail provider here (see README → Password reset emails).
    console.info(
      `[forgot-password] reset requested for EMIS ${school.emisCode} (${school.email})`
    );
  }

  return NextResponse.json({
    success: true,
    message: "If this email is registered, a password reset link has been sent.",
  });
}
