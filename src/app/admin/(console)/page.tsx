/**
 * SBA Portal — Community Project
 * Admin overview: platform stats + recent schools.
 */
import Link from "next/link";
import { prisma } from "@/lib/db";

export default async function AdminOverviewPage() {
  const [schoolCount, activeSchools, studentCount, resultCount, paperCount, itemCount, recent] =
    await Promise.all([
      prisma.school.count(),
      prisma.school.count({ where: { isActive: true } }),
      prisma.student.count(),
      prisma.result.count(),
      prisma.paper.count(),
      prisma.itemBankQuestion.count({ where: { isActive: true } }),
      prisma.school.findMany({
        orderBy: { createdAt: "desc" },
        take: 8,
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
    ]);

  const stats = [
    { icon: "fas fa-school", bg: "#e5f3e8", color: "#2f7a44", value: schoolCount, label: "Schools" },
    { icon: "fas fa-check-circle", bg: "#e5f3e8", color: "#2f7a44", value: activeSchools, label: "Active" },
    { icon: "fas fa-users", bg: "#e8effa", color: "#2563ac", value: studentCount, label: "Students" },
    { icon: "fas fa-chart-line", bg: "#fdf3e3", color: "#a06a10", value: resultCount, label: "Results" },
    { icon: "fas fa-file-alt", bg: "#f3e9fa", color: "#7442a8", value: paperCount, label: "Papers" },
    { icon: "fas fa-book", bg: "#e9f6f8", color: "#0e7d8a", value: itemCount, label: "Item Bank Qs" },
  ];

  return (
    <>
      <div className="d-flex flex-wrap align-items-center justify-content-between mb-4">
        <div>
          <h4 className="mb-1 font-weight-bold">Platform Overview</h4>
          <p className="text-muted small mb-0">
            Everything across all schools — click through to manage.
          </p>
        </div>
        <Link href="/admin/schools" className="btn btn-success">
          <i className="fas fa-plus mr-1" /> Manage Schools
        </Link>
      </div>

      <div className="row mb-4">
        {stats.map((s) => (
          <div className="col-6 col-md-4 col-xl-2 mb-3" key={s.label}>
            <div className="admin-card h-100 p-3">
              <div className="admin-stat">
                <div className="icon" style={{ background: s.bg, color: s.color }}>
                  <i className={s.icon} />
                </div>
                <div>
                  <h3 className="mb-0 font-weight-bold">{s.value}</h3>
                  <small className="text-muted">{s.label}</small>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="admin-card">
        <div className="card-header d-flex align-items-center justify-content-between">
          <h6 className="mb-0 font-weight-bold">
            <i className="fas fa-clock-rotate-left mr-2 text-success" /> Recent Schools
          </h6>
          <Link href="/admin/schools" className="small">
            View all →
          </Link>
        </div>
        <div className="table-responsive">
          <table className="table table-hover admin-table mb-0">
            <thead>
              <tr>
                <th>School</th>
                <th>EMIS</th>
                <th>District</th>
                <th>Students</th>
                <th>Registered</th>
                <th>Status</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {recent.length === 0 ? (
                <tr>
                  <td colSpan={7} className="text-center text-muted py-4">
                    No schools yet — add the first one from the Schools page.
                  </td>
                </tr>
              ) : (
                recent.map((s) => (
                  <tr key={s.id}>
                    <td className="font-weight-semibold">{s.name}</td>
                    <td>{s.emisCode}</td>
                    <td>{s.district}</td>
                    <td>{s._count.students}</td>
                    <td>{s.createdAt.toLocaleDateString("en-GB")}</td>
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
