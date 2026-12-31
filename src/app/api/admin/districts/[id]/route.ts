import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { getAdminSession } from "@/lib/auth";

const schema = z.object({ name: z.string().trim().min(2, "District name is required").max(120) });

export async function PUT(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const admin = await getAdminSession();
  if (!admin) return NextResponse.json({ success: false, message: "Admin access required." }, { status: 401 });
  const id = Number((await params).id);
  if (!Number.isInteger(id) || id <= 0) return NextResponse.json({ success: false, message: "Invalid district." }, { status: 400 });
  const existing = await prisma.district.findUnique({ where: { id } });
  if (!existing) return NextResponse.json({ success: false, message: "District not found." }, { status: 404 });
  const parsed = schema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ success: false, message: parsed.error.issues[0]?.message ?? "Invalid input." }, { status: 422 });
  const name = parsed.data.name.toUpperCase();
  const clash = await prisma.district.findUnique({ where: { name } });
  if (clash && clash.id !== id) return NextResponse.json({ success: false, message: "Another district already uses this name." }, { status: 422 });
  // Keep the denormalised school.district name in sync (single transaction)
  await prisma.$transaction([
    prisma.district.update({ where: { id }, data: { name } }),
    prisma.school.updateMany({ where: { districtId: id }, data: { district: name } }),
  ]);
  return NextResponse.json({ success: true, message: "District updated." });
}

export async function DELETE(_request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const admin = await getAdminSession();
  if (!admin) return NextResponse.json({ success: false, message: "Admin access required." }, { status: 401 });
  const id = Number((await params).id);
  if (!Number.isInteger(id) || id <= 0) return NextResponse.json({ success: false, message: "Invalid district." }, { status: 400 });
  const existing = await prisma.district.findUnique({
    where: { id },
    include: { _count: { select: { tehsils: true, schools: true, managers: true } } },
  });
  if (!existing) return NextResponse.json({ success: false, message: "District not found." }, { status: 404 });
  if (existing._count.tehsils > 0 || existing._count.schools > 0) {
    return NextResponse.json(
      { success: false, message: "This district has tehsils or schools assigned. Move or delete them first." },
      { status: 409 }
    );
  }
  // Detach district managers (their district is optional) before removing the district
  if (existing._count.managers > 0) {
    await prisma.$transaction([
      prisma.districtManager.updateMany({ where: { districtId: id }, data: { districtId: null } }),
      prisma.district.delete({ where: { id } }),
    ]);
  } else {
    await prisma.district.delete({ where: { id } });
  }
  return NextResponse.json({ success: true, message: "District deleted." });
}
