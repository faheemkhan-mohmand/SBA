/**
 * SBA Portal
 * GET /api/admin/item-bank/template — downloadable CSV sample template for
 * the Excel/CSV item import (one example MCQ row).
 */
import { NextResponse } from "next/server";
import { getAdminSession } from "@/lib/auth";
import { csvResponse, toCsv } from "@/lib/csv";

export async function GET() {
  const admin = await getAdminSession();
  if (!admin) return NextResponse.json({ success: false, message: "Admin access required." }, { status: 401 });
  const header = [
    "subject", "grade", "type", "question_en", "slo", "slo_no", "semester", "zone", "month", "difficulty", "category", "skill",
    "option_a", "option_b", "option_c", "option_d", "correct_option", "possible_answers", "marking_hints", "rubric", "total_marks",
  ];
  const sample = [
    ["Mathematics", "Grade-5", "MCQ", "What is 12 + 8?", "Add two-digit numbers", "SLO-1", "Fall", "Summer Zone", "January", "easy", "Knowledge", "Addition",
      "18", "20", "22", "24", "B", "", "", "", "1"],
  ];
  return csvResponse(toCsv(header, sample), "sba-item-bank-template.csv");
}
