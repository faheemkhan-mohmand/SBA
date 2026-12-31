import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { getAdminSession } from "@/lib/auth";

const schema = z.object({
  name: z.string().trim().min(2, "Subject name is required").max(120),
  code: z.string().trim().max(30).optional().or(z.literal("")),
  paperType: z.enum(["system", "manual"]).default("system"),
  description: z.string().trim().max(1000).optional().or(z.literal("")),
});

export async function PUT(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const admin = await getAdminSession();
  if (!admin) return NextResponse.json({ success: false, message: "Admin access required." }, { status: 401 });
  const id = Number((await params).id);
  if (!Number.isInteger(id) || id <= 0) return NextResponse.json({ success: false, message: "Invalid subject." }, { status: 400 });
  const existing = await prisma.subject.findUnique({ where: { id } });
  if (!existing) return NextResponse.json({ success: false, message: "Subject not found." }, { status: 404 });
  const parsed = schema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ success: false, message: parsed.error.issues[0]?.message ?? "Invalid input." }, { status: 422 });
  const d = parsed.data;
  const name = d.name.replace(/\s+/g, " ");
  const clash = await prisma.subject.findUnique({ where: { name } });
  if (clash && clash.id !== id) return NextResponse.json({ success: false, message: "Another subject already uses this name." }, { status: 422 });
  await prisma.subject.update({
    where: { id },
    data: {
      name,
      code: d.code || null,
      description: d.description || null,
      paperType: d.paperType,
      hasUrdu: name.toLowerCase() === "urdu" ? true : existing.hasUrdu && name.toLowerCase() === "urdu",
    },
  });
  return NextResponse.json({ success: true, message: "Subject updated." });
}

export async function DELETE(_request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const admin = await getAdminSession();
  if (!admin) return NextResponse.json({ success: false, message: "Admin access required." }, { status: 401 });
  const id = Number((await params).id);
  if (!Number.isInteger(id) || id <= 0) return NextResponse.json({ success: false, message: "Invalid subject." }, { status: 400 });
  const existing = await prisma.subject.findUnique({ where: { id } });
  if (!existing) return NextResponse.json({ success: false, message: "Subject not found." }, { status: 404 });
  try {
    await prisma.subject.delete({ where: { id } });
    return NextResponse.json({ success: true, message: "Subject deleted." });
  } catch {
    return NextResponse.json({ success: false, message: "This subject is in use by items, papers, results or formats and cannot be deleted." }, { status: 409 });
  }
}
