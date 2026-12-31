/**
 * SBA Portal
 * GET /api/admin/admin-result-exports/download — "Export Student Results"
 * CSV with the live filters: district, tehsil, school, academic year,
 * grade, paper type, month and semester.
 */
import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getAdminSession } from "@/lib/auth";
import { resultWhere } from "@/lib/reports";
import { csvResponse, toCsv } from "@/lib/csv";
import { MONTHS } from "@/lib/constants";

export async function GET(request: NextRequest) {
  const admin = await getAdminSession();
  if (!admin) return NextResponse.json({ success: false, message: "Admin access required." }, { status: 401 });
  const sp = request.nextUrl.searchParams;
  const monthRaw = sp.get("month") ?? "";
  const month = (MONTHS as readonly string[]).includes(monthRaw) ? monthRaw : "";
  const semRaw = sp.get("semester") ?? "";
  // Fall = S1 Summer / S2 Winter → legacy semester 2; Spring → semester 1
  const semester = semRaw === "Fall" ? 2 : semRaw === "Spring" ? 1 : undefined;
  const typeRaw = sp.get("type") ?? "";
  const type = typeRaw === "formative" || typeRaw === "semester" ? typeRaw : "";

  const where = resultWhere({
    districtId: Number(sp.get("district_id")) || undefined,
    tehsilId: Number(sp.get("tehsil_id")) || undefined,
    schoolId: Number(sp.get("school_id")) || undefined,
    year: (sp.get("year") ?? "").trim() || undefined,
    gradeId: Number(sp.get("grade_id")) || undefined,
    type,
    month,
    semester,
  });

  const results = await prisma.result.findMany({
    where,
    orderBy: { createdAt: "desc" },
    take: 50000,
    include: {
      school: { select: { name: true, emisCode: true, district: true, tehsil: true, zone: true } },
      student: { select: { studentName: true, studentCode: true, fatherName: true } },
      grade: { select: { name: true } },
      subject: { select: { name: true } },
    },
  });

  const header = [
    "id", "academic_year", "district", "tehsil", "zone", "emis", "school", "student_code", "student_name",
    "father_name", "grade", "subject", "paper_type", "semester", "month", "obtained", "total", "percent", "remarks", "recorded_at",
  ];
  const rows = results.map((r) => {
    const total = r.totalMarks;
    const pct = total > 0 ? ((r.obtainedMarks / total) * 100).toFixed(1) : "0.0";
    return [
      r.id, r.academicYear, r.school.district, r.school.tehsil, r.school.zone, r.school.emisCode, r.school.name,
      r.student.studentCode, r.student.studentName, r.student.fatherName ?? "", r.grade.name, r.subject.name,
      r.paperType, r.semester === 2 ? "Fall" : "Spring", r.month || "", r.obtainedMarks, total, pct, r.remarks ?? "", r.createdAt.toISOString(),
    ];
  });
  return csvResponse(toCsv(header, rows), "sba-student-results-" + Date.now() + ".csv");
}
