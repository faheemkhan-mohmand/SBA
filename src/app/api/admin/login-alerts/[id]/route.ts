/**
 * SBA Portal
 * PUT / DELETE /api/admin/login-alerts/[id]
 */
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { getAdminSession } from "@/lib/auth";
import { ALERT_STATUSES, ALERT_TYPES } from "@/lib/constants";

const typeValues = ALERT_TYPES.map((t) => t.value) as [string, ...string[]];
const schema = z.object({
  title: z.string().trim().max(190).optional().or(z.literal("")),
  message: z.string().trim().min(1, "Message is required").max(3000),
  type: z.enum(typeValues),
  status: z.enum(ALERT_STATUSES),
  sortOrder: z.coerce.number().int().min(0).max(9999).default(0),
});

export async function PUT(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const admin = await getAdminSession();
  if (!admin) return NextResponse.json({ success: false, message: "Admin access required." }, { status: 401 });
  const id = Number((await params).id);
  if (!Number.isInteger(id) || id <= 0) return NextResponse.json({ success: false, message: "Invalid alert." }, { status: 400 });
  const existing = await prisma.loginAlert.findUnique({ where: { id } });
  if (!existing) return NextResponse.json({ success: false, message: "Login alert not found." }, { status: 404 });
  const parsed = schema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ success: false, message: parsed.error.issues[0]?.message ?? "Invalid input." }, { status: 422 });
  const d = parsed.data;
  await prisma.loginAlert.update({
    where: { id },
    data: { title: d.title || null, message: d.message, type: d.type, status: d.status, sortOrder: d.sortOrder },
  });
  return NextResponse.json({ success: true, message: "Login alert updated." });
}

export async function DELETE(_request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const admin = await getAdminSession();
  if (!admin) return NextResponse.json({ success: false, message: "Admin access required." }, { status: 401 });
  const id = Number((await params).id);
  if (!Number.isInteger(id) || id <= 0) return NextResponse.json({ success: false, message: "Invalid alert." }, { status: 400 });
  const existing = await prisma.loginAlert.findUnique({ where: { id } });
  if (!existing) return NextResponse.json({ success: false, message: "Login alert not found." }, { status: 404 });
  await prisma.loginAlert.delete({ where: { id } });
  return NextResponse.json({ success: true, message: "Login alert deleted." });
}
