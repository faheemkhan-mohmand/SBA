/**
 * SBA Portal
 * /admin/dashboard — Admin Dashboard (live parity):
 *   KPI cards (Total Schools / Students / Districts / Tehsils),
 *   Schools Overview by department type, Enrollment History by academic
 *   year, Department Statistics (schools + students per department and
 *   zone), Academic Resources and Recent Activity (latest system events).
 */
import Link from "next/link";
import { prisma } from "@/lib/db";
import { SCHOOL_TYPES } from "@/lib/constants";
import { logActionLabel } from "@/lib/constants";

export const dynamic = "force-dynamic";

const DEPT_META: Record<string, { label: string; accent: string; bg: string }> = {
  "E&SED": { label: "E&SED Department", accent: "#2f7a44", bg: "#e5f3e8" },
  ESEF: { label: "ESEF Department", accent: "#2563ac", bg: "#e8effa" },
  MAEF: { label: "MAEF Department", accent: "#a06a10", bg: "#fdf3e3" },
  Outsourced: { label: "Outsourced Department", accent: "#7442a8", bg: "#f3e9fa" },
  "Double Shift": { label: "Double Shift Department", accent: "#0e7d8a", bg: "#e9f6f8" },
};

function pct(part: number, whole: number): string {
  if (!whole) return "0.0";
  return ((part / whole) * 100).toFixed(1);
}

function fmt(n: number): string {
  return n.toLocaleString("en-GB");
}

function timeAgo(date: Date): string {
  const secs = Math.max(1, Math.floor((Date.now() - date.getTime()) / 1000));
  if (secs < 60) return secs + " second" + (secs === 1 ? "" : "s") + " ago";
  const mins = Math.floor(secs / 60);
  if (mins < 60) return mins + " minute" + (mins === 1 ? "" : "s") + " ago";
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return hrs + " hour" + (hrs === 1 ? "" : "s") + " ago";
  const days = Math.floor(hrs / 24);
  if (days < 30) return days + " day" + (days === 1 ? "" : "s") + " ago";
  const months = Math.floor(days / 30);
  return months + " month" + (months === 1 ? "" : "s") + " ago";
}

const ACTIVITY_ICON: Record<string, { icon: string; bg: string; color: string; href: string }> = {
  login: { icon: "fas fa-right-to-bracket", bg: "#e8effa", color: "#2563ac", href: "/admin/system-logs?action_type=login" },
  generate_paper: { icon: "fas fa-file-pdf", bg: "#f3e9fa", color: "#7442a8", href: "/admin/generated-papers" },
  student_promotion: { icon: "fas fa-arrow-up-right-dots", bg: "#e5f3e8", color: "#2f7a44", href: "/admin/promotion-progress" },
  promotion_undo: { icon: "fas fa-rotate-left", bg: "#fdf3e3", color: "#a06a10", href: "/admin/system-logs" },
  school_registered: { icon: "fas fa-school", bg: "#e5f3e8", color: "#2f7a44", href: "/admin/schools" },
  results_recorded: { icon: "fas fa-chart-bar", bg: "#fdf3e3", color: "#a06a10", href: "/admin/admin/results" },
};

