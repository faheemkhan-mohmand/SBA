/**
 * SBA Portal — Community Project
 * /school/view-results — Results Overview filter (exact replica with the
 * portal's green-tinted filter card) and /school/view-results/filter —
 * the ranked results table (Rank, Roll No, Student Name, Obtained, Total,
 * Percentage, Status, Grade, Actions).
 */
import Link from "next/link";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/db";
import { getSession } from "@/lib/auth";
import { yearOptions } from "@/lib/years";
import { gradeOrdersForLevel } from "@/lib/reference";

const MONTHS = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

function gradeFor(pct: number): string {
  if (pct >= 80) return "A+";
  if (pct >= 70) return "A";
  if (pct >= 60) return "B";
  if (pct >= 50) return "C";
  if (pct >= 40) return "D";
  return "F";
}

export default async function ViewResultsPage({
  searchParams,
}: {
  searchParams: Promise<{
    year?: string;
    grade_id?: string;
    type?: string;
    month?: string;
    semester?: string;
  }>;
}) {
  const session = await getSession();
  if (!session) redirect("/school/login");

  const sp = await searchParams;
  const filtered = Boolean(sp.type && sp.grade_id);
  const school = await prisma.school.findUnique({ where: { id: session.schoolId } });
  if (!school) redirect("/school/login");
  const yearList = yearOptions(school.currentAcademicYear);
  const schoolOrders = new Set(gradeOrdersForLevel(school.level));
  const grades = (await prisma.grade.findMany({ orderBy: { order: "asc" } })).filter(
    (g) => schoolOrders.has(g.order)
  );

  let rows: {
    id: number;
    studentCode: string;
    studentName: string;
    obtained: number;
    total: number;
    pct: number;
    grade: string;
    status: string;
  }[] = [];

  if (filtered) {
    const semesterInt = sp.semester === "Fall" ? 2 : 1;
    const results = await prisma.result.findMany({
      where: {
        schoolId: session.schoolId,
        academicYear: sp.year || school.currentAcademicYear,
        gradeId: Number(sp.grade_id),
        paperType: sp.type as "formative" | "semester",
        ...(sp.type === "formative" ? { month: sp.month || "" } : { semester: semesterInt }),
      },
      include: { student: true },
      orderBy: { obtainedMarks: "desc" },
    });

    // Aggregate per student
    const agg = new Map<number, { obtained: number; total: number; student: (typeof results)[number]["student"] }>();
    for (const r of results) {
      const a = agg.get(r.studentId) ?? { obtained: 0, total: 0, student: r.student };
      a.obtained += r.obtainedMarks;
      a.total += r.totalMarks;
      agg.set(r.studentId, a);
    }

    rows = [...agg.entries()]
      .map(([id, a]) => {
        const pct = a.total > 0 ? (a.obtained / a.total) * 100 : 0;
        return {
          id,
          studentCode: a.student.studentCode,
          studentName: a.student.studentName,
          obtained: a.obtained,
          total: a.total,
          pct,
          grade: gradeFor(pct),
          status: pct >= 40 ? "Pass" : "Fail",
        };
      })
      .sort((a, b) => b.pct - a.pct);
  }

  return (
    <section className="section school-results-page">
      <style>{`
        .school-results-page { padding: 1.5rem 1rem; }
        .school-results-page .results-heading h4 { margin: 0 0 .35rem; color: #233b4d; font-size: 1.45rem; font-weight: 750; }
        .school-results-page .results-filter-card { max-width: 940px; margin: 0 auto; overflow: hidden; border: 1px solid #e4ece8; border-radius: 18px; background: #fff; box-shadow: 0 12px 32px rgba(31,55,79,.07); }
        .school-results-page .results-filter-heading { display: flex; align-items: center; gap: .85rem; padding: 1.25rem 1.5rem; border-bottom: 1px solid #e9f0ec; background: linear-gradient(110deg, #f4faf6, #fff); }
        .school-results-page .results-filter-icon { display: inline-flex; flex: 0 0 42px; align-items: center; justify-content: center; width: 42px; height: 42px; border-radius: 12px; background: #e0f2e7; color: #28784e; font-size: 1rem; }
        .school-results-page .results-filter-heading h5 { margin: 0 0 .15rem; color: #263d4d; font-size: 1rem; font-weight: 700; }
        .school-results-page .results-filter-heading span { color: #748579; font-size: .8rem; }
        .school-results-page .results-filter-body { padding: 1.5rem; }
        .school-results-page .results-filter-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 1.1rem 1.25rem; }
        .school-results-page .results-field { min-width: 0; margin: 0; }
        .school-results-page .results-field label { display: block; margin-bottom: .45rem; color: #344a5a; font-size: .86rem; font-weight: 700; }
        .school-results-page .results-submit-row { display: flex; justify-content: flex-end; grid-column: 1 / -1; padding-top: 1.15rem; border-top: 1px solid #edf2ee; }
        .school-results-page .results-submit-button { min-height: 44px; padding: .65rem 1.25rem; border: 0; border-radius: 9px; background: linear-gradient(120deg, #39895b, #4ca66d); color: #fff; font-weight: 700; box-shadow: 0 5px 12px rgba(57,137,91,.18); transition: transform .18s ease, box-shadow .18s ease; }
        .school-results-page .results-submit-button:hover { color: #fff; transform: translateY(-1px); box-shadow: 0 7px 16px rgba(57,137,91,.25); }
        @media (max-width: 575.98px) {
          .school-results-page .results-filter-grid { grid-template-columns: 1fr; gap: 1rem; }
          .school-results-page .results-submit-row { grid-column: auto; }
          .school-results-page .results-submit-button { width: 100%; }
        }
      `}</style>

      <div className="results-heading">
        <h4 className="text-white">Results Overview</h4>
        <p className="p-2" />
      </div>

      <div className="results-filter-card">
        <div className="results-filter-heading">
          <span className="results-filter-icon">
            <i className="fa fa-chart-line" aria-hidden="true" />
          </span>
          <div>
            <h5>Find Results</h5>
            <span>Select a grade and assessment period.</span>
          </div>
        </div>

        <div className="results-filter-body">
          <form
            method="GET"
            action="/school/view-results"
            className="results-filter-grid"
          >
            <div className="form-group results-field">
              <label>Academic Year</label>
              <select name="year" className="form-control" required defaultValue={sp.year || school.currentAcademicYear}>
                {yearList.map((y) => (
                  <option key={y} value={y}>
                    {y}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group results-field">
              <label>Select Grade</label>
              <select name="grade_id" className="form-control" required defaultValue={sp.grade_id ?? ""}>
                <option value="">Select Grade</option>
                {grades.map((g) => (
                  <option key={g.id} value={g.id}>
                    {g.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group results-field">
              <label>Paper Type</label>
              <select name="type" className="form-control" required defaultValue={sp.type ?? ""}>
                <option value="">Select Type</option>
                <option value="formative">Formative</option>
                <option value="semester">Semester</option>
              </select>
            </div>

            <div className="form-group results-field">
              <label>Select Month</label>
              <select name="month" className="form-control" defaultValue={sp.month ?? ""}>
                <option value="">Select Month</option>
                {MONTHS.map((m) => (
                  <option key={m} value={m}>
                    {m}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group results-field">
              <label>Select Semester</label>
              <select name="semester" className="form-control" defaultValue={sp.semester ?? ""}>
                <option value="">Select Semester</option>
                <option value="Spring">Spring Semester (S1)</option>
                <option value="Fall">Fall Semester (S2)</option>
              </select>
            </div>

            <div className="results-submit-row">
              <button type="submit" className="results-submit-button">
                <i className="fa fa-filter mr-1" aria-hidden="true" /> Filter Results
              </button>
            </div>
          </form>
        </div>
      </div>

      {/* Filtered results (exact replica table) */}
      {filtered ? (
        <div className="card shadow-sm mt-4">
          <div className="card-body table-responsive">
            <table className="table table-hover mb-0">
              <thead>
                <tr>
                  <th>Rank</th>
                  <th>Roll No</th>
                  <th>Student Name</th>
                  <th>Obtained</th>
                  <th>Total</th>
                  <th>Percentage</th>
                  <th>Status</th>
                  <th>Grade</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {rows.length === 0 ? (
                  <tr>
                    <td colSpan={9} className="text-center py-5">
                      <div className="empty-state">
                        <i className="fas fa-clipboard-list fa-3x text-muted mb-3" />
                        <h5 className="text-muted">No results found</h5>
                        <p className="text-muted">
                          No students have results for this selection.
                        </p>
                      </div>
                    </td>
                  </tr>
                ) : (
                  rows.map((r, i) => (
                    <tr key={r.id}>
                      <td>{i + 1}</td>
                      <td>{r.studentCode.split("-").pop()}</td>
                      <td>{r.studentName}</td>
                      <td>{r.obtained}</td>
                      <td>{r.total}</td>
                      <td>{r.pct.toFixed(1)}%</td>
                      <td>
                        <span className={`badge ${r.status === "Pass" ? "badge-success" : "badge-danger"}`}>
                          {r.status}
                        </span>
                      </td>
                      <td>{r.grade}</td>
                      <td>
                        <Link href={`/school/students/${r.id}/history`} className="btn btn-sm btn-info" title="History">
                          <i className="fa fa-history" />
                        </Link>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      ) : null}
    </section>
  );
}
