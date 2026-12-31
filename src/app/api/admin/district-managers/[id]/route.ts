/**
 * SBA Portal
 * PUT / DELETE /api/admin/district-managers/[id]
 * Password is only changed when a new value is supplied.
 */
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/db";
import { getAdminSession } from "@/lib/auth";
import { DISTRICT_SCOPED_ROLES, MANAGER_ROLES } from "@/lib/constants";

const roleValues = MANAGER_ROLES.map((r) => r.value) as [string, ...string[]];
const schema = z.object({
  name: z.string().trim().min(2, "Name is required").max(120),
  email: z.string().trim().toLowerCase().email("Enter a valid email address"),
  phone: z.string().trim().max(40).optional().or(z.literal("")),
  role: z.enum(roleValues),
  districtId: z.union([z.coerce.number().int().positive(), z.null()]).optional(),
  gender: z.enum(["Male", "Female"]).optional().or(z.literal("")),
  password: z.string().max(200).optional().or(z.literal("")),
});

export async function PUT(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const admin = await getAdminSession();
  if (!admin) return NextResponse.json({ success: false, message: "Admin access required." }, { status: 401 });
  const id = Number((await params).id);
  if (!Number.isInteger(id) || id <= 0) return NextResponse.json({ success: false, message: "Invalid role." }, { status: 400 });
  const existing = await prisma.districtManager.findUnique({ where: { id } });
  if (!existing) return NextResponse.json({ success: false, message: "Role not found." }, { status: 404 });
  const parsed = schema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ success: false, message: parsed.error.issues[0]?.message ?? "Invalid input." }, { status: 422 });
  const d = parsed.data;
  const needsDistrict = (DISTRICT_SCOPED_ROLES as readonly string[]).includes(d.role);
  if (needsDistrict && !d.districtId) {
    return NextResponse.json({ success: false, message: "District is required for district roles." }, { status: 422 });
  }
  if (d.districtId) {
    const district = await prisma.district.findUnique({ where: { id: d.districtId } });
    if (!district) return NextResponse.json({ success: false, message: "Selected district does not exist." }, { status: 422 });
  }
  const clash = await prisma.districtManager.findUnique({ where: { email: d.email } });
  if (clash && clash.id !== id) return NextResponse.json({ success: false, message: "Another role already uses this email address." }, { status: 422 });
  if (d.password && d.password.length < 6) {
    return NextResponse.json({ success: false, message: "Password must be at least 6 characters." }, { status: 422 });
  }
  await prisma.districtManager.update({
    where: { id },
    data: {
      name: d.name,
      email: d.email,
      phone: d.phone || null,
      role: d.role,
      districtId: d.districtId ?? null,
      gender: d.gender || null,
      ...(d.password ? { passwordHash: await bcrypt.hash(d.password, 12) } : {}),
    },
  });
  return NextResponse.json({ success: true, message: "Role updated." });
}

export async function DELETE(_request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const admin = await getAdminSession();
  if (!admin) return NextResponse.json({ success: false, message: "Admin access required." }, { status: 401 });
  const id = Number((await params).id);
  if (!Number.isInteger(id) || id <= 0) return NextResponse.json({ success: false, message: "Invalid role." }, { status: 400 });
  const existing = await prisma.districtManager.findUnique({ where: { id } });
  if (!existing) return NextResponse.json({ success: false, message: "Role not found." }, { status: 404 });
  await prisma.districtManager.delete({ where: { id } });
  return NextResponse.json({ success: true, message: "Role deleted." });
}
