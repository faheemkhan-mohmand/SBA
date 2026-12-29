/**
 * SBA Portal — Community Project
 * GET /api/admin/item-bank/export — CSV export of the whole item bank
 * (question text, options, answer, marks, difficulty, status). Filterable
 * with the same query params as the admin item-bank page.
 */
import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getAdminSession } from "@/lib/auth";

function csvEscape(v: string | null | undefined): string {
  const s = String(v ?? "");
  if (/[",\n\r]/.test(s)) return '"' + s.replace(/"/g, '""') + '"';
  return s;
}

export async function GET(request: NextRequest) {
  const admin = await getAdminSession();
  if (!admin) {
    return NextResponse.json({ success: false, message: "Admin access required." }, { status: 401 });
  }

  const sp = request.nextUrl.searchParams;
  const where: Record<string, unknown> = {};
  if (sp.get("grade")) where.gradeId = Number(sp.get("grade"));
  if (sp.get("subject")) where.subjectId = Number(sp.get("subject"));
  if (sp.get("type")) where.type = sp.get("type");
  if (sp.get("difficulty")) where.difficulty = sp.get("difficulty");
  if (sp.get("status") === "active") where.isActive = true;
  if (sp.get("status") === "inactive") where.isActive = false;

  const items = await prisma.itemBankQuestion.findMany({
    where,
    orderBy: [{ gradeId: "asc" }, { subjectId: "asc" }, { type: "asc" }, { id: "asc" }],
    include: { grade: { select: { name: true } }, subject: { select: { name: true } } },
  });

  const header = [
    "id", "grade", "subject", "type", "question_en", "question_ur",
    "option_a", "option_b", "option_c", "option_d",
    "correct_option", "answer_notes", "marks", "difficulty", "active",
  ];
  const rows = items.map((i) =>
    [
      i.id,
      i.grade.name,
      i.subject.name,
      i.type,
      csvEscape(i.questionEn),
      csvEscape(i.questionUr),
      csvEscape(i.optionAEn),
      csvEscape(i.optionBEn),
      csvEscape(i.optionCEn),
      csvEscape(i.optionDEn),
      i.correctOption ?? "",
      csvEscape(i.answerNotes),
      i.marks,
      i.difficulty,
      i.isActive ? "yes" : "no",
    ].join(",")
  );

  const csv = [header.join(","), ...rows].join("\r\n");
  return new NextResponse(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="item-bank-${Date.now()}.csv"`,
      "Cache-Control": "no-store",
    },
  });
}
