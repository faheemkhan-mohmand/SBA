/**
 * SBA Portal — Community Project
 * /api/admin/blueprints — paper blueprint management (super-admin).
 * POST: create a blueprint (professional paper structure: question counts
 * per section, exam duration, printed instructions).
 * GET: list all blueprints (newest first).
 */
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { getAdminSession } from "@/lib/auth";

const createSchema = z.object({
  name: z.string().trim().min(3, "Blueprint name is required").max(120),
  paperType: z.enum(["formative", "semester"]),
  mcqCount: z.coerce.number().int().min(0).max(50),
  rrqCount: z.coerce.number().int().min(0).max(30),
  erqCount: z.coerce.number().int().min(0).max(20),
  timeMinutes: z.coerce.number().int().min(10).max(300),
  instructions: z.string().trim().max(1500).optional().or(z.literal("")),
  academicYear: z.string().regex(/^\d{4}-\d{2}$/),
  isActive: z.boolean().optional(),
});

export async function GET() {
  const admin = await getAdminSession();
  if (!admin) {
    return NextResponse.json({ success: false, message: "Admin access required." }, { status: 401 });
  }
  const blueprints = await prisma.paperBlueprint.findMany({
    orderBy: [{ academicYear: "desc" }, { id: "desc" }],
  });
  return NextResponse.json({ success: true, blueprints });
}

export async function POST(request: NextRequest) {
  const admin = await getAdminSession();
  if (!admin) {
    return NextResponse.json({ success: false, message: "Admin access required." }, { status: 401 });
  }

  const body = await request.json().catch(() => null);
  const parsed = createSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { success: false, message: parsed.error.issues[0]?.message ?? "Invalid input." },
      { status: 422 }
    );
  }
  const d = parsed.data;

  // Sanity: a paper needs at least one question somewhere
  if (d.mcqCount + d.rrqCount + d.erqCount === 0) {
    return NextResponse.json(
      { success: false, message: "A blueprint needs at least one question section." },
      { status: 422 }
    );
  }

  const blueprint = await prisma.paperBlueprint.create({
    data: {
      name: d.name,
      paperType: d.paperType,
      mcqCount: d.mcqCount,
      rrqCount: d.rrqCount,
      erqCount: d.erqCount,
      timeMinutes: d.timeMinutes,
      instructions: d.instructions || "",
      academicYear: d.academicYear,
      isActive: d.isActive ?? true,
    },
  });
  return NextResponse.json({ success: true, blueprint: { id: blueprint.id } });
}
