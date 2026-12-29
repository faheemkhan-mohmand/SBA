/**
 * SBA Portal — Community Project
 * /admin/schools v3.2 — searchable, filterable, paginated school
 * directory with quick suspend/activate + password reset per row.
 */
import Link from "next/link";
import { prisma } from "@/lib/db";
import SchoolCreateForm from "@/components/admin/SchoolCreateForm";
import SchoolQuickActions from "@/components/admin/SchoolQuickActions";

export const dynamic = "force-dynamic";

const PER_PAGE = 20;

export default async function AdminSchoolsPage({
  searchParams,
}: {
  searchParams: Promise<{
    q?: string;
    level?: string;
    zone?: string;
    status?: string;
    page?: string;
  }>;
}) {
  const sp = await searchParams;
  const q = (sp.q ?? "").trim();
  const level = sp.level === "Primary" || sp.level === "Middle" || sp.level === "High" ? sp.level : "";
  const zone =
    sp.zone === "Summer Zone" || sp.zone === "Winter Zone" ? sp.zone : "";
  const status = sp.status === "active" || sp.status === "suspended" ? sp.status : "";
  const page = Math.max(1, Number(sp.page) || 1);

  const where: Record<string, unknown> = {};
  if (q) {
    where.OR = [
      { name: { contains: q } },
      { emisCode: { contains: q } },
      { district: { contains: q } },
      { tehsil: { contains: q } },
    ];
  }
  if (level) where.level = level;
  if (zone) where.zone = zone;
  if (status === "active") where.isActive = true;
  if (status === "suspended") where.isActive = false;

  const [total, schools, allSchools] = await Promise.all([
    prisma.school.count({ where }),
    prisma.school.findMany({
      where,
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * PER_PAGE,
      take: PER_PAGE,
      include: { _count: { select: { students: true, results: true, papers: true } } },
    }),
    prisma.school.findMany({
      orderBy: { createdAt: "desc" },
      select: { currentAcademicYear: true },
      take: 1,
    }),
  ]);

  const pages = Math.max(1, Math.ceil(total / PER_PAGE));
  const defaultYear = allSchools[0]?.currentAcademicYear ?? "2026-27";

  function pageUrl(p: number) {
    const params = new URLSearchParams();
    if (q) params.set("q", q);
    if (level) params.set("level", level);
    if (zone) params.set("zone", zone);
    if (status) params.set("status", status);
    params.set("page", String(p));
    return `/admin/schools?${params.toString()}`;
  }

  return (
    <>
      <div className="mb-4">
        <h4 className="mb-1 font-weight-bold">Schools</h4>
        <p className="text-muted small mb-0">
          Register schools, set their EMIS login passwords, suspend or manage them — each school
          only ever sees its own data.
        </p>
      </div>

      {/* Create form (component has its own collapsible card) */}
      <SchoolCreateForm defaultYear={defaultYear} />

      {/* Filters */}
      <div className="admin-card mb-4">
        <div className="card-body py-3">
          <form method="get" className="admin-filters">
            <div className="admin-filters__grow">
              <label className="small font-weight-bold">Search</label>
              <input
                type="search"
                name="q"
                className="form-control form-control-sm"
                placeholder="Name, EMIS, district or tehsil…"
                defaultValue={q}
              />
            </div>
            <div>
              <label className="small font-weight-bold">Level</label>
              <select name="level" className="form-control form-control-sm" defaultValue={level}>
                <option value="">All levels</option>
                <option value="Primary">Primary</option>
                <option value="Middle">Middle</option>
                <option value="High">High</option>
              </select>
            </div>
            <div>
              <label className="small font-weight-bold">Zone</label>
              <select name="zone" className="form-control form-control-sm" defaultValue={zone}>
                <option value="">All zones</option>
                <option value="Summer Zone">Summer Zone</option>
                <option value="Winter Zone">Winter Zone</option>
              </select>
            </div>
            <div>
              <label className="small font-weight-bold">Status</label>
              <select name="status" className="form-control form-control-sm" defaultValue={status}>
                <option value="">All</option>
                <option value="active">Active</option>
                <option value="suspended">Suspended</option>
              </select>
            </div>
            <div className="admin-filters__btns">
              <button type="submit" className="btn btn-sm btn-primary btn-block">
                <i className="fas fa-filter mr-1" /> Apply
              </button>
              <Link href="/admin/schools" className="btn btn-sm btn-outline-secondary btn-block">
                Reset
              </Link>
            </div>
          </form>
        </div>
      </div>

      {/* Schools table */}
      <div className="admin-card">
        <div className="card-header d-flex align-items-center justify-content-between flex-wrap gap-2">
          <h6 className="mb-0 font-weight-bold">
            <i className="fas fa-list mr-2 text-success" /> All Schools ({total})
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
                <th>EMIS</th>
                <th>Level / Zone</th>
                <th>District / Tehsil</th>
                <th>Year</th>
                <th>Students</th>
                <th>Results</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {schools.length === 0 ? (
                <tr>
                  <td colSpan={9} className="text-center text-muted py-4">
                    No schools match — adjust the filters or register a new school above.
                  </td>
                </tr>
              ) : (
                schools.map((s) => (
                  <tr key={s.id}>
                    <td data-label="School" className="font-weight-semibold">
                      <Link href={`/admin/schools/${s.id}`} className="text-decoration-none">
                        {s.name}
                      </Link>
                    </td>
                    <td data-label="EMIS">{s.emisCode}</td>
                    <td data-label="Level / Zone">
                      {s.level}
                      <br />
                      <small className="text-muted">{s.zone}</small>
                    </td>
                    <td data-label="District / Tehsil">
                      {s.district}
                      <br />
                      <small className="text-muted">{s.tehsil}</small>
                    </td>
                    <td data-label="Year">{s.currentAcademicYear}</td>
                    <td data-label="Students">{s._count.students}</td>
                    <td data-label="Results">{s._count.results}</td>
                    <td data-label="Status">
                      <span className={`badge ${s.isActive ? "badge-active" : "badge-suspended"}`}>
                        {s.isActive ? "Active" : "Suspended"}
                      </span>
                    </td>
                    <td data-label="Actions">
                      <div className="d-flex flex-wrap gap-1 align-items-center">
                        <Link href={`/admin/schools/${s.id}`} className="btn btn-sm btn-outline-success">
                          <i className="fas fa-sliders" /> <span className="d-none d-lg-inline">Manage</span>
                        </Link>
                        <SchoolQuickActions schoolId={s.id} active={s.isActive} />
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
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
