/**
 * SBA Portal — Community Project
 * GET /api/admin/results/export — CSV export of platform results with the
 * same filters as the admin Results Overview page (school, type, semester,
 * district, student query).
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

  if (sp.get("school_id")) where.schoolId = Number(sp.get("school_id"));
  if (sp.get("type") === "formative" || sp.get("type") === "semester") {
    where.paperType = sp.get("type");
  }
  if (sp.get("semester") === "1" || sp.get("semester") === "2") {
    where.semester = Number(sp.get("semester"));
  }
  if (sp.get("district")) where.school = { district: sp.get("district") };
  if (sp.get("q")) {
    where.student = {
      OR: [
        { studentName: { contains: sp.get("q") ?? "" } },
        { studentCode: { contains: sp.get("q") ?? "" } },
      ],
    };
  }

  const results = await prisma.result.findMany({
    where,
    orderBy: { createdAt: "desc" },
    take: 20000,
    include: {
      school: { select: { name: true, emisCode: true, district: true } },
      student: { select: { studentName: true, studentCode: true } },
      grade: { select: { name: true } },
      subject: { select: { name: true } },
    },
  });

  const header = [
    "id", "school", "emis", "district", "student_code", "student_name",
    "grade", "subject", "paper_type", "semester", "month", "academic_year",
    "obtained", "total", "percent", "result_type", "recorded_at",
  ];
  const rows = results.map((r) => {
    const pct = r.totalMarks > 0 ? ((r.obtainedMarks / r.totalMarks) * 100).toFixed(1) : "0.0";
    return [
      r.id,
      csvEscape(r.school.name),
      r.school.emisCode,
      csvEscape(r.school.district),
      r.student.studentCode,
      csvEscape(r.student.studentName),
      r.grade.name,
      r.subject.name,
      r.paperType,
      r.semester,
      r.month || "",
      r.academicYear,
      r.obtainedMarks,
      r.totalMarks,
      pct,
      r.resultType,
      r.createdAt.toISOString(),
    ].join(",");
  });

  const csv = [header.join(","), ...rows].join("\r\n");
  return new NextResponse(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="sba-results-${Date.now()}.csv"`,
      "Cache-Control": "no-store",
    },
  });
}
