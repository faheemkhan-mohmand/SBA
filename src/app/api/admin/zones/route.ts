/**
 * SBA Portal
 * PUT /api/admin/zones — save a zone's current academic year.
 * Changing the year opens promotion for the immediately preceding year
 * (stored as promotionYear) when that year exists in the academic years list.
 */
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { getAdminSession } from "@/lib/auth";
import { ZONES } from "@/lib/constants";
import { isValidYearLabel, previousYearLabel } from "@/lib/refdata";

const schema = z.object({
  zone: z.enum(ZONES),
  currentAcademicYear: z.string().trim().regex(/^\d{4}-\d{2}$/, "Use the YYYY-YY format"),
});

export async function PUT(request: NextRequest) {
  const admin = await getAdminSession();
  if (!admin) return NextResponse.json({ success: false, message: "Admin access required." }, { status: 401 });
  const parsed = schema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ success: false, message: parsed.error.issues[0]?.message ?? "Invalid input." }, { status: 422 });
  const { zone, currentAcademicYear } = parsed.data;
  if (!isValidYearLabel(currentAcademicYear)) {
    return NextResponse.json({ success: false, message: "Use a consecutive year label such as 2026-27." }, { status: 422 });
  }
  const yearRow = await prisma.academicYear.findUnique({ where: { label: currentAcademicYear } });
  if (!yearRow) {
    return NextResponse.json({ success: false, message: "Add this academic year first from \"Add Academic Year\"." }, { status: 422 });
  }
  const prev = previousYearLabel(currentAcademicYear);
  const prevRow = prev ? await prisma.academicYear.findUnique({ where: { label: prev } }) : null;
  const promotionYear = prevRow ? prev : null;

  const existing = await prisma.zoneSetting.findUnique({ where: { zone } });
  if (existing) {
    await prisma.zoneSetting.update({
      where: { zone },
      data: { currentAcademicYear, promotionYear, updatedBy: admin.name },
    });
  } else {
    await prisma.zoneSetting.create({
      data: { zone, currentAcademicYear, promotionYear, updatedBy: admin.name },
    });
  }
  return NextResponse.json({ success: true, message: zone + " year saved (" + currentAcademicYear + ")." });
}
