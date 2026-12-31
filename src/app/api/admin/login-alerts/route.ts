/**
 * SBA Portal
 * /api/admin/login-alerts — create a login-page alert shown to schools.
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

export async function POST(request: NextRequest) {
  const admin = await getAdminSession();
  if (!admin) return NextResponse.json({ success: false, message: "Admin access required." }, { status: 401 });
  const parsed = schema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ success: false, message: parsed.error.issues[0]?.message ?? "Invalid input." }, { status: 422 });
  const d = parsed.data;
  const alert = await prisma.loginAlert.create({
    data: { title: d.title || null, message: d.message, type: d.type, status: d.status, sortOrder: d.sortOrder },
  });
  return NextResponse.json({ success: true, message: "Login alert added.", alert: { id: alert.id } });
}
