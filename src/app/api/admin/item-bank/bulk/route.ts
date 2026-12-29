/**
 * SBA Portal — Community Project
 * PATCH /api/admin/item-bank/bulk — bulk activate / deactivate / delete
 * a set of item-bank questions (super-admin only, Zod-validated ids).
 */
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { getAdminSession } from "@/lib/auth";

const schema = z.object({
  ids: z.array(z.coerce.number().int().positive()).min(1).max(5000),
  action: z.enum(["activate", "deactivate", "delete"]),
});

export async function PATCH(request: NextRequest) {
  const admin = await getAdminSession();
  if (!admin) {
    return NextResponse.json({ success: false, message: "Admin access required." }, { status: 401 });
  }

  const body = await request.json().catch(() => null);
  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { success: false, message: parsed.error.issues[0]?.message ?? "Invalid payload." },
      { status: 422 }
    );
  }
  const { ids, action } = parsed.data;

  let count = 0;
  if (action === "delete") {
    const r = await prisma.itemBankQuestion.deleteMany({ where: { id: { in: ids } } });
    count = r.count;
  } else {
    const r = await prisma.itemBankQuestion.updateMany({
      where: { id: { in: ids } },
      data: { isActive: action === "activate" },
    });
    count = r.count;
  }

  return NextResponse.json({
    success: true,
    message:
      action === "delete"
        ? `${count} question(s) deleted.`
        : `${count} question(s) ${action === "activate" ? "activated" : "deactivated"}.`,
  });
}
