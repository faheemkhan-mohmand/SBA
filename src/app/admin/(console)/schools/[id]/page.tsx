/**
 * SBA Portal
 * /admin/schools/[id]  — manage one school: profile edit, password
 * reset, suspend, plus searchable/paginated students, recent results and
 * papers with accurate platform counts.
 */
import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/db";
import SchoolEditForm from "@/components/admin/SchoolEditForm";
import { getAcademicYears, getDefaultAcademicYear } from "@/lib/refdata";

export const dynamic = "force-dynamic";

const PER_PAGE = 20;

export default async function AdminSchoolDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ q?: string; page?: string }>;
}) {
  const { id } = await params;
  const sp = await searchParams;
  const schoolId = Number(id);
  if (!Number.isInteger(schoolId)) notFound();

  const q = (sp.q ?? "").trim();
  const page = Math.max(1, Number(sp.page) || 1);

  const school = await prisma.school.findUnique({
    where: { id: schoolId },
    include: {
      results: {
        take: 10,
        orderBy: { createdAt: "desc" },
        include: { student: true, subject: true, grade: true },
      },
      papers: {
        take: 10,
        orderBy: { createdAt: "desc" },
        include: { grade: true, subject: true },
      },
      _count: { select: { students: true, results: true, papers: true } },
    },
  });
  if (!school) notFound();

  const studentWhere: Record<string, unknown> = { schoolId };
  if (q) {
    studentWhere.OR = [
      { studentName: { contains: q } },
      { studentCode: { contains: q } },
      { fatherName: { contains: q } },
    ];
  }

  const fallback = await getDefaultAcademicYear();
  const [studentTotal, students, districts, tehsils, years] = await Promise.all([
    prisma.student.count({ where: studentWhere }),
    prisma.student.findMany({
      where: studentWhere,
      orderBy: { id: "desc" },
      skip: (page - 1) * PER_PAGE,
      take: PER_PAGE,
      include: { grade: true },
    }),
    prisma.district.findMany({ orderBy: { name: "asc" }, select: { id: true, name: true } }),
    prisma.tehsil.findMany({ orderBy: { name: "asc" }, select: { id: true, name: true, districtId: true } }),
    getAcademicYears(fallback),
  ]);
  const studentPages = Math.max(1, Math.ceil(studentTotal / PER_PAGE));

  return (
    <>
      <div className="d-flex flex-wrap align-items-center justify-content-between mb-4 gap-2">
        <div className="min-w-0">
          <h4 className="mb-1 font-weight-bold text-truncate">
            {school.name}{" "}
            <span className={`badge ${school.isActive ? "badge-active" : "badge-suspended"}`}>
              {school.isActive ? "Active" : "Suspended"}
            </span>
          </h4>
          <p className="text-muted small mb-0">
            EMIS {school.emisCode} · {school.district} / {school.tehsil} ·{" "}
            {school.currentAcademicYear}
          </p>
        </div>
        <Link href="/admin/schools" className="btn btn-sm btn-outline-secondary">
          <i className="fas fa-arrow-left mr-1" /> All schools
        </Link>
      </div>

      <div className="row">
        <div className="col-xl-8 mb-4">
          <div className="admin-card">
            <div className="card-header">
              <h6 className="mb-0 font-weight-bold">
                <i className="fas fa-sliders mr-2 text-success" /> School Settings
              </h6>
            </div>
            <div className="card-body">
              <SchoolEditForm
                districts={districts}
                tehsils={tehsils}
                years={years}
                school={{
                  id: school.id,
                  name: school.name,
                  emisCode: school.emisCode,
                  schoolType: school.schoolType,
                  level: school.level,
                  zone: school.zone,
                  district: school.district,
                  tehsil: school.tehsil,
                  districtId: school.districtId,
                  tehsilId: school.tehsilId,
                  headTeacher: school.headTeacher,
                  headTeacherPhone: school.headTeacherPhone,
                  phone: school.phone,
                  email: school.email,
                  numberOfTeachers: school.numberOfTeachers,
                  gender: school.gender,
                  currentAcademicYear: school.currentAcademicYear,
                  isActive: school.isActive,
                }}
              />
            </div>
          </div>
        </div>

        <div className="col-xl-4 mb-4">
          <div className="admin-card mb-4 p-3">
            <div className="admin-stat mb-3">
              <div className="icon" style={{ background: "#e8effa", color: "#2563ac" }}>
                <i className="fas fa-users" />
              </div>
              <div>
                <h3 className="mb-0 font-weight-bold">{school._count.students}</h3>
                <small className="text-muted">Students</small>
              </div>
            </div>
            <div className="admin-stat mb-3">
              <div className="icon" style={{ background: "#fdf3e3", color: "#a06a10" }}>
                <i className="fas fa-chart-line" />
              </div>
              <div>
                <h3 className="mb-0 font-weight-bold">{school._count.results}</h3>
                <small className="text-muted">Results recorded</small>
              </div>
            </div>
            <div className="admin-stat">
              <div className="icon" style={{ background: "#f3e9fa", color: "#7442a8" }}>
                <i className="fas fa-file-alt" />
              </div>
              <div>
                <h3 className="mb-0 font-weight-bold">{school._count.papers}</h3>
                <small className="text-muted">Generated papers</small>
              </div>
            </div>
          </div>

          <div className="admin-card p-3">
            <h6 className="font-weight-bold mb-2">
              <i className="fas fa-id-card mr-2 text-success" /> School Profile
            </h6>
            <dl className="admin-dl">
              <dt>School Type</dt>
              <dd>{school.schoolType}</dd>
              <dt>School Gender</dt>
              <dd>{school.gender || "—"}</dd>
              <dt>Level</dt>
              <dd>{school.level}</dd>
              <dt>Head Teacher</dt>
              <dd>{school.headTeacher || "—"}</dd>
              <dt>Head Teacher Phone</dt>
              <dd>{school.headTeacherPhone || school.phone || "—"}</dd>
              <dt>Email</dt>
              <dd className="text-break">{school.email || "—"}</dd>
              <dt>Number of Teachers</dt>
              <dd>{school.numberOfTeachers}</dd>
              <dt>Zone</dt>
              <dd>{school.zone}</dd>
            </dl>
          </div>
        </div>
      </div>

      {/* Students */}
      <div className="admin-card mb-4">
        <div className="card-header d-flex flex-wrap align-items-center justify-content-between gap-2">
          <h6 className="mb-0 font-weight-bold">
            <i className="fas fa-users mr-2 text-success" /> Students ({studentTotal})
          </h6>
          <form method="get" className="admin-search-inline">
            <input
              type="search"
              name="q"
              className="form-control form-control-sm"
              placeholder="Search name / ID / father…"
              defaultValue={q}
            />
            <button type="submit" className="btn btn-sm btn-outline-secondary">
              <i className="fas fa-search" />
            </button>
            {q ? (
              <Link href={`/admin/schools/${school.id}`} className="btn btn-sm btn-outline-secondary">
                ×
              </Link>
            ) : null}
          </form>
        </div>
        <div className="table-responsive">
          <table className="table table-hover admin-table admin-table--stack mb-0">
            <thead>
              <tr>
                <th>Student ID</th>
                <th>Name</th>
                <th>Father</th>
                <th>Grade</th>
                <th>Section</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {students.length === 0 ? (
                <tr>
                  <td colSpan={6} className="text-center text-muted py-4">
                    {q ? "No students match this search." : "No students yet."}
                  </td>
                </tr>
              ) : (
                students.map((s) => (
                  <tr key={s.id}>
                    <td data-label="Student ID">{s.studentCode}</td>
                    <td data-label="Name">{s.studentName}</td>
                    <td data-label="Father">{s.fatherName ?? "—"}</td>
                    <td data-label="Grade">{s.grade.name}</td>
                    <td data-label="Section">{s.section ?? "—"}</td>
                    <td data-label="Status" className="text-capitalize">{s.status}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
        {studentPages > 1 ? (
          <div className="card-body py-2 d-flex align-items-center justify-content-between">
            <small className="text-muted">Page {page} of {studentPages}</small>
            <div className="btn-group">
              {page > 1 ? (
                <Link
                  href={`/admin/schools/${school.id}?q=${encodeURIComponent(q)}&page=${page - 1}`}
                  className="btn btn-sm btn-outline-secondary"
                >
                  ← Prev
                </Link>
              ) : null}
              {page < studentPages ? (
                <Link
                  href={`/admin/schools/${school.id}?q=${encodeURIComponent(q)}&page=${page + 1}`}
                  className="btn btn-sm btn-outline-secondary"
                >
                  Next →
                </Link>
              ) : null}
            </div>
          </div>
        ) : null}
      </div>

      <div className="row">
        <div className="col-lg-6 mb-4">
          <div className="admin-card h-100">
            <div className="card-header">
              <h6 className="mb-0 font-weight-bold">
                <i className="fas fa-chart-line mr-2 text-success" /> Recent Results
              </h6>
            </div>
            <div className="table-responsive">
              <table className="table table-hover admin-table admin-table--stack mb-0">
                <thead>
                  <tr>
                    <th>Student</th>
                    <th>Subject</th>
                    <th>Obtained</th>
                    <th>Total</th>
                  </tr>
                </thead>
                <tbody>
                  {school.results.length === 0 ? (
                    <tr>
                      <td colSpan={4} className="text-center text-muted py-4">
                        No results yet.
                      </td>
                    </tr>
                  ) : (
                    school.results.map((r) => (
                      <tr key={r.id}>
                        <td data-label="Student">{r.student.studentName}</td>
                        <td data-label="Subject">{r.subject.name}</td>
                        <td data-label="Obtained">{r.obtainedMarks}</td>
                        <td data-label="Total">{r.totalMarks}</td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        <div className="col-lg-6 mb-4">
          <div className="admin-card h-100">
            <div className="card-header">
              <h6 className="mb-0 font-weight-bold">
                <i className="fas fa-file-alt mr-2 text-success" /> Generated Papers
              </h6>
            </div>
            <div className="table-responsive">
              <table className="table table-hover admin-table admin-table--stack mb-0">
                <thead>
                  <tr>
                    <th>Grade</th>
                    <th>Subject</th>
                    <th>Type</th>
                    <th>Marks</th>
                    <th>Created</th>
                  </tr>
                </thead>
                <tbody>
                  {school.papers.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="text-center text-muted py-4">
                        No papers generated yet.
                      </td>
                    </tr>
                  ) : (
                    school.papers.map((p) => (
                      <tr key={p.id}>
                        <td data-label="Grade">{p.grade.name}</td>
                        <td data-label="Subject">{p.subject.name}</td>
                        <td data-label="Type" className="text-capitalize">{p.paperType}</td>
                        <td data-label="Marks">{p.totalMarks}</td>
                        <td data-label="Created" className="small">{p.createdAt.toLocaleDateString("en-GB")}</td>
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
