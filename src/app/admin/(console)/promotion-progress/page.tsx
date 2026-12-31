/**
 * SBA Portal
 * /admin/promotion-progress — "Promotion Progress" (live Reports →
 * Promotion Progress): KPI cards (academic year, zone scope, total
 * students, schools) and the per-school promotion status table.
 */
import Link from "next/link";
import { prisma } from "@/lib/db";
import PromotionProgressFilter from "@/components/admin/PromotionProgressFilter";
import { getPromotionProgress } from "@/lib/reports";
import { getAcademicYears, getDefaultAcademicYear } from "@/lib/refdata";

export const dynamic = "force-dynamic";
const PER_PAGE = 50;

export default async function AdminPromotionProgressPage({
  searchParams,
}: {
  searchParams: Promise<{ academic_year?: string; zone?: string; district_id?: string; school_id?: string; page?: string }>;
}) {
  const sp = await searchParams;
  const fallback = await getDefaultAcademicYear();
  const [years, districts, schools] = await Promise.all([
    getAcademicYears(fallback),
    prisma.district.findMany({ orderBy: { name: "asc" }, select: { id: true, name: true } }),
    prisma.school.findMany({ orderBy: { name: "asc" }, select: { id: true, name: true, districtId: true } }),
  ]);
  const academicYear = years.includes(sp.academic_year ?? "") ? (sp.academic_year as string) : (years[0] ?? fallback);
  const zone = sp.zone === "Summer Zone" || sp.zone === "Winter Zone" ? sp.zone : "";
  const districtId = Number(sp.district_id) || 0;
  const schoolId = Number(sp.school_id) || 0;
  const page = Math.max(1, Number(sp.page) || 1);

  const report = await getPromotionProgress({
    academicYear,
    zone: zone || undefined,
    districtId: districtId || undefined,
    schoolId: schoolId || undefined,
  });
  const pages = Math.max(1, Math.ceil(report.rows.length / PER_PAGE));
  const rows = report.rows.slice((page - 1) * PER_PAGE, page * PER_PAGE);

  function pageUrl(p: number) {
    const params = new URLSearchParams();
    params.set("academic_year", academicYear);
    if (zone) params.set("zone", zone);
    if (districtId) params.set("district_id", String(districtId));
    if (schoolId) params.set("school_id", String(schoolId));
    params.set("page", String(p));
    return "/admin/promotion-progress?" + params.toString();
  }

  const stats = [
    { label: "Academic year", value: academicYear, icon: "fas fa-calendar-days", bg: "#e5f3e8", color: "#2f7a44" },
    { label: "Zone", value: zone || "All zones", icon: "fas fa-sun", bg: "#fdf3e3", color: "#a06a10" },
    { label: "Students", value: report.totals.total.toLocaleString("en-GB"), icon: "fas fa-users", bg: "#e8effa", color: "#2563ac" },
    { label: "Schools", value: report.totals.schools.toLocaleString("en-GB"), icon: "fas fa-school", bg: "#f3e9fa", color: "#7442a8" },
  ];

  return (
    <>
      <div className="admin-page-head">
        <div>
          <h4>Promotion Progress</h4>
          <p className="admin-page-sub">Promotion status of every school for the selected academic year.</p>
        </div>
      </div>

      <div className="admin-stat-grid mb-4">
        {stats.map((s) => (
          <div className="admin-stat-card" key={s.label}>
            <div className="admin-stat">
              <div className="icon" style={{ background: s.bg, color: s.color, width: 44, height: 44, flexShrink: 0, borderRadius: 12, display: "flex", alignItems: "center", justifyContent: "center" }}>
                <i className={s.icon} />
              </div>
              <div className="min-w-0">
                <div className="admin-stat-card__label">{s.label}</div>
                <div className="admin-stat-card__value" style={{ fontSize: "1.15rem" }}>{s.value}</div>
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="admin-card mb-4">
        <div className="card-body py-3">
          <PromotionProgressFilter
            years={years}
            districts={districts}
            schools={schools}
            initial={{ academicYear, zone, districtId: districtId ? String(districtId) : "", schoolId: schoolId ? String(schoolId) : "" }}
          />
        </div>
      </div>

      <div className="admin-card">
        <div className="card-header d-flex align-items-center justify-content-between flex-wrap gap-2">
          <h6 className="mb-0 font-weight-bold">School promotion status {academicYear}</h6>
          <span className="small text-muted">
            Promoted {report.totals.promoted.toLocaleString("en-GB")} · Retained {report.totals.retained.toLocaleString("en-GB")} ·
            Archived {report.totals.archived.toLocaleString("en-GB")} · Not processed {report.totals.notProcessed.toLocaleString("en-GB")}
          </span>
        </div>
        <div className="table-responsive">
          <table className="table table-hover admin-table admin-table--stack mb-0">
            <thead>
              <tr><th>EMIS</th><th>School</th><th>Type</th><th>Level</th><th>Zone</th><th>District</th><th>Total</th><th>Promoted</th><th>Retained</th><th>Archived</th><th>Not processed</th></tr>
            </thead>
            <tbody>
              {rows.length === 0 ? (
                <tr><td colSpan={11} className="text-center text-muted py-4">No schools match these filters.</td></tr>
              ) : rows.map((r) => (
                <tr key={r.schoolId}>
                  <td data-label="EMIS">{r.emisCode}</td>
                  <td data-label="School" className="font-weight-semibold">{r.schoolName}</td>
                  <td data-label="Type">{r.schoolType}</td>
                  <td data-label="Level">{r.level}</td>
                  <td data-label="Zone">{r.zone}</td>
                  <td data-label="District">{r.district}</td>
                  <td data-label="Total">{r.total}</td>
                  <td data-label="Promoted">{r.promoted}</td>
                  <td data-label="Retained">{r.retained}</td>
                  <td data-label="Archived">{r.archived}</td>
                  <td data-label="Not processed">{r.notProcessed}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {pages > 1 ? (
        <nav className="d-flex justify-content-center mt-3" aria-label="Promotion progress pagination">
          <ul className="pagination pagination-sm flex-wrap">
            <li className={"page-item" + (page <= 1 ? " disabled" : "")}><Link className="page-link" href={pageUrl(Math.max(1, page - 1))}>‹</Link></li>
            {Array.from({ length: pages }, (_, i) => i + 1).slice(Math.max(0, page - 3), page + 2).map((p) => (
              <li key={p} className={"page-item" + (p === page ? " active" : "")}><Link className="page-link" href={pageUrl(p)}>{p}</Link></li>
            ))}
            <li className={"page-item" + (page >= pages ? " disabled" : "")}><Link className="page-link" href={pageUrl(Math.min(pages, page + 1))}>›</Link></li>
          </ul>
        </nav>
      ) : null}
    </>
  );
}
