/**
 * SBA Portal — Community Project
 * /api/admin/blueprints/[id] — update (PATCH) or delete (DELETE) a paper
 * blueprint. Super-admin only.
 */
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { getAdminSession } from "@/lib/auth";

const patchSchema = z.object({
  name: z.string().trim().min(3).max(120).optional(),
  paperType: z.enum(["formative", "semester"]).optional(),
  mcqCount: z.coerce.number().int().min(0).max(50).optional(),
  rrqCount: z.coerce.number().int().min(0).max(30).optional(),
  erqCount: z.coerce.number().int().min(0).max(20).optional(),
  timeMinutes: z.coerce.number().int().min(10).max(300).optional(),
  instructions: z.string().trim().max(1500).optional(),
  academicYear: z.string().regex(/^\d{4}-\d{2}$/).optional(),
  isActive: z.boolean().optional(),
});

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const admin = await getAdminSession();
  if (!admin) {
    return NextResponse.json({ success: false, message: "Admin access required." }, { status: 401 });
  }

  const { id } = await params;
  const blueprintId = Number(id);
  if (!Number.isInteger(blueprintId)) {
    return NextResponse.json({ success: false, message: "Invalid blueprint id." }, { status: 400 });
  }

  const body = await request.json().catch(() => null);
  const parsed = patchSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { success: false, message: parsed.error.issues[0]?.message ?? "Invalid input." },
      { status: 422 }
    );
  }
  const d = parsed.data;

  if (
    d.mcqCount !== undefined ||
    d.rrqCount !== undefined ||
    d.erqCount !== undefined
  ) {
    const current = await prisma.paperBlueprint.findUnique({ where: { id: blueprintId } });
    if (!current) {
      return NextResponse.json({ success: false, message: "Blueprint not found." }, { status: 404 });
    }
    const total =
      (d.mcqCount ?? current.mcqCount) +
      (d.rrqCount ?? current.rrqCount) +
      (d.erqCount ?? current.erqCount);
    if (total === 0) {
      return NextResponse.json(
        { success: false, message: "A blueprint needs at least one question section." },
        { status: 422 }
      );
    }
  }

  const blueprint = await prisma.paperBlueprint.update({
    where: { id: blueprintId },
    data: d,
  });
  return NextResponse.json({ success: true, blueprint });
}

export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const admin = await getAdminSession();
  if (!admin) {
    return NextResponse.json({ success: false, message: "Admin access required." }, { status: 401 });
  }

  const { id } = await params;
  const blueprintId = Number(id);
  if (!Number.isInteger(blueprintId)) {
    return NextResponse.json({ success: false, message: "Invalid blueprint id." }, { status: 400 });
  }

  await prisma.paperBlueprint.delete({ where: { id: blueprintId } });
  return NextResponse.json({ success: true });
}
