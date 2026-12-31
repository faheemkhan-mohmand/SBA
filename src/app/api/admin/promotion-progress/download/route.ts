/**
 * SBA Portal
 * GET /api/admin/promotion-progress/download — CSV of the Promotion
 * Progress table (per school: total / promoted / retained / archived /
 * not processed for the selected academic year and filters).
 */
import { NextRequest, NextResponse } from "next/server";
import { getAdminSession } from "@/lib/auth";
import { getPromotionProgress } from "@/lib/reports";
import { csvResponse, toCsv } from "@/lib/csv";

export async function GET(request: NextRequest) {
  const admin = await getAdminSession();
  if (!admin) return NextResponse.json({ success: false, message: "Admin access required." }, { status: 401 });
  const sp = request.nextUrl.searchParams;
  const academicYear = (sp.get("academic_year") ?? "").trim();
  if (!/^\d{4}-\d{2}$/.test(academicYear)) {
    return NextResponse.json({ success: false, message: "Select an academic year." }, { status: 422 });
  }
  const zoneRaw = sp.get("zone") ?? "";
  const zone = zoneRaw === "Summer Zone" || zoneRaw === "Winter Zone" ? zoneRaw : undefined;
  const report = await getPromotionProgress({
    academicYear,
    zone,
    districtId: Number(sp.get("district_id")) || undefined,
    schoolId: Number(sp.get("school_id")) || undefined,
  });

  const header = ["EMIS", "School", "Type", "Level", "Zone", "District", "Total", "Promoted", "Retained", "Archived", "Not processed"];
  const rows = report.rows.map((r) => [r.emisCode, r.schoolName, r.schoolType, r.level, r.zone, r.district, r.total, r.promoted, r.retained, r.archived, r.notProcessed]);
  rows.push(["", "TOTAL", "", "", "", "", report.totals.total, report.totals.promoted, report.totals.retained, report.totals.archived, report.totals.notProcessed]);
  return csvResponse(toCsv(header, rows), "sba-promotion-progress-" + academicYear + ".csv");
}
