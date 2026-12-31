/**
 * SBA Portal
 * POST /api/admin/zones/academic-years — add a consecutive academic year
 * (e.g. 2027-28 after 2026-27).
 */
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { getAdminSession } from "@/lib/auth";
import { isValidYearLabel } from "@/lib/refdata";

const schema = z.object({ label: z.string().trim() });

export async function POST(request: NextRequest) {
  const admin = await getAdminSession();
  if (!admin) return NextResponse.json({ success: false, message: "Admin access required." }, { status: 401 });
  const parsed = schema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ success: false, message: "Enter an academic year label." }, { status: 422 });
  const label = parsed.data.label;
  if (!isValidYearLabel(label)) {
    return NextResponse.json({ success: false, message: "Use the YYYY-YY format with consecutive years, for example 2026-27." }, { status: 422 });
  }
  if (await prisma.academicYear.findUnique({ where: { label } })) {
    return NextResponse.json({ success: false, message: "This academic year already exists." }, { status: 422 });
  }
  const existing = await prisma.academicYear.findMany({ select: { label: true } });
  if (existing.length > 0) {
    const start = Number(label.slice(0, 4));
    const consecutive = existing.some((y) => Math.abs(Number(y.label.slice(0, 4)) - start) === 1);
    if (!consecutive) {
      return NextResponse.json({ success: false, message: "Academic years must be consecutive to the existing years." }, { status: 422 });
    }
  }
  const year = await prisma.academicYear.create({ data: { label } });
  return NextResponse.json({ success: true, message: "Academic year " + year.label + " added.", year: { id: year.id, label: year.label } });
}
