/**
 * SBA Portal
 * GET /api/admin/enrollment-reports/download — District Enrollment Report
 * CSV (one row per school × grade + a district subtotal row per district).
 */
import { NextRequest, NextResponse } from "next/server";
import { getAdminSession } from "@/lib/auth";
import { getEnrollmentReport } from "@/lib/reports";
import { csvResponse, toCsv } from "@/lib/csv";

export async function GET(request: NextRequest) {
  const admin = await getAdminSession();
  if (!admin) return NextResponse.json({ success: false, message: "Admin access required." }, { status: 401 });
  const sp = request.nextUrl.searchParams;
  const academicYear = (sp.get("academic_year") ?? "").trim();
  if (!/^\d{4}-\d{2}$/.test(academicYear)) {
    return NextResponse.json({ success: false, message: "Select an academic year." }, { status: 422 });
  }
  const districtId = Number(sp.get("district_id")) || undefined;
  const gradeId = Number(sp.get("grade_id")) || undefined;

  const report = await getEnrollmentReport({ academicYear, districtId, gradeId });
  const header = ["Academic Year", "District", "Tehsil", "EMIS Code", "School Name", "Zone", "Grade", "Enrollment"];
  const rows: unknown[][] = [];
  let currentDistrict = "";
  for (const r of report.rows) {
    if (currentDistrict && r.district !== currentDistrict) {
      const sub = report.subtotals.find((s) => s.district === currentDistrict);
      rows.push([academicYear, currentDistrict, "", "", "DISTRICT TOTAL", "", "", sub?.enrollment ?? 0]);
    }
    currentDistrict = r.district;
    rows.push([r.academicYear, r.district, r.tehsil, r.emisCode, r.schoolName, r.zone, r.grade, r.enrollment]);
  }
  if (currentDistrict) {
    const sub = report.subtotals.find((s) => s.district === currentDistrict);
    rows.push([academicYear, currentDistrict, "", "", "DISTRICT TOTAL", "", "", sub?.enrollment ?? 0]);
  }
  rows.push([academicYear, "", "", "", "GRAND TOTAL", "", "", report.total]);

  return csvResponse(toCsv(header, rows), "sba-enrollment-report-" + academicYear + ".csv");
}
