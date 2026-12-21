/**
 * SBA Portal — Community Project
 * PATCH /api/school/profile — school self-service profile editing.
 * A signed-in school may update its own contact/identity-adjacent data:
 * name, head teacher, phone, email, district, tehsil.
 * EMIS code, level, zone, academic year and status stay admin-controlled.
 * The session cookie is re-issued with the fresh school name.
 */
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { getSession, createSession } from "@/lib/auth";

const schema = z.object({
  name: z.string().trim().min(3, "School name must be at least 3 characters").max(190),
  headTeacher: z.string().trim().min(2, "Head teacher name is required").max(190),
  phone: z.string().trim().max(40).optional().or(z.literal("")),
  email: z
    .string()
    .trim()
    .toLowerCase()
    .email("Enter a valid email")
    .optional()
    .or(z.literal("")),
  district: z.string().trim().min(2, "District is required").max(120),
  tehsil: z.string().trim().min(2, "Tehsil is required").max(120),
});

export async function PATCH(request: NextRequest) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ success: false, message: "Not authenticated." }, { status: 401 });
  }

  const body = await request.json().catch(() => null);
  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { success: false, message: parsed.error.issues[0]?.message ?? "Invalid input." },
      { status: 422 }
    );
  }
  const d = parsed.data;

  const school = await prisma.school.update({
    where: { id: session.schoolId },
    data: {
      name: d.name,
      headTeacher: d.headTeacher,
      phone: d.phone || null,
      email: d.email || null,
      district: d.district,
      tehsil: d.tehsil,
    },
  });

  // Refresh the session cookie so the sidebar/header show the new name
  await createSession({
    schoolId: school.id,
    emisCode: school.emisCode,
    schoolName: school.name,
    district: school.district,
  });

  return NextResponse.json({ success: true, message: "School profile updated." });
}
