import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { getAdminSession } from "@/lib/auth";

const schema = z.object({
  name: z.string().trim().min(2, "Tehsil name is required").max(120),
  districtId: z.coerce.number().int().positive("Select a district"),
});

export async function POST(request: NextRequest) {
  const admin = await getAdminSession();
  if (!admin) return NextResponse.json({ success: false, message: "Admin access required." }, { status: 401 });
  const parsed = schema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ success: false, message: parsed.error.issues[0]?.message ?? "Invalid input." }, { status: 422 });
  const name = parsed.data.name.toUpperCase();
  const district = await prisma.district.findUnique({ where: { id: parsed.data.districtId } });
  if (!district) return NextResponse.json({ success: false, message: "Selected district does not exist." }, { status: 422 });
  if (await prisma.tehsil.findFirst({ where: { districtId: district.id, name } })) {
    return NextResponse.json({ success: false, message: "This tehsil already exists in that district." }, { status: 422 });
  }
  const tehsil = await prisma.tehsil.create({ data: { name, districtId: district.id } });
  return NextResponse.json({ success: true, message: "Tehsil added.", tehsil: { id: tehsil.id, name: tehsil.name } });
}
