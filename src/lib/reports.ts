/**
 * SBA Portal
 * Report builders shared by the admin report pages and their CSV downloads:
 *  - District Enrollment Report (per school × grade, district subtotals)
 *  - Promotion Progress (per school: total / promoted / retained / archived
 *    / not processed for an academic year)
 */
import { prisma } from "@/lib/db";

export interface EnrollmentRow {
  district: string;
  tehsil: string;
  emisCode: string;
  schoolName: string;
  zone: string;
  academicYear: string;
  grade: string;
  enrollment: number;
}

export interface EnrollmentReport {
  rows: EnrollmentRow[];
  subtotals: { district: string; enrollment: number }[];
  total: number;
}

/** Active enrollments = students recorded for the year that were not archived. */
export async function getEnrollmentReport(opts: {
  academicYear: string;
  districtId?: number;
  gradeId?: number;
}): Promise<EnrollmentReport> {
  const schoolWhere: Record<string, unknown> = {};
  if (opts.districtId) schoolWhere.districtId = opts.districtId;
  const studentWhere: Record<string, unknown> = {
    academicYear: opts.academicYear,
    status: { not: "archived" },
  };
  if (opts.gradeId) studentWhere.gradeId = opts.gradeId;

  const [schools, groups, grades] = await Promise.all([
    prisma.school.findMany({ where: schoolWhere, select: { id: true, emisCode: true, name: true, district: true, tehsil: true, zone: true } }),
    prisma.student.groupBy({ by: ["schoolId", "gradeId"], where: studentWhere, _count: { _all: true } }),
    prisma.grade.findMany({ select: { id: true, name: true, order: true } }),
  ]);
  const schoolById = new Map(schools.map((s) => [s.id, s]));
  const gradeById = new Map(grades.map((g) => [g.id, g]));

  const rows: EnrollmentRow[] = [];
  for (const g of groups) {
    const s = schoolById.get(g.schoolId);
    if (!s) continue;
    rows.push({
      district: s.district,
      tehsil: s.tehsil,
      emisCode: s.emisCode,
      schoolName: s.name,
      zone: s.zone,
      academicYear: opts.academicYear,
      grade: gradeById.get(g.gradeId)?.name ?? "—",
      enrollment: g._count._all,
    });
  }
  const gradeOrder = new Map(grades.map((g) => [g.name, g.order]));
  rows.sort((a, b) =>
    a.district.localeCompare(b.district) || a.tehsil.localeCompare(b.tehsil) || a.schoolName.localeCompare(b.schoolName) ||
    (gradeOrder.get(a.grade) ?? 99) - (gradeOrder.get(b.grade) ?? 99)
  );

  const sub = new Map<string, number>();
  for (const r of rows) sub.set(r.district, (sub.get(r.district) ?? 0) + r.enrollment);
  const subtotals = Array.from(sub.entries()).map(([district, enrollment]) => ({ district, enrollment })).sort((a, b) => a.district.localeCompare(b.district));
  const total = rows.reduce((sum, r) => sum + r.enrollment, 0);
  return { rows, subtotals, total };
}

export interface PromotionRow {
  schoolId: number;
  emisCode: string;
  schoolName: string;
  schoolType: string;
  level: string;
  zone: string;
  district: string;
  total: number;
  promoted: number;
  retained: number;
  archived: number;
  notProcessed: number;
}

export interface PromotionProgress {
  rows: PromotionRow[];
  totals: { schools: number; total: number; promoted: number; retained: number; archived: number; notProcessed: number };
}

export const PROMOTION_STATUSES = ["active", "promoted", "retained", "archived"] as const;

export async function getPromotionProgress(opts: {
  academicYear: string;
  zone?: string;
  districtId?: number;
  schoolId?: number;
}): Promise<PromotionProgress> {
  const schoolWhere: Record<string, unknown> = {};
  if (opts.zone) schoolWhere.zone = opts.zone;
  if (opts.districtId) schoolWhere.districtId = opts.districtId;
  if (opts.schoolId) schoolWhere.id = opts.schoolId;

  const [schools, groups] = await Promise.all([
    prisma.school.findMany({
      where: schoolWhere,
      orderBy: [{ district: "asc" }, { name: "asc" }],
      select: { id: true, emisCode: true, name: true, schoolType: true, level: true, zone: true, district: true },
    }),
    prisma.student.groupBy({
      by: ["schoolId", "status"],
      where: { academicYear: opts.academicYear },
      _count: { _all: true },
    }),
  ]);

  const stat = new Map<number, { total: number; promoted: number; retained: number; archived: number; active: number }>();
  for (const g of groups) {
    const cur = stat.get(g.schoolId) ?? { total: 0, promoted: 0, retained: 0, archived: 0, active: 0 };
    cur.total += g._count._all;
    if (g.status === "promoted") cur.promoted += g._count._all;
    else if (g.status === "retained") cur.retained += g._count._all;
    else if (g.status === "archived") cur.archived += g._count._all;
    else cur.active += g._count._all;
    stat.set(g.schoolId, cur);
  }

  const rows: PromotionRow[] = schools.map((s) => {
    const st = stat.get(s.id) ?? { total: 0, promoted: 0, retained: 0, archived: 0, active: 0 };
    return {
      schoolId: s.id, emisCode: s.emisCode, schoolName: s.name, schoolType: s.schoolType, level: s.level,
      zone: s.zone, district: s.district,
      total: st.total, promoted: st.promoted, retained: st.retained, archived: st.archived, notProcessed: st.active,
    };
  });

  const totals = rows.reduce(
    (acc, r) => ({
      schools: acc.schools + 1, total: acc.total + r.total, promoted: acc.promoted + r.promoted,
      retained: acc.retained + r.retained, archived: acc.archived + r.archived, notProcessed: acc.notProcessed + r.notProcessed,
    }),
    { schools: 0, total: 0, promoted: 0, retained: 0, archived: 0, notProcessed: 0 }
  );
  return { rows, totals };
}

export interface ResultExportFilters {
  districtId?: number;
  tehsilId?: number;
  schoolId?: number;
  year?: string;
  gradeId?: number;
  type?: string;
  month?: string;
  semester?: number;
}

/** Build the Prisma where-clause for the "Export Student Results" screen. */
export function resultWhere(f: ResultExportFilters): Record<string, unknown> {
  const where: Record<string, unknown> = {};
  if (f.year) where.academicYear = f.year;
  if (f.gradeId) where.gradeId = f.gradeId;
  if (f.type === "formative" || f.type === "semester") where.paperType = f.type;
  if (f.month) where.month = f.month;
  if (f.semester === 1 || f.semester === 2) where.semester = f.semester;
  const schoolFilter: Record<string, unknown> = {};
  if (f.districtId) schoolFilter.districtId = f.districtId;
  if (f.tehsilId) schoolFilter.tehsilId = f.tehsilId;
  if (f.schoolId) schoolFilter.id = f.schoolId;
  if (Object.keys(schoolFilter).length > 0) where.school = schoolFilter;
  return where;
}
