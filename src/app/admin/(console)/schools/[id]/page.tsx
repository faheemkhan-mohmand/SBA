/**
 * SBA Portal — Community Project
 * /admin/schools/[id] — manage one school: profile edit, password reset,
 * suspend, plus read access to its students, results and papers
 * ("admin can control and access everything").
 */
import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/db";
import SchoolEditForm from "@/components/admin/SchoolEditForm";

export default async function AdminSchoolDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const schoolId = Number(id);
  if (!Number.isInteger(schoolId)) notFound();

  const school = await prisma.school.findUnique({
    where: { id: schoolId },
    include: {
      students: {
        take: 50,
        orderBy: { id: "desc" },
        include: { grade: true },
      },
      results: {
        take: 20,
        orderBy: { createdAt: "desc" },
        include: { student: true, subject: true, grade: true },
      },
      papers: {
        take: 20,
        orderBy: { createdAt: "desc" },
        include: { grade: true, subject: true },
      },
    },
  });
  if (!school) notFound();

  return (
    <>
      <div className="d-flex flex-wrap align-items-center justify-content-between mb-4">
        <div>
          <h4 className="mb-1 font-weight-bold">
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
                school={{
                  id: school.id,
                  name: school.name,
                  emisCode: school.emisCode,
                  level: school.level,
                  zone: school.zone,
                  district: school.district,
                  tehsil: school.tehsil,
                  headTeacher: school.headTeacher,
                  phone: school.phone,
                  email: school.email,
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
                <h3 className="mb-0 font-weight-bold">{school.students.length >= 50 ? "50+" : school.students.length}</h3>
                <small className="text-muted">Students (latest 50 shown)</small>
              </div>
            </div>
            <div className="admin-stat mb-3">
              <div className="icon" style={{ background: "#fdf3e3", color: "#a06a10" }}>
                <i className="fas fa-chart-line" />
              </div>
              <div>
                <h3 className="mb-0 font-weight-bold">{school.results.length}</h3>
                <small className="text-muted">Recent results</small>
              </div>
            </div>
            <div className="admin-stat">
              <div className="icon" style={{ background: "#f3e9fa", color: "#7442a8" }}>
                <i className="fas fa-file-alt" />
              </div>
              <div>
                <h3 className="mb-0 font-weight-bold">{school.papers.length}</h3>
                <small className="text-muted">Generated papers</small>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="admin-card mb-4">
        <div className="card-header">
          <h6 className="mb-0 font-weight-bold">
            <i className="fas fa-users mr-2 text-success" /> Students
          </h6>
        </div>
        <div className="table-responsive">
          <table className="table table-hover admin-table mb-0">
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
              {school.students.length === 0 ? (
                <tr>
                  <td colSpan={6} className="text-center text-muted py-4">
                    No students yet.
                  </td>
                </tr>
              ) : (
                school.students.map((s) => (
                  <tr key={s.id}>
                    <td>{s.studentCode}</td>
                    <td>{s.studentName}</td>
                    <td>{s.fatherName ?? "—"}</td>
                    <td>{s.grade.name}</td>
                    <td>{s.section ?? "—"}</td>
                    <td className="text-capitalize">{s.status}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      <div className="row">
        <div className="col-lg-6 mb-4">
          <div className="admin-card">
            <div className="card-header">
              <h6 className="mb-0 font-weight-bold">
                <i className="fas fa-chart-line mr-2 text-success" /> Recent Results
              </h6>
            </div>
            <div className="table-responsive">
              <table className="table table-hover admin-table mb-0">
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
                        <td>{r.student.studentName}</td>
                        <td>{r.subject.name}</td>
                        <td>{r.obtainedMarks}</td>
                        <td>{r.totalMarks}</td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        <div className="col-lg-6 mb-4">
          <div className="admin-card">
            <div className="card-header">
              <h6 className="mb-0 font-weight-bold">
                <i className="fas fa-file-alt mr-2 text-success" /> Generated Papers
              </h6>
            </div>
            <div className="table-responsive">
              <table className="table table-hover admin-table mb-0">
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
                        <td>{p.grade.name}</td>
                        <td>{p.subject.name}</td>
                        <td className="text-capitalize">{p.paperType}</td>
                        <td>{p.totalMarks}</td>
                        <td>{p.createdAt.toLocaleDateString("en-GB")}</td>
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
