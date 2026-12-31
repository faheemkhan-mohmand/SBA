/**
 * SBA Portal
 * DELETE /api/admin/generated-papers/[id] — remove a generated paper row.
 */
import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getAdminSession } from "@/lib/auth";

export async function DELETE(_request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const admin = await getAdminSession();
  if (!admin) {
    return NextResponse.json({ success: false, message: "Admin access required." }, { status: 401 });
  }
  const id = Number((await params).id);
  if (!Number.isInteger(id) || id <= 0) {
    return NextResponse.json({ success: false, message: "Invalid paper id." }, { status: 400 });
  }
  const existing = await prisma.paper.findUnique({ where: { id }, select: { id: true } });
  if (!existing) {
    return NextResponse.json({ success: false, message: "Paper not found." }, { status: 404 });
  }
  await prisma.paper.delete({ where: { id } });
  return NextResponse.json({ success: true, message: "Generated paper deleted." });
}
