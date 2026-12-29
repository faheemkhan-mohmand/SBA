/**
 * SBA Portal — Community Project
 * /admin/results v3.2 — platform-wide results with rich filters
 * (school, type, semester, district, student search), pagination and
 * CSV export. The "control everything" analytics view.
 */
import Link from "next/link";
import { prisma } from "@/lib/db";

export const dynamic = "force-dynamic";

const PER_PAGE = 50;

function gradeFor(pct: number): string {
  if (pct >= 80) return "A+";
  if (pct >= 70) return "A";
  if (pct >= 60) return "B";
  if (pct >= 50) return "C";
  if (pct >= 40) return "D";
  return "F";
}

export default async function AdminResultsPage({
  searchParams,
}: {
  searchParams: Promise<{
    school_id?: string;
    type?: string;
    semester?: string;
    district?: string;
    q?: string;
    page?: string;
  }>;
}) {
  const sp = await searchParams;
  const schoolId = sp.school_id ? Number(sp.school_id) : 0;
  const type = sp.type === "formative" || sp.type === "semester" ? sp.type : "";
  const semester = sp.semester === "1" || sp.semester === "2" ? Number(sp.semester) : 0;
  const district = (sp.district ?? "").trim();
  const q = (sp.q ?? "").trim();
  const page = Math.max(1, Number(sp.page) || 1);

  const where: Record<string, unknown> = {};
  if (schoolId) where.schoolId = schoolId;
  if (type) where.paperType = type;
  if (semester) where.semester = semester;
  if (district) where.school = { district };
  if (q) {
    where.student = {
      OR: [
        { studentName: { contains: q } },
        { studentCode: { contains: q } },
      ],
    };
  }

  const [results, schools, districts, total, avgRow, schoolsReporting] = await Promise.all([
    prisma.result.findMany({
      where,
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * PER_PAGE,
      take: PER_PAGE,
      include: {
        school: { select: { name: true, emisCode: true } },
        student: { select: { studentName: true, studentCode: true } },
        grade: { select: { name: true } },
        subject: { select: { name: true } },
      },
    }),
    prisma.school.findMany({
      orderBy: { name: "asc" },
      select: { id: true, name: true, emisCode: true },
    }),
    prisma.school.findMany({
      distinct: ["district"],
      orderBy: { district: "asc" },
      select: { district: true },
    }),
    prisma.result.count({ where }),
    prisma.result.aggregate({ where, _avg: { obtainedMarks: true } }),
    prisma.result.groupBy({ by: ["schoolId"], where, _count: { _all: true } }),
  ]);

  const pages = Math.max(1, Math.ceil(total / PER_PAGE));
  const avgPct =
    avgRow._avg.obtainedMarks !== null ? Math.round(avgRow._avg.obtainedMarks) : null;

  const exportParams = new URLSearchParams({
    ...(schoolId ? { school_id: String(schoolId) } : {}),
    ...(type ? { type } : {}),
    ...(semester ? { semester: String(semester) } : {}),
    ...(district ? { district } : {}),
    ...(q ? { q } : {}),
  }).toString();

  function pageUrl(p: number) {
    const params = new URLSearchParams(exportParams);
    params.set("page", String(p));
    return `/admin/results?${params.toString()}`;
  }

  return (
    <>
      <div className="d-flex flex-wrap align-items-center justify-content-between mb-4 gap-2">
        <div>
          <h4 className="mb-1 font-weight-bold">Results Overview</h4>
          <p className="text-muted small mb-0">
            Every recorded result across all schools — monitor performance platform-wide.
          </p>
        </div>
        <a
          href={`/api/admin/results/export?${exportParams}`}
          className="btn btn-outline-success btn-sm"
        >
          <i className="fas fa-file-csv mr-1" /> Export CSV
        </a>
      </div>

      {/* Stats */}
      <div className="row mb-4">
        <div className="col-6 col-md-4 mb-3">
          <div className="admin-card h-100 p-3">
            <div className="admin-stat">
              <div className="icon" style={{ background: "#e5f3e8", color: "#2f7a44" }}>
                <i className="fas fa-chart-bar" />
              </div>
              <div>
                <h3 className="mb-0 font-weight-bold">{total}</h3>
                <small className="text-muted">Results{type ? ` (${type})` : ""}</small>
              </div>
            </div>
          </div>
        </div>
        <div className="col-6 col-md-4 mb-3">
          <div className="admin-card h-100 p-3">
            <div className="admin-stat">
              <div className="icon" style={{ background: "#e8effa", color: "#2563ac" }}>
                <i className="fas fa-school" />
              </div>
              <div>
                <h3 className="mb-0 font-weight-bold">{schoolsReporting.length}</h3>
                <small className="text-muted">Schools Reporting</small>
              </div>
            </div>
          </div>
        </div>
        <div className="col-6 col-md-4 mb-3">
          <div className="admin-card h-100 p-3">
            <div className="admin-stat">
              <div className="icon" style={{ background: "#fdf3e3", color: "#a06a10" }}>
                <i className="fas fa-percent" />
              </div>
              <div>
                <h3 className="mb-0 font-weight-bold">{avgPct !== null ? avgPct : "—"}</h3>
                <small className="text-muted">Avg Obtained Marks</small>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="admin-card mb-4">
        <div className="card-body py-3">
          <form method="get" className="admin-filters">
            <div>
              <label className="small font-weight-bold">School</label>
              <select name="school_id" className="form-control form-control-sm" defaultValue={schoolId || ""}>
                <option value="">All schools</option>
                {schools.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name} (EMIS {s.emisCode})
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="small font-weight-bold">Paper Type</label>
              <select name="type" className="form-control form-control-sm" defaultValue={type}>
                <option value="">All types</option>
                <option value="semester">Semester</option>
                <option value="formative">Formative</option>
              </select>
            </div>
            <div>
              <label className="small font-weight-bold">Semester</label>
              <select
                name="semester"
                className="form-control form-control-sm"
                defaultValue={semester || ""}
              >
                <option value="">All</option>
                <option value="1">Semester 1</option>
                <option value="2">Semester 2</option>
              </select>
            </div>
            <div>
              <label className="small font-weight-bold">District</label>
              <select name="district" className="form-control form-control-sm" defaultValue={district}>
                <option value="">All districts</option>
                {districts.map((d) => (
                  <option key={d.district} value={d.district}>{d.district}</option>
                ))}
              </select>
            </div>
            <div className="admin-filters__grow">
              <label className="small font-weight-bold">Student</label>
              <input
                type="search"
                name="q"
                className="form-control form-control-sm"
                placeholder="Name or student ID…"
                defaultValue={q}
              />
            </div>
            <div className="admin-filters__btns">
              <button type="submit" className="btn btn-sm btn-primary btn-block">
                <i className="fas fa-filter mr-1" /> Apply
              </button>
              <Link href="/admin/results" className="btn btn-sm btn-outline-secondary btn-block">
                Reset
              </Link>
            </div>
          </form>
        </div>
      </div>

      {/* Results table */}
      <div className="admin-card">
        <div className="card-header d-flex flex-wrap align-items-center justify-content-between gap-2">
          <h6 className="mb-0 font-weight-bold">
            <i className="fas fa-list mr-1" /> Results ({total})
          </h6>
          <small className="text-muted">
            Page {page} of {pages}
          </small>
        </div>
        <div className="table-responsive">
          <table className="table table-hover admin-table admin-table--stack mb-0">
            <thead>
              <tr>
                <th>School</th>
                <th>Student</th>
                <th>Grade</th>
                <th>Subject</th>
                <th>Type</th>
                <th>Sem / Month</th>
                <th>Obtained</th>
                <th>Total</th>
                <th>%</th>
                <th>Grade</th>
                <th>Mode</th>
                <th>Recorded</th>
              </tr>
            </thead>
            <tbody>
              {results.length === 0 ? (
                <tr>
                  <td colSpan={12} className="text-center py-4 text-muted">
                    No results recorded yet.
                  </td>
                </tr>
              ) : (
                results.map((r) => {
                  const pct = r.totalMarks > 0 ? (r.obtainedMarks / r.totalMarks) * 100 : 0;
                  return (
                    <tr key={r.id}>
                      <td data-label="School">
                        <Link href={`/admin/schools/${r.schoolId}`} className="text-decoration-none">
                          {r.school.name}
                        </Link>
                      </td>
                      <td data-label="Student">
                        {r.student.studentName}
                        <div className="small text-muted">{r.student.studentCode}</div>
                      </td>
                      <td data-label="Grade">{r.grade.name}</td>
                      <td data-label="Subject">{r.subject.name}</td>
                      <td data-label="Type" className="text-capitalize">{r.paperType}</td>
                      <td data-label="Sem / Month">
                        {r.paperType === "formative" ? r.month || "—" : `S${r.semester}`}
                      </td>
                      <td data-label="Obtained">
                        <strong>{r.obtainedMarks}</strong>
                      </td>
                      <td data-label="Total">{r.totalMarks}</td>
                      <td data-label="%">{pct.toFixed(1)}%</td>
                      <td data-label="Grade">
                        <span className={`badge ${pct >= 40 ? "bg-success" : "bg-danger"}`}>
                          {gradeFor(pct)}
                        </span>
                      </td>
                      <td data-label="Mode" className="text-capitalize">{r.resultType}</td>
                      <td data-label="Recorded" className="small text-muted">
                        {r.createdAt.toISOString().slice(0, 10)}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {pages > 1 ? (
          <div className="card-body py-2 d-flex flex-wrap align-items-center justify-content-between gap-2">
            <small className="text-muted">
              Showing {(page - 1) * PER_PAGE + 1}–{Math.min(page * PER_PAGE, total)} of {total}
            </small>
            <div className="btn-group">
              {page > 1 ? (
                <Link href={pageUrl(page - 1)} className="btn btn-sm btn-outline-secondary">
                  ← Prev
                </Link>
              ) : null}
              <span className="btn btn-sm btn-outline-secondary disabled">{page}</span>
              {page < pages ? (
                <Link href={pageUrl(page + 1)} className="btn btn-sm btn-outline-secondary">
                  Next →
                </Link>
              ) : null}
            </div>
          </div>
        ) : null}
      </div>
    </>
  );
}
