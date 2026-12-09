/**
 * SBA Portal — Community Project
 * /api/admin/paper-controls — POST create a paper-generation window
 * (type + grades + subjects + academic year). Super-admin only.
 */
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { getAdminSession } from "@/lib/auth";

const schema = z.object({
  paperType: z.enum(["formative", "semester"]),
  semester: z.union([z.literal(1), z.literal(2), z.null()]).optional(),
  academicYear: z.string().regex(/^\d{4}-\d{2}$/),
  gradeIds: z.array(z.coerce.number().int().positive()).min(1),
  subjectIds: z.array(z.coerce.number().int().positive()).min(1),
  zone: z.enum(["Summer Zone", "Winter Zone"]).optional().or(z.literal("")),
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
  const d = parsed.data;

  const control = await prisma.paperControl.create({
    data: {
      paperType: d.paperType,
      semester: d.semester ?? null,
      academicYear: d.academicYear,
      gradeIds: JSON.stringify(d.gradeIds),
      subjectIds: JSON.stringify(d.subjectIds),
      zone: d.zone || null,
    },
  });
  return NextResponse.json({ success: true, control: { id: control.id } });
}
