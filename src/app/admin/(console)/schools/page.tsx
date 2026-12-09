/**
 * SBA Portal — Community Project
 * /admin/schools — all schools with create form + management links.
 */
import Link from "next/link";
import { prisma } from "@/lib/db";
import SchoolCreateForm from "@/components/admin/SchoolCreateForm";

export default async function AdminSchoolsPage() {
  const schools = await prisma.school.findMany({
    orderBy: { createdAt: "desc" },
    include: { _count: { select: { students: true, results: true, papers: true } } },
  });
  const defaultYear =
    schools.find((s) => s.currentAcademicYear)?.currentAcademicYear ?? "2026-27";

  return (
    <>
      <div className="mb-4">
        <h4 className="mb-1 font-weight-bold">Schools</h4>
        <p className="text-muted small mb-0">
          Register schools, set their EMIS login passwords, suspend or manage them — each school
          only ever sees its own data.
        </p>
      </div>

      <SchoolCreateForm defaultYear={defaultYear} />

      <div className="admin-card">
        <div className="card-header">
          <h6 className="mb-0 font-weight-bold">
            <i className="fas fa-list mr-2 text-success" /> All Schools ({schools.length})
          </h6>
        </div>
        <div className="table-responsive">
          <table className="table table-hover admin-table mb-0">
            <thead>
              <tr>
                <th>School</th>
                <th>EMIS</th>
                <th>Level / Zone</th>
                <th>District / Tehsil</th>
                <th>Year</th>
                <th>Students</th>
                <th>Results</th>
                <th>Papers</th>
                <th>Status</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {schools.length === 0 ? (
                <tr>
                  <td colSpan={10} className="text-center text-muted py-4">
                    No schools yet — create the first one above.
                  </td>
                </tr>
              ) : (
                schools.map((s) => (
                  <tr key={s.id}>
                    <td className="font-weight-semibold">{s.name}</td>
                    <td>{s.emisCode}</td>
                    <td>
                      {s.level}
                      <br />
                      <small className="text-muted">{s.zone}</small>
                    </td>
                    <td>
                      {s.district}
                      <br />
                      <small className="text-muted">{s.tehsil}</small>
                    </td>
                    <td>{s.currentAcademicYear}</td>
                    <td>{s._count.students}</td>
                    <td>{s._count.results}</td>
                    <td>{s._count.papers}</td>
                    <td>
                      <span className={`badge ${s.isActive ? "badge-active" : "badge-suspended"}`}>
                        {s.isActive ? "Active" : "Suspended"}
                      </span>
                    </td>
                    <td>
                      <Link
                        href={`/admin/schools/${s.id}`}
                        className="btn btn-sm btn-outline-success"
                      >
                        <i className="fas fa-sliders" /> Manage
                      </Link>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}
