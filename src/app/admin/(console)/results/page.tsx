/**
 * SBA Portal — Community Project
 * /admin/results — platform-wide results overview (all schools).
 * Super-admins can monitor every recorded result, filter by school,
 * paper type and semester — the "control everything" analytics view.
 */
import Link from "next/link";
import { prisma } from "@/lib/db";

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
  searchParams: Promise<{ school_id?: string; type?: string }>;
}) {
  const sp = await searchParams;
  const schoolId = sp.school_id ? Number(sp.school_id) : null;
  const type = sp.type === "formative" || sp.type === "semester" ? sp.type : null;

  const where = {
    ...(schoolId ? { schoolId } : {}),
    ...(type ? { paperType: type } : {}),
  };

  const [results, schools, schoolCount, avgRow, countRow] = await Promise.all([
    prisma.result.findMany({
      where,
      orderBy: { createdAt: "desc" },
      take: 300,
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
    prisma.result.groupBy({
      by: ["schoolId"],
      where,
      _count: { _all: true },
    }),
    prisma.result.aggregate({
      where,
      _avg: { obtainedMarks: true },
    }),
    prisma.result.count({ where }),
  ]);

  const avgPct =
    avgRow._avg.obtainedMarks !== null ? Math.round(avgRow._avg.obtainedMarks) : null;

  return (
    <>
      <div className="mb-4">
        <h4 className="mb-1 font-weight-bold">Results Overview</h4>
        <p className="text-muted small mb-0">
          Every recorded result across all schools (latest 300) — monitor performance
          platform-wide.
        </p>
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
                <h3 className="mb-0 font-weight-bold">{countRow}</h3>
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
                <h3 className="mb-0 font-weight-bold">{schoolCount.length}</h3>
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
        <div className="card-body">
          <form method="get" className="row align-items-end">
            <div className="col-md-5 mb-2">
              <label className="small font-weight-bold">School</label>
              <select name="school_id" className="form-control" defaultValue={schoolId ?? ""}>
                <option value="">All schools</option>
                {schools.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name} (EMIS {s.emisCode})
                  </option>
                ))}
              </select>
            </div>
            <div className="col-md-4 mb-2">
              <label className="small font-weight-bold">Paper Type</label>
              <select name="type" className="form-control" defaultValue={type ?? ""}>
                <option value="">All types</option>
                <option value="semester">Semester</option>
                <option value="formative">Formative</option>
              </select>
            </div>
            <div className="col-md-3 mb-2">
              <button type="submit" className="btn btn-primary btn-block">
                <i className="fas fa-filter mr-1" /> Apply Filters
              </button>
            </div>
          </form>
        </div>
      </div>

      {/* Results table */}
      <div className="admin-card">
        <div className="card-header">
          <h6 className="mb-0 font-weight-bold">
            <i className="fas fa-list mr-1" /> Results ({results.length} shown)
          </h6>
        </div>
        <div className="table-responsive">
          <table className="table table-hover admin-table mb-0">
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
                      <td>
                        <Link href={`/admin/schools/${r.schoolId}`} className="text-decoration-none">
                          {r.school.name}
                        </Link>
                      </td>
                      <td>
                        {r.student.studentName}
                        <div className="small text-muted">{r.student.studentCode}</div>
                      </td>
                      <td>{r.grade.name}</td>
                      <td>{r.subject.name}</td>
                      <td className="text-capitalize">{r.paperType}</td>
                      <td>
                        {r.paperType === "formative" ? r.month || "—" : `S${r.semester}`}
                      </td>
                      <td>
                        <strong>{r.obtainedMarks}</strong>
                      </td>
                      <td>{r.totalMarks}</td>
                      <td>{pct.toFixed(1)}%</td>
                      <td>
                        <span
                          className={`badge ${
                            pct >= 40 ? "bg-success" : "bg-danger"
                          }`}
                        >
                          {gradeFor(pct)}
                        </span>
                      </td>
                      <td className="text-capitalize">{r.resultType}</td>
                      <td className="small text-muted">
                        {r.createdAt.toISOString().slice(0, 10)}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}
