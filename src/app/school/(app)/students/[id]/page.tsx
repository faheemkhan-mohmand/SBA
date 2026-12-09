/**
 * SBA Portal — Community Project
 * /school/students/[id] — Student Details (exact replica sections:
 * Personal Information, Current Enrollment, Enrollment History).
 */
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { prisma } from "@/lib/db";
import { getSession } from "@/lib/auth";

function fmtDate(d: Date | null) {
  if (!d) return "—";
  return d.toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" });
}

export default async function StudentViewPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const session = await getSession();
  if (!session) redirect("/school/login");

  const { id } = await params;
  const studentId = Number(id);
  if (!Number.isInteger(studentId)) notFound();

  const student = await prisma.student.findFirst({
    where: { id: studentId, schoolId: session.schoolId },
    include: { grade: true, results: { include: { subject: true }, orderBy: { createdAt: "desc" } } },
  });
  if (!student) notFound();

  return (
    <section className="section">
      <div className="page-header p-2">
        <h4 className="page-title font-weight-bold">Student Details</h4>
      </div>

      <div className="row">
        {/* Profile summary */}
        <div className="col-lg-4 mb-4">
          <div className="card shadow-sm h-100">
            <div className="card-body text-center">
              <div
                className="avatar bg-primary-light text-primary rounded-circle d-flex align-items-center justify-content-center mx-auto mb-3"
                style={{ width: 84, height: 84, fontSize: "2rem" }}
              >
                <i className="fas fa-user" />
              </div>
              <h4 className="font-weight-bold mb-1">{student.studentName}</h4>
              <p className="text-muted mb-2">{student.studentCode}</p>
              <span className={`badge ${student.status === "active" ? "badge-success" : "badge-secondary"}`}>
                {student.status}
              </span>
              <div className="mt-4">
                <Link href={`/school/students/${student.id}/edit`} className="btn btn-warning btn-sm mr-1">
                  <i className="fa fa-edit" /> Edit
                </Link>
                <Link href="/school/students" className="btn btn-secondary btn-sm">
                  <i className="fa fa-arrow-left" /> Back
                </Link>
              </div>
            </div>
          </div>
        </div>

        {/* Personal Information + Current Enrollment */}
        <div className="col-lg-8">
          <div className="card shadow-sm mb-4">
            <div className="card-header border-bottom">
              <h5 className="mb-0 font-weight-bold">
                <i className="fas fa-id-card text-primary mr-2" /> Personal Information
              </h5>
            </div>
            <div className="card-body">
              <div className="row g-3">
                <div className="col-md-6">
                  <div className="info-item">
                    <span className="info-label">Student Name</span>
                    <p className="info-value fw-medium">{student.studentName}</p>
                  </div>
                </div>
                <div className="col-md-6">
                  <div className="info-item">
                    <span className="info-label">Father Name</span>
                    <p className="info-value fw-medium">{student.fatherName ?? "—"}</p>
                  </div>
                </div>
                <div className="col-md-6">
                  <div className="info-item">
                    <span className="info-label">Gender</span>
                    <p className="info-value fw-medium">{student.gender ?? "—"}</p>
                  </div>
                </div>
                <div className="col-md-6">
                  <div className="info-item">
                    <span className="info-label">Date of Birth</span>
                    <p className="info-value fw-medium">{fmtDate(student.dateOfBirth)}</p>
                  </div>
                </div>
                <div className="col-md-6">
                  <div className="info-item">
                    <span className="info-label">B-Form / CNIC</span>
                    <p className="info-value fw-medium">{student.bForm ?? "—"}</p>
                  </div>
                </div>
                <div className="col-md-6">
                  <div className="info-item">
                    <span className="info-label">Student ID</span>
                    <p className="info-value fw-medium">{student.studentCode}</p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="card shadow-sm">
            <div className="card-header border-bottom">
              <h5 className="mb-0 font-weight-bold">
                <i className="fas fa-school text-primary mr-2" /> Current Enrollment
              </h5>
            </div>
            <div className="card-body">
              <div className="row g-3">
                <div className="col-md-4">
                  <div className="info-item">
                    <span className="info-label">Grade</span>
                    <p className="info-value fw-medium">{student.grade.name}</p>
                  </div>
                </div>
                <div className="col-md-4">
                  <div className="info-item">
                    <span className="info-label">Section</span>
                    <p className="info-value fw-medium">{student.section ?? "—"}</p>
                  </div>
                </div>
                <div className="col-md-4">
                  <div className="info-item">
                    <span className="info-label">Academic Year</span>
                    <p className="info-value fw-medium">{student.academicYear}</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Enrollment History */}
        <div className="col-lg-12 mb-4">
          <div className="card shadow-sm">
            <div className="card-header border-bottom">
              <h5 className="mb-0 font-weight-bold">
                <i className="fas fa-history text-primary mr-2" /> Enrollment History
              </h5>
            </div>
            <div className="card-body">
              <div className="table-responsive">
                <table className="table table-hover mb-0">
                  <thead>
                    <tr>
                      <th>Academic Year</th>
                      <th>Grade</th>
                      <th>Status</th>
                      <th>Results Recorded</th>
                      <th>Subjects</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td>{student.academicYear}</td>
                      <td>{student.grade.name}</td>
                      <td className="text-capitalize">{student.status}</td>
                      <td>{student.results.length}</td>
                      <td>
                        {student.results
                          .map((r) => r.subject.name)
                          .filter((v, i, a) => a.indexOf(v) === i)
                          .join(", ") || "—"}
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