export default async function AdminDashboardPage() {
  const [
    schoolCount,
    studentCount,
    districtCount,
    tehsilCount,
    gradeCount,
    subjectCount,
    activeQuestions,
    schoolsLite,
    studentBySchool,
    enrollmentByYear,
    recentLogs,
  ] = await Promise.all([
    prisma.school.count(),
    prisma.student.count(),
    prisma.district.count(),
    prisma.tehsil.count(),
    prisma.grade.count(),
    prisma.subject.count(),
    prisma.itemBankQuestion.count({ where: { isActive: true } }),
    prisma.school.findMany({ select: { id: true, schoolType: true, zone: true, isActive: true } }),
    prisma.student.groupBy({ by: ["schoolId"], _count: { _all: true } }),
    prisma.student.groupBy({ by: ["academicYear"], _count: { _all: true }, orderBy: { academicYear: "asc" } }),
    prisma.systemLog.findMany({ orderBy: { createdAt: "desc" }, take: 6 }),
  ]);

  // ── Schools Overview by department type ──
  const typeCount = new Map<string, number>();
  for (const s of schoolsLite) {
    const key = SCHOOL_TYPES.includes(s.schoolType as (typeof SCHOOL_TYPES)[number]) ? s.schoolType : "E&SED";
    typeCount.set(key, (typeCount.get(key) ?? 0) + 1);
  }
  const typeRows = SCHOOL_TYPES.map((t) => ({ type: t, count: typeCount.get(t) ?? 0 })).sort((a, b) => b.count - a.count);
  const maxType = Math.max(1, ...typeRows.map((r) => r.count));

  // ── Department Statistics (per department, per zone) ──
  const schoolDept = new Map<number, { type: string; zone: string }>();
  for (const s of schoolsLite) schoolDept.set(s.id, { type: s.schoolType, zone: s.zone });
  const deptStats = new Map<string, { schools: number; students: number; zones: Record<string, { schools: number; students: number }> }>();
  for (const t of SCHOOL_TYPES) deptStats.set(t, { schools: 0, students: 0, zones: { "Summer Zone": { schools: 0, students: 0 }, "Winter Zone": { schools: 0, students: 0 } } });
  for (const s of schoolsLite) {
    const d = deptStats.get(s.schoolType) ?? deptStats.get("E&SED")!;
    d.schools += 1;
    const z = d.zones[s.zone] ?? { schools: 0, students: 0 };
    z.schools += 1;
    d.zones[s.zone] = z;
  }
  for (const row of studentBySchool) {
    const dept = schoolDept.get(row.schoolId);
    if (!dept) continue;
    const d = deptStats.get(dept.type) ?? deptStats.get("E&SED")!;
    d.students += row._count._all;
    const z = d.zones[dept.zone] ?? { schools: 0, students: 0 };
    z.students += row._count._all;
    d.zones[dept.zone] = z;
  }
  const departments = Array.from(deptStats.entries())
    .filter(([type, st]) => st.schools > 0 || st.students > 0 || type === "E&SED" || type === "ESEF" || type === "MAEF" || type === "Outsourced")
    .map(([type, st]) => ({ type, ...st }));

  // ── Enrollment history ──
  const years = enrollmentByYear.slice(-6);
  const maxYear = Math.max(1, ...years.map((y) => y._count._all));
  const totalDistrictSchools = new Set(schoolsLite.map((s) => s.id)).size;

  const kpis = [
    { label: "Total Schools", value: fmt(schoolCount), hint: "Registered institutions", icon: "fas fa-school", bg: "#e5f3e8", color: "#2f7a44", href: "/admin/schools" },
    { label: "Total Students", value: fmt(studentCount), hint: "Enrolled students", icon: "fas fa-users", bg: "#e8effa", color: "#2563ac", href: "/admin/enrollment-reports" },
    { label: "Total Districts", value: fmt(districtCount), hint: "Active districts", icon: "fas fa-map", bg: "#fdf3e3", color: "#a06a10", href: "/admin/districts" },
    { label: "Total Tehsils", value: fmt(tehsilCount), hint: "Active tehsils", icon: "fas fa-location-dot", bg: "#f3e9fa", color: "#7442a8", href: "/admin/tehsils" },
  ];

  return (
    <>
      <div className="admin-page-head">
        <div>
          <h4>Admin Dashboard</h4>
          <p className="admin-page-sub">Live platform overview — schools, students, departments and activity.</p>
        </div>
        <Link href="/admin/system-logs" className="btn btn-sm btn-outline-success"><i className="fas fa-clipboard-list mr-1" /> View Logs</Link>
      </div>

      {/* KPI cards */}
      <div className="admin-stat-grid mb-4">
        {kpis.map((k) => (
          <Link key={k.label} href={k.href} className="text-decoration-none">
            <div className="admin-stat-card admin-kpi h-100">
              <div className="admin-stat">
                <div className="icon" style={{ background: k.bg, color: k.color, width: 46, height: 46, flexShrink: 0, borderRadius: 12, display: "flex", alignItems: "center", justifyContent: "center" }}>
                  <i className={k.icon} />
                </div>
                <div className="min-w-0">
                  <div className="admin-stat-card__label">{k.label}</div>
                  <div className="admin-stat-card__value">{k.value}</div>
                  <div className="admin-stat-card__hint">{k.hint}</div>
                </div>
              </div>
            </div>
          </Link>
        ))}
      </div>

      <div className="row mb-4">
        {/* Schools Overview by department type */}
        <div className="col-lg-6 mb-3">
          <div className="admin-card h-100">
            <div className="card-header d-flex align-items-center justify-content-between flex-wrap gap-2">
              <div>
                <div className="small text-uppercase text-muted" style={{ letterSpacing: "0.06em", fontSize: "0.68rem", fontWeight: 600 }}>Distribution</div>
                <h6 className="mb-0 font-weight-bold">Schools Overview</h6>
                <small className="text-muted">Registered schools by department type</small>
              </div>
              <span className="badge badge-active">{fmt(schoolCount)} total</span>
            </div>
            <div className="card-body">
              {schoolCount === 0 ? (
                <p className="text-muted small mb-0">No schools registered yet.</p>
              ) : (
                <>
                  <div className="small text-muted mb-3">
                    {typeRows.filter((r) => r.count > 0).map((r) => r.type + ": " + fmt(r.count) + " schools (" + pct(r.count, schoolCount) + "%)").join(" · ")}
                  </div>
                  {typeRows.map((r) => (
                    <div className="admin-hbar" key={r.type}>
                      <div className="admin-hbar__top">
                        <span className="font-weight-semibold">{r.type}</span>
                        <span className="text-muted">{fmt(r.count)} <span className="ml-1">({pct(r.count, schoolCount)}%)</span></span>
                      </div>
                      <div className="admin-hbar__track">
                        <div className="admin-hbar__fill" style={{ width: Math.max(r.count > 0 ? 3 : 0, Math.round((r.count / maxType) * 100)) + "%" }} />
                      </div>
                    </div>
                  ))}
                  <div className="small text-muted mt-2">
                    <i className="fas fa-circle-info mr-1" /> {fmt(totalDistrictSchools)} schools in this dataset · {fmt(studentCount)} students enrolled.
                  </div>
                </>
              )}
            </div>
          </div>
        </div>

        {/* Enrollment History */}
        <div className="col-lg-6 mb-3">
          <div className="admin-card h-100">
            <div className="card-header d-flex align-items-center justify-content-between flex-wrap gap-2">
              <div>
                <div className="small text-uppercase text-muted" style={{ letterSpacing: "0.06em", fontSize: "0.68rem", fontWeight: 600 }}>Enrollment History</div>
                <h6 className="mb-0 font-weight-bold">Students Trend</h6>
                <small className="text-muted">Students recorded by academic year</small>
              </div>
              <span className="badge badge-light border text-dark">{years.length} year{years.length === 1 ? "" : "s"}</span>
            </div>
            <div className="card-body">
              {years.length === 0 ? (
                <p className="text-muted small mb-0">No students recorded yet.</p>
              ) : (
                <>
                  <div className="admin-trend" role="img" aria-label="Students recorded by academic year">
                    {years.map((y) => (
                      <div className="admin-trend__col" key={y.academicYear}>
                        <div className="admin-trend__bar-wrap">
                          <span className="admin-trend__value">{fmt(y._count._all)}</span>
                          <div className="admin-trend__bar" style={{ height: Math.max(4, Math.round((y._count._all / maxYear) * 100)) + "%" }} title={y.academicYear + ": " + fmt(y._count._all) + " students"} />
                        </div>
                        <small>{y.academicYear}</small>
                      </div>
                    ))}
                  </div>
                  <div className="small text-muted mt-2">
                    {years.map((y) => y.academicYear + ": " + fmt(y._count._all) + " students").join(" · ")}
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Department Statistics */}
      <div className="admin-card mb-4">
        <div className="card-header">
          <div className="small text-uppercase text-muted" style={{ letterSpacing: "0.06em", fontSize: "0.68rem", fontWeight: 600 }}>Department Statistics</div>
          <h6 className="mb-0 font-weight-bold">School network by department</h6>
          <small className="text-muted">Summer and winter zone breakdown</small>
        </div>
        <div className="card-body">
          <div className="admin-dept-grid">
            {departments.map((d) => {
              const meta = DEPT_META[d.type] ?? { label: d.type + " Department", accent: "#2f7a44", bg: "#e5f3e8" };
              const summer = d.zones["Summer Zone"] ?? { schools: 0, students: 0 };
              const winter = d.zones["Winter Zone"] ?? { schools: 0, students: 0 };
              return (
                <div className="admin-dept" key={d.type} style={{ borderTop: "3px solid " + meta.accent }}>
                  <div className="d-flex align-items-center gap-2">
                    <span className="badge text-white" style={{ background: meta.accent }}>{d.type}</span>
                    <span className="admin-dept__title">{meta.label}</span>
                  </div>
                  <div className="admin-dept__nums">
                    <div><strong>{fmt(d.schools)}</strong><span>Schools</span></div>
                    <div><strong>{fmt(d.students)}</strong><span>Students</span></div>
                  </div>
                  <div className="admin-hbar mb-2">
                    <div className="admin-hbar__top"><span>Summer Zone · {pct(summer.schools, d.schools)}%</span><span className="text-muted">{fmt(summer.schools)} schools · {fmt(summer.students)} students</span></div>
                    <div className="admin-hbar__track"><div className="admin-hbar__fill" style={{ width: pct(summer.schools, d.schools) + "%", background: meta.accent }} /></div>
                  </div>
                  <div className="admin-hbar mb-0">
                    <div className="admin-hbar__top"><span>Winter Zone · {pct(winter.schools, d.schools)}%</span><span className="text-muted">{fmt(winter.schools)} schools · {fmt(winter.students)} students</span></div>
                    <div className="admin-hbar__track"><div className="admin-hbar__fill" style={{ width: pct(winter.schools, d.schools) + "%", background: "#9fc7a9" }} /></div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      <div className="row mb-4">
        {/* Academic Resources */}
        <div className="col-lg-5 mb-3">
          <div className="admin-card h-100">
            <div className="card-header">
              <div className="small text-uppercase text-muted" style={{ letterSpacing: "0.06em", fontSize: "0.68rem", fontWeight: 600 }}>Academic Resources</div>
              <h6 className="mb-0 font-weight-bold">Curriculum and item bank</h6>
              <small className="text-muted">Live resource totals</small>
            </div>
            <div className="card-body">
              <div className="row text-center">
                <div className="col-4 mb-2">
                  <Link href="/admin/grades" className="text-decoration-none d-block p-2 rounded" style={{ background: "#f8fbf9" }}>
                    <div className="admin-stat-card__label">Grades</div>
                    <div className="admin-stat-card__value">{gradeCount}</div>
                    <div className="admin-stat-card__hint">Available grade levels</div>
                  </Link>
                </div>
                <div className="col-4 mb-2">
                  <Link href="/admin/subjects" className="text-decoration-none d-block p-2 rounded" style={{ background: "#f8fbf9" }}>
                    <div className="admin-stat-card__label">Subjects</div>
                    <div className="admin-stat-card__value">{subjectCount}</div>
                    <div className="admin-stat-card__hint">Available subjects</div>
                  </Link>
                </div>
                <div className="col-4 mb-2">
                  <Link href="/admin/item-bank" className="text-decoration-none d-block p-2 rounded" style={{ background: "#f8fbf9" }}>
                    <div className="admin-stat-card__label">Active Questions</div>
                    <div className="admin-stat-card__value">{fmt(activeQuestions)}</div>
                    <div className="admin-stat-card__hint">Available in item bank</div>
                  </Link>
                </div>
              </div>
              <div className="mt-3 d-flex flex-wrap gap-2">
                <Link href="/admin/item-bank/create" className="btn btn-sm btn-success"><i className="fas fa-plus mr-1" /> Add Item</Link>
                <Link href="/admin/admin-paper-generator" className="btn btn-sm btn-outline-success"><i className="fas fa-wand-magic-sparkles mr-1" /> Create Paper</Link>
                <Link href="/admin/paper-formats" className="btn btn-sm btn-outline-secondary"><i className="fas fa-table-list mr-1" /> Paper Formats</Link>
              </div>
            </div>
          </div>
        </div>

        {/* Recent Activity */}
        <div className="col-lg-7 mb-3">
          <div className="admin-card h-100">
            <div className="card-header d-flex align-items-center justify-content-between flex-wrap gap-2">
              <div>
                <div className="small text-uppercase text-muted" style={{ letterSpacing: "0.06em", fontSize: "0.68rem", fontWeight: 600 }}>Recent Activity</div>
                <h6 className="mb-0 font-weight-bold">Latest system events</h6>
                <small className="text-muted">Latest paper, promotion, school, and result events</small>
              </div>
              <Link href="/admin/system-logs" className="small">View logs <i className="fas fa-arrow-right ml-1" /></Link>
            </div>
            <div className="card-body">
              {recentLogs.length === 0 ? (
                <p className="text-muted small mb-0">No system events yet. Activity appears as schools log in, generate papers and record results.</p>
              ) : (
                <ul className="admin-activity">
                  {recentLogs.map((ev) => {
                    const meta = ACTIVITY_ICON[ev.actionType] ?? { icon: "fas fa-circle-dot", bg: "#e5f3e8", color: "#2f7a44", href: "/admin/system-logs" };
                    return (
                      <li key={ev.id}>
                        <Link href={meta.href} className="admin-activity__item">
                          <span className="admin-activity__icon" style={{ background: meta.bg, color: meta.color }}><i className={meta.icon} /></span>
                          <span className="min-w-0 flex-grow-1">
                            <span className="admin-activity__title d-block">{logActionLabel(ev.actionType)}</span>
                            <span className="admin-activity__desc d-block">
                              {ev.schoolName || "System"}{ev.tehsilName ? " · " + ev.tehsilName : ""} — {ev.description}
                            </span>
                          </span>
                          <span className="small text-muted text-nowrap">{timeAgo(ev.createdAt)}</span>
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
