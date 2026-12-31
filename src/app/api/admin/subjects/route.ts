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

export async function POST(request: NextRequest) {
  const admin = await getAdminSession();
  if (!admin) return NextResponse.json({ success: false, message: "Admin access required." }, { status: 401 });
  const parsed = schema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ success: false, message: parsed.error.issues[0]?.message ?? "Invalid input." }, { status: 422 });
  const d = parsed.data;
  const name = d.name.replace(/\s+/g, " ");
  if (await prisma.subject.findUnique({ where: { name } })) {
    return NextResponse.json({ success: false, message: "This subject already exists." }, { status: 422 });
  }
  const subject = await prisma.subject.create({
    data: {
      name,
      code: d.code || null,
      description: d.description || null,
      paperType: d.paperType,
      hasUrdu: name.toLowerCase() === "urdu",
    },
  });
  return NextResponse.json({ success: true, message: "Subject added.", subject: { id: subject.id, name: subject.name } });
}
