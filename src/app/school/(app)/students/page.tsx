/**
 * SBA Portal — Community Project
 * /school/students — Manage Students (exact replica): filter bar
 * (academic year, grade, section, status, search + Go) and the students
 * table with all columns and row actions.
 */
import Link from "next/link";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/db";
import { getSession } from "@/lib/auth";
import StudentActions from "@/components/StudentActions";
import { yearOptions } from "@/lib/years";
import { gradeOrdersForLevel } from "@/lib/reference";
import Toast from "@/components/Toast";
import type { Prisma } from "@prisma/client";

const STATUS_BADGE: Record<string, string> = {
  Active: "badge-success",
  Promoted: "badge-info",
  Retained: "badge-warning",
  Archived: "badge-secondary",
};

function fmtDate(d: Date | null): string {
  if (!d) return "—";
  return d.toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" });
}

export default async function StudentsPage({
  searchParams,
}: {
  searchParams: Promise<{
    academic_year?: string;
    grade_id?: string;
    section?: string;
    status?: string;
    search?: string;
    saved?: string;
  }>;
}) {
  const session = await getSession();
  if (!session) redirect("/school/login");

  const sp = await searchParams;
  const school = await prisma.school.findUnique({ where: { id: session.schoolId } });
  if (!school) redirect("/school/login");
  const yearList = yearOptions(school.currentAcademicYear);
  const year = sp.academic_year || school.currentAcademicYear;
  const gradeId = sp.grade_id ? Number(sp.grade_id) : undefined;
  const section = sp.section || undefined;
  const status = sp.status || undefined;
  const search = sp.search?.trim() || undefined;

  const where: Prisma.StudentWhereInput = {
    schoolId: session.schoolId,
    academicYear: year,
    ...(gradeId ? { gradeId } : {}),
    ...(section ? { section } : {}),
    ...(status ? { status } : {}),
    ...(search
      ? {
          OR: [
            { studentName: { contains: search } },
            { fatherName: { contains: search } },
          ],
        }
      : {}),
  };

  const [students, allGrades, sections] = await Promise.all([
    prisma.student.findMany({
      where,
      include: { grade: true },
      orderBy: [{ gradeId: "asc" }, { id: "asc" }],
    }),
    prisma.grade.findMany({ orderBy: { order: "asc" } }),
    prisma.student.groupBy({
      by: ["section"],
      where: { schoolId: session.schoolId, academicYear: year, section: { not: null } },
    }),
  ]);

  const sectionList = sections
    .map((s) => s.section)
    .filter((s): s is string => Boolean(s))
    .sort();

  // Live-portal behaviour: a school only sees the grades of its level
  const schoolOrders = new Set(gradeOrdersForLevel(school.level));
  const grades = allGrades.filter((g) => schoolOrders.has(g.order));

  return (
    <>
      {sp.saved ? <Toast message="Student saved successfully." /> : null}
      <section className="section">
        <div className="page-header p-2">
          <h4 className="page-title font-weight-bold">Manage Students</h4>
          <ol className="breadcrumb">
            <li className="breadcrumb-item">
              <a href="/school/dashboard" className="text-light-color">
                Home
              </a>
            </li>
            <li className="breadcrumb-item active" aria-current="page">
              Students
            </li>
          </ol>
        </div>

        {/* Filter form (exact replica) */}
        <form id="filterForm" method="GET" action="/school/students" className="mb-4">
          <div className="card shadow-sm">
            <div className="card-body">
              <div className="row align-items-end">
                <div className="col-md-2 mb-3">
                  <label>
                    <strong>Academic Year</strong>
                  </label>
                  <select name="academic_year" className="form-control" defaultValue={year}>
                    {yearList.map((y) => (
                      <option key={y} value={y}>
                        {y}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="col-md-2 mb-3">
                  <label>
                    <strong>Grade/Class</strong>
                  </label>
                  <select name="grade_id" className="form-control" defaultValue={gradeId ?? ""}>
                    <option value="">All Grades</option>
                    {grades.map((g) => (
                      <option key={g.id} value={g.id}>
                        {g.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="col-md-2 mb-3">
                  <label>
                    <strong>Section</strong>
                  </label>
                  <select name="section" className="form-control" defaultValue={section ?? ""}>
                    <option value="">All Sections</option>
                    {sectionList.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="col-md-2 mb-3">
                  <label>
                    <strong>Status</strong>
                  </label>
                  <select name="status" className="form-control" defaultValue={status ?? ""}>
                    <option value="">All Statuses</option>
                    {["Active", "Promoted", "Retained", "Archived"].map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="col-md-3 mb-3">
                  <label>
                    <strong>Search</strong>
                  </label>
                  <input
                    type="text"
                    name="search"
                    id="studentSearch"
                    className="form-control"
                    defaultValue={search ?? ""}
                    placeholder="Student name or father name..."
                  />
                </div>
                <div className="col-md-1 mb-3 d-flex align-items-end">
                  <button type="submit" className="btn btn-primary flex-fill">
                    Go
                  </button>
                </div>
              </div>
            </div>
          </div>
        </form>

        {/* Students table (exact replica columns) */}
        <div className="card shadow-sm">
          <div className="card-body table-responsive">
            <table className="table table-bordered table-hover text-center border mb-0">
              <thead>
                <tr>
                  <th>#</th>
                  <th>Student Name</th>
                  <th>Father Name</th>
                  <th>Gender</th>
                  <th>Class</th>
                  <th>Section</th>
                  <th>Roll No</th>
                  <th>Status</th>
                  <th>B-Form</th>
                  <th>Date of Birth</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {students.length === 0 ? (
                  <tr>
                    <td colSpan={11} className="text-center py-5">
                      <div className="empty-state">
                        <i className="fas fa-users fa-3x text-muted mb-3" />
                        <h5 className="text-muted">No students found</h5>
                        <p className="text-muted">
                          No students match this filter. Try changing the filters or{" "}
                          <Link href="/school/students/create">add a student</Link>.
                        </p>
                      </div>
                    </td>
                  </tr>
                ) : (
                  students.map((s, i) => (
                    <tr key={s.id}>
                      <td>{i + 1}</td>
                      <td>{s.studentName}</td>
                      <td>{s.fatherName ?? "—"}</td>
                      <td>{s.gender ?? "—"}</td>
                      <td>{s.grade.name}</td>
                      <td>{s.section ?? "—"}</td>
                      <td>{s.studentCode.split("-").pop()}</td>
                      <td>
                        <span className={`badge ${STATUS_BADGE[s.status] ?? "badge-secondary"}`}>
                          {" "}
                          {s.status}
                        </span>
                      </td>
                      <td>{s.bForm ?? "—"}</td>
                      <td>{fmtDate(s.dateOfBirth)}</td>
                      <StudentActions id={s.id} />
                    </tr>
                  ))
                )}
              </tbody>
            </table>
            <small className="table-scroll-hint">
              <i className="fa fa-arrows-h" /> Swipe horizontally to view all columns.
            </small>
          </div>
        </div>
      </section>
    </>
  );
}
