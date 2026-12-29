/**
 * SBA Portal — Community Project
 * Admin overview v3.2: platform KPIs, 6-month results trend, district
 * breakdown, live paper windows, recent activity and quick actions.
 */
import Link from "next/link";
import { prisma } from "@/lib/db";

export const dynamic = "force-dynamic";

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

function last6Months(): { key: string; label: string }[] {
  const now = new Date();
  const out: { key: string; label: string }[] = [];
  for (let i = 5; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    out.push({
      key: `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`,
      label: MONTHS[d.getMonth()],
    });
  }
  return out;
}

export default async function AdminOverviewPage() {
  const months = last6Months();
  const since = new Date();
  since.setMonth(since.getMonth() - 5);
  since.setDate(1);

  const [
    schoolCount,
    activeSchools,
    studentCount,
    resultCount,
    paperCount,
    itemCount,
    recentSchools,
    recentResults,
    districtRows,
    controls,
    grades,
    subjects,
    resultsSince,
  ] = await Promise.all([
    prisma.school.count(),
    prisma.school.count({ where: { isActive: true } }),
    prisma.student.count(),
    prisma.result.count(),
    prisma.paper.count(),
    prisma.itemBankQuestion.count({ where: { isActive: true } }),
    prisma.school.findMany({
      orderBy: { createdAt: "desc" },
      take: 6,
      select: {
        id: true,
        name: true,
        emisCode: true,
        district: true,
        isActive: true,
        createdAt: true,
        _count: { select: { students: true } },
      },
    }),
    prisma.result.findMany({
      orderBy: { createdAt: "desc" },
      take: 8,
      select: {
        id: true,
        obtainedMarks: true,
        totalMarks: true,
        createdAt: true,
        school: { select: { name: true } },
        student: { select: { studentName: true } },
        subject: { select: { name: true } },
      },
    }),
    prisma.school.groupBy({
      by: ["district"],
      _count: { _all: true },
      orderBy: { _count: { id: "desc" } },
      take: 6,
    }),
    prisma.paperControl.findMany({
      where: { isActive: true },
      orderBy: { createdAt: "desc" },
      take: 6,
    }),
    prisma.grade.findMany({ orderBy: { order: "asc" }, select: { id: true, name: true } }),
    prisma.subject.findMany({ orderBy: { name: "asc" }, select: { id: true, name: true } }),
    prisma.result.findMany({
      where: { createdAt: { gte: since } },
      select: { createdAt: true },
      take: 20000,
    }),
  ]);

  // ── trend: results recorded per month (last 6 months) ──
  const trend = months.map((m) => ({ ...m, count: 0 }));
  const trendIndex = new Map(trend.map((t) => [t.key, t]));
  for (const r of resultsSince) {
    const key = `${r.createdAt.getFullYear()}-${String(r.createdAt.getMonth() + 1).padStart(2, "0")}`;
    const slot = trendIndex.get(key);
    if (slot) slot.count += 1;
  }
  const maxTrend = Math.max(1, ...trend.map((t) => t.count));

  const gradeById = new Map(grades.map((g) => [g.id, g.name]));
  const subjectById = new Map(subjects.map((s) => [s.id, s.name]));

  const stats = [
    { icon: "fas fa-school", bg: "#e5f3e8", color: "#2f7a44", value: schoolCount, label: "Schools", href: "/admin/schools" },
    { icon: "fas fa-check-circle", bg: "#e5f3e8", color: "#2f7a44", value: activeSchools, label: "Active Schools", href: "/admin/schools?status=active" },
    { icon: "fas fa-users", bg: "#e8effa", color: "#2563ac", value: studentCount, label: "Students", href: "/admin/schools" },
    { icon: "fas fa-chart-line", bg: "#fdf3e3", color: "#a06a10", value: resultCount, label: "Results", href: "/admin/results" },
    { icon: "fas fa-file-alt", bg: "#f3e9fa", color: "#7442a8", value: paperCount, label: "Papers", href: "/admin/results" },
    { icon: "fas fa-book", bg: "#e9f6f8", color: "#0e7d8a", value: itemCount, label: "Item Bank Qs", href: "/admin/item-bank" },
  ];

  const quickActions = [
    { href: "/admin/schools", icon: "fas fa-school", title: "Add School", desc: "Register a school with EMIS login" },
    { href: "/admin/item-bank", icon: "fas fa-book", title: "Item Bank", desc: "Add / import questions" },
    { href: "/admin/blueprints", icon: "fas fa-layer-group", title: "Blueprints", desc: "Design paper structures" },
    { href: "/admin/paper-controls", icon: "fas fa-sliders", title: "Paper Windows", desc: "Open / close generation" },
    { href: "/admin/results", icon: "fas fa-chart-bar", title: "Results", desc: "Platform-wide analytics" },
    { href: "/admin/settings", icon: "fas fa-user-shield", title: "My Account", desc: "Change admin password" },
  ];

  return (
    <>
      <div className="d-flex flex-wrap align-items-center justify-content-between mb-4 gap-2">
        <div>
          <h4 className="mb-1 font-weight-bold">Platform Overview</h4>
          <p className="text-muted small mb-0">
            Everything across all schools — live analytics and management.
          </p>
        </div>
        <Link href="/admin/schools" className="btn btn-success">
          <i className="fas fa-plus mr-1" /> Manage Schools
        </Link>
      </div>

      {/* KPI cards */}
      <div className="row mb-4">
        {stats.map((s) => (
          <div className="col-6 col-md-4 col-xl-2 mb-3" key={s.label}>
            <Link href={s.href} className="text-decoration-none">
              <div className="admin-card h-100 p-3 admin-kpi">
                <div className="admin-stat">
                  <div className="icon" style={{ background: s.bg, color: s.color }}>
                    <i className={s.icon} />
                  </div>
                  <div className="min-w-0">
                    <h3 className="mb-0 font-weight-bold">{s.value}</h3>
                    <small className="text-muted">{s.label}</small>
                  </div>
                </div>
              </div>
            </Link>
          </div>
        ))}
      </div>

      <div className="row mb-4">
        {/* Trend chart */}
        <div className="col-lg-8 mb-3">
          <div className="admin-card h-100">
            <div className="card-header d-flex align-items-center justify-content-between flex-wrap gap-2">
              <h6 className="mb-0 font-weight-bold">
                <i className="fas fa-chart-area mr-2 text-success" /> Results Recorded — Last 6 Months
              </h6>
              <Link href="/admin/results" className="small">View all →</Link>
            </div>
            <div className="card-body">
              <div className="admin-trend" role="img" aria-label="Results recorded per month">
                {trend.map((t) => (
                  <div className="admin-trend__col" key={t.key}>
                    <div className="admin-trend__bar-wrap">
                      <span className="admin-trend__value">{t.count}</span>
                      <div
                        className="admin-trend__bar"
                        style={{ height: `${Math.max(4, Math.round((t.count / maxTrend) * 100))}%` }}
                        title={`${t.label}: ${t.count} results`}
                      />
                    </div>
                    <small>{t.label}</small>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Districts */}
        <div className="col-lg-4 mb-3">
          <div className="admin-card h-100">
            <div className="card-header">
              <h6 className="mb-0 font-weight-bold">
                <i className="fas fa-map-marker-alt mr-2 text-success" /> Schools by District
              </h6>
            </div>
            <div className="card-body pb-2">
              {districtRows.length === 0 ? (
                <p className="text-muted small mb-0">No schools yet.</p>
              ) : (
                districtRows.map((d) => {
                  const pct = schoolCount > 0 ? Math.round((d._count._all / schoolCount) * 100) : 0;
                  return (
                    <div className="mb-3" key={d.district}>
                      <div className="d-flex justify-content-between small mb-1">
                        <span className="font-weight-bold text-truncate">{d.district}</span>
                        <span className="text-muted">{d._count._all} ({pct}%)</span>
                      </div>
                      <div className="admin-progress">
                        <div className="admin-progress__bar" style={{ width: `${pct}%` }} />
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Paper windows + quick actions */}
      <div className="row mb-4">
        <div className="col-lg-7 mb-3">
          <div className="admin-card h-100">
            <div className="card-header d-flex align-items-center justify-content-between flex-wrap gap-2">
              <h6 className="mb-0 font-weight-bold">
                <i className="fas fa-sliders mr-2 text-success" /> Active Paper Windows
              </h6>
              <Link href="/admin/paper-controls" className="small">Manage →</Link>
            </div>
            <div className="card-body pb-2">
              {controls.length === 0 ? (
                <p className="text-muted small mb-0">
                  No active windows — schools cannot generate papers right now.
                </p>
              ) : (
                controls.map((c) => {
                  let gradeNames: string[] = [];
                  let subjectNames: string[] = [];
                  try {
                    gradeNames = (JSON.parse(c.gradeIds) as number[])
                      .map((id) => gradeById.get(id))
                      .filter((n): n is string => Boolean(n));
                    subjectNames = (JSON.parse(c.subjectIds) as number[])
                      .map((id) => subjectById.get(id))
                      .filter((n): n is string => Boolean(n));
                  } catch {
                    /* ignore malformed legacy rows */
                  }
                  const typeLabel =
                    c.paperType === "formative"
                      ? "Formative"
                      : c.semester === 1
                        ? "Semester-1"
                        : c.semester === 2
                          ? "Semester-2"
                          : "Semester";
                  return (
                    <div className="admin-window mb-2" key={c.id}>
                      <span className="badge badge-active mr-2">{typeLabel}</span>
                      <span className="small">
                        Grade {gradeNames.join(", ") || "—"} · {subjectNames.join(", ") || "—"}
                        {c.zone ? ` · ${c.zone}` : ""} · {c.academicYear}
                      </span>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>

        <div className="col-lg-5 mb-3">
          <div className="admin-card h-100">
            <div className="card-header">
              <h6 className="mb-0 font-weight-bold">
                <i className="fas fa-bolt mr-2 text-success" /> Quick Actions
              </h6>
            </div>
            <div className="card-body">
              <div className="row">
                {quickActions.map((q) => (
                  <div className="col-6 mb-2" key={q.href}>
                    <Link href={q.href} className="admin-quick">
                      <i className={q.icon} />
                      <div className="min-w-0">
                        <div className="font-weight-bold small">{q.title}</div>
                        <div className="text-muted" style={{ fontSize: "0.7rem" }}>{q.desc}</div>
                      </div>
                    </Link>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Recent activity */}
      <div className="row mb-4">
        <div className="col-lg-6 mb-3">
          <div className="admin-card h-100">
            <div className="card-header d-flex align-items-center justify-content-between">
              <h6 className="mb-0 font-weight-bold">
                <i className="fas fa-clock-rotate-left mr-2 text-success" /> Recent Schools
              </h6>
              <Link href="/admin/schools" className="small">View all →</Link>
            </div>
            <div className="table-responsive">
              <table className="table table-hover admin-table admin-table--stack mb-0">
                <thead>
                  <tr>
                    <th>School</th>
                    <th>EMIS</th>
                    <th>District</th>
                    <th>Students</th>
                    <th>Status</th>
                    <th></th>
                  </tr>
                </thead>
                <tbody>
                  {recentSchools.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="text-center text-muted py-4">
                        No schools yet — add the first one from the Schools page.
                      </td>
                    </tr>
                  ) : (
                    recentSchools.map((s) => (
                      <tr key={s.id}>
                        <td data-label="School" className="font-weight-semibold">{s.name}</td>
                        <td data-label="EMIS">{s.emisCode}</td>
                        <td data-label="District">{s.district}</td>
                        <td data-label="Students">{s._count.students}</td>
                        <td data-label="Status">
                          <span className={`badge ${s.isActive ? "badge-active" : "badge-suspended"}`}>
                            {s.isActive ? "Active" : "Suspended"}
                          </span>
                        </td>
                        <td data-label="">
                          <Link href={`/admin/schools/${s.id}`} className="btn btn-sm btn-outline-success">
                            <i className="fas fa-sliders" /> <span className="d-none d-md-inline">Manage</span>
                          </Link>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        <div className="col-lg-6 mb-3">
          <div className="admin-card h-100">
            <div className="card-header d-flex align-items-center justify-content-between">
              <h6 className="mb-0 font-weight-bold">
                <i className="fas fa-chart-line mr-2 text-success" /> Latest Results
              </h6>
              <Link href="/admin/results" className="small">View all →</Link>
            </div>
            <div className="table-responsive">
              <table className="table table-hover admin-table admin-table--stack mb-0">
                <thead>
                  <tr>
                    <th>Student</th>
                    <th>School</th>
                    <th>Subject</th>
                    <th>Marks</th>
                    <th>Date</th>
                  </tr>
                </thead>
                <tbody>
                  {recentResults.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="text-center text-muted py-4">
                        No results recorded yet.
                      </td>
                    </tr>
                  ) : (
                    recentResults.map((r) => (
                      <tr key={r.id}>
                        <td data-label="Student">{r.student.studentName}</td>
                        <td data-label="School" className="text-truncate" style={{ maxWidth: 160 }}>{r.school.name}</td>
                        <td data-label="Subject">{r.subject.name}</td>
                        <td data-label="Marks">
                          <strong>{r.obtainedMarks}</strong>/{r.totalMarks}
                        </td>
                        <td data-label="Date" className="small text-muted">
                          {r.createdAt.toLocaleDateString("en-GB")}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
