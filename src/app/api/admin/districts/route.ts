import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { getAdminSession } from "@/lib/auth";

const schema = z.object({ name: z.string().trim().min(2, "District name is required").max(120) });

export async function GET() {
  const admin = await getAdminSession();
  if (!admin) return NextResponse.json({ success: false, message: "Admin access required." }, { status: 401 });
  const districts = await prisma.district.findMany({ orderBy: { name: "asc" } });
  return NextResponse.json({ success: true, districts });
}

export async function POST(request: NextRequest) {
  const admin = await getAdminSession();
  if (!admin) return NextResponse.json({ success: false, message: "Admin access required." }, { status: 401 });
  const parsed = schema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ success: false, message: parsed.error.issues[0]?.message ?? "Invalid input." }, { status: 422 });
  const name = parsed.data.name.toUpperCase();
  if (await prisma.district.findUnique({ where: { name } })) {
    return NextResponse.json({ success: false, message: "This district already exists." }, { status: 422 });
  }
  const district = await prisma.district.create({ data: { name } });
  return NextResponse.json({ success: true, message: "District added.", district: { id: district.id, name: district.name } });
}
