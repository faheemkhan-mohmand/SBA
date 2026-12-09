/**
 * SBA Portal — Community Project
 * /school/students/[id]/history — student history: enrollment timeline
 * and recorded results per assessment.
 */
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { prisma } from "@/lib/db";
import { getSession } from "@/lib/auth";

export default async function StudentHistoryPage({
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
    include: {
      grade: true,
      results: {
        include: { subject: true, grade: true },
        orderBy: [{ academicYear: "desc" }, { semester: "asc" }, { createdAt: "desc" }],
      },
    },
  });
  if (!student) notFound();

  return (
    <section className="section">
      <div className="page-header p-2">
        <h4 className="page-title font-weight-bold">Student History</h4>
      </div>

      <div className="card shadow-sm mb-4">
        <div className="card-body d-flex align-items-center">
          <div className="avatar bg-primary-light text-primary rounded-circle d-flex align-items-center justify-content-center mr-3">
            <i className="fas fa-user" />
          </div>
          <div>
            <h5 className="mb-0 font-weight-bold">{student.studentName}</h5>
            <p className="text-muted small mb-0">
              {student.studentCode} · {student.grade.name} · {student.academicYear}
            </p>
          </div>
          <div className="ml-auto">
            <Link href={`/school/students/${student.id}`} className="btn btn-sm btn-info mr-1">
              <i className="fa fa-eye" /> View
            </Link>
            <Link href="/school/students" className="btn btn-sm btn-secondary">
              <i className="fa fa-arrow-left" /> Back
            </Link>
          </div>
        </div>
      </div>

      <div className="card shadow-sm">
        <div className="card-header border-bottom">
          <h5 className="mb-0 font-weight-bold">
            <i className="fas fa-chart-line text-primary mr-2" /> Assessment Results
          </h5>
        </div>
        <div className="card-body table-responsive">
          {student.results.length === 0 ? (
            <div className="empty-state text-center">
              <i className="fas fa-clipboard-list fa-3x text-muted mb-3" />
              <h5 className="text-muted">No results recorded</h5>
              <p className="text-muted">Results will appear here once they are added.</p>
            </div>
          ) : (
            <table className="table table-hover mb-0">
              <thead>
                <tr>
                  <th>#</th>
                  <th>Academic Year</th>
                  <th>Grade</th>
                  <th>Subject</th>
                  <th>Semester</th>
                  <th>Obtained</th>
                  <th>Total</th>
                  <th>Percentage</th>
                  <th>Type</th>
                </tr>
              </thead>
              <tbody>
                {student.results.map((r, i) => {
                  const pct = r.totalMarks > 0 ? (r.obtainedMarks / r.totalMarks) * 100 : 0;
                  return (
                    <tr key={r.id}>
                      <td>{i + 1}</td>
                      <td>{r.academicYear}</td>
                      <td>{r.grade.name}</td>
                      <td>{r.subject.name}</td>
                      <td>S{r.semester}</td>
                      <td>{r.obtainedMarks}</td>
                      <td>{r.totalMarks}</td>
                      <td>{pct.toFixed(1)}%</td>
                      <td className="text-capitalize">{r.resultType}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </section>
  );
}
