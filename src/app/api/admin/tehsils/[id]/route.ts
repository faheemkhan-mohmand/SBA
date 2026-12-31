import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { getAdminSession } from "@/lib/auth";

const schema = z.object({
  name: z.string().trim().min(2, "Tehsil name is required").max(120),
  districtId: z.coerce.number().int().positive("Select a district"),
});

export async function PUT(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const admin = await getAdminSession();
  if (!admin) return NextResponse.json({ success: false, message: "Admin access required." }, { status: 401 });
  const id = Number((await params).id);
  if (!Number.isInteger(id) || id <= 0) return NextResponse.json({ success: false, message: "Invalid tehsil." }, { status: 400 });
  const existing = await prisma.tehsil.findUnique({ where: { id } });
  if (!existing) return NextResponse.json({ success: false, message: "Tehsil not found." }, { status: 404 });
  const parsed = schema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ success: false, message: parsed.error.issues[0]?.message ?? "Invalid input." }, { status: 422 });
  const name = parsed.data.name.toUpperCase();
  const district = await prisma.district.findUnique({ where: { id: parsed.data.districtId } });
  if (!district) return NextResponse.json({ success: false, message: "Selected district does not exist." }, { status: 422 });
  const clash = await prisma.tehsil.findFirst({ where: { districtId: district.id, name } });
  if (clash && clash.id !== id) return NextResponse.json({ success: false, message: "Another tehsil in that district already uses this name." }, { status: 422 });
  await prisma.$transaction([
    prisma.tehsil.update({ where: { id }, data: { name, districtId: district.id } }),
    prisma.school.updateMany({ where: { tehsilId: id }, data: { tehsil: name } }),
  ]);
  return NextResponse.json({ success: true, message: "Tehsil updated." });
}

export async function DELETE(_request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const admin = await getAdminSession();
  if (!admin) return NextResponse.json({ success: false, message: "Admin access required." }, { status: 401 });
  const id = Number((await params).id);
  if (!Number.isInteger(id) || id <= 0) return NextResponse.json({ success: false, message: "Invalid tehsil." }, { status: 400 });
  const existing = await prisma.tehsil.findUnique({ where: { id }, include: { _count: { select: { schools: true } } } });
  if (!existing) return NextResponse.json({ success: false, message: "Tehsil not found." }, { status: 404 });
  if (existing._count.schools > 0) {
    return NextResponse.json(
      { success: false, message: "This tehsil has schools assigned. Move or delete them first." },
      { status: 409 }
    );
  }
  await prisma.tehsil.delete({ where: { id } });
  return NextResponse.json({ success: true, message: "Tehsil deleted." });
}
