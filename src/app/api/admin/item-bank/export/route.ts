/**
 * SBA Portal
 * GET /api/admin/item-bank/export — CSV export of the whole item bank with
 * every live field (SLO, zone, month, category, skill, rubric, marks …).
 * Filterable with the same query params as the admin item-bank page.
 */
import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getAdminSession } from "@/lib/auth";
import { csvResponse, toCsv } from "@/lib/csv";

export async function GET(request: NextRequest) {
  const admin = await getAdminSession();
  if (!admin) {
    return NextResponse.json({ success: false, message: "Admin access required." }, { status: 401 });
  }
  const sp = request.nextUrl.searchParams;
  const where: Record<string, unknown> = {};
  const gradeId = Number(sp.get("grade_id") || sp.get("grade")) || 0;
  const subjectId = Number(sp.get("subject_id") || sp.get("subject")) || 0;
  if (gradeId) where.gradeId = gradeId;
  if (subjectId) where.subjectId = subjectId;
  if (sp.get("item_type") || sp.get("type")) where.type = sp.get("item_type") || sp.get("type");
  if (sp.get("difficulty")) where.difficulty = sp.get("difficulty");
  if (sp.get("zone")) where.zone = sp.get("zone");
  if (sp.get("month")) where.month = sp.get("month");
  if (sp.get("status") === "active") where.isActive = true;
  if (sp.get("status") === "inactive") where.isActive = false;

  const items = await prisma.itemBankQuestion.findMany({
    where,
    orderBy: [{ gradeId: "asc" }, { subjectId: "asc" }, { type: "asc" }, { id: "asc" }],
    include: { grade: { select: { name: true } }, subject: { select: { name: true } } },
  });

  const header = [
    "id", "subject", "grade", "type", "question_en", "question_ur", "slo", "slo_no", "semester", "zone", "month",
    "difficulty", "category", "skill", "option_a", "option_b", "option_c", "option_d", "correct_option",
    "possible_answers", "marking_hints", "rubric", "total_marks", "answer_notes", "active",
  ];
  const rows = items.map((i) => [
    i.id, i.subject.name, i.grade.name, i.type, i.questionEn, i.questionUr ?? "", i.slo ?? "", i.sloNo ?? "",
    i.semester ?? "", i.zone ?? "", i.month ?? "", i.difficulty, i.category ?? "", i.skill ?? "",
    i.optionAEn ?? "", i.optionBEn ?? "", i.optionCEn ?? "", i.optionDEn ?? "", i.correctOption ?? "",
    i.possibleAnswers ?? "", i.markingHints ?? "", i.rubric ?? "", i.totalMarks || i.marks, i.answerNotes ?? "", i.isActive ? "yes" : "no",
  ]);
  return csvResponse(toCsv(header, rows), "item-bank-" + Date.now() + ".csv");
}
