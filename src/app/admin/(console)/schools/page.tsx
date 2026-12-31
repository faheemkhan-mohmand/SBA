/**
 * SBA Portal
 * /admin/schools — "Schools Management" (live Manage Schools → Manage Schools).
 * Filters: academic year, district, school type, name/EMIS/head-teacher search.
 * Columns mirror the live table + quick suspend/activate and password reset.
 */
import Link from "next/link";
import { prisma } from "@/lib/db";
import SchoolQuickActions from "@/components/admin/SchoolQuickActions";
import { getAcademicYears, getDefaultAcademicYear } from "@/lib/refdata";
import { SCHOOL_TYPES } from "@/lib/constants";

export const dynamic = "force-dynamic";

const PER_PAGE = 20;

export default async function AdminSchoolsPage({
  searchParams,
}: {
  searchParams: Promise<{
    academic_year?: string;
    district_id?: string;
    school_type?: string;
    school_name?: string;
    page?: string;
  }>;
}) {
  const sp = await searchParams;
  const defaultYear = await getDefaultAcademicYear();
  const academicYear = (sp.academic_year ?? "").trim();
  const districtId = Number(sp.district_id) || 0;
  const schoolType = (SCHOOL_TYPES as readonly string[]).includes(sp.school_type ?? "") ? (sp.school_type as string) : "";
  const name = (sp.school_name ?? "").trim();
  const page = Math.max(1, Number(sp.page) || 1);

  const where: Record<string, unknown> = {};
  if (academicYear) where.currentAcademicYear = academicYear;
  if (districtId > 0) where.districtId = districtId;
  if (schoolType) where.schoolType = schoolType;
  if (name) {
    where.OR = [
      { name: { contains: name } },
      { emisCode: { contains: name } },
      { headTeacher: { contains: name } },
    ];
  }

  const [total, schools, districts, years] = await Promise.all([
    prisma.school.count({ where }),
    prisma.school.findMany({
      where,
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * PER_PAGE,
      take: PER_PAGE,
      include: { _count: { select: { students: true } } },
    }),
    prisma.district.findMany({ orderBy: { name: "asc" }, select: { id: true, name: true } }),
    getAcademicYears(defaultYear),
  ]);
  const pages = Math.max(1, Math.ceil(total / PER_PAGE));

  function pageUrl(p: number) {
    const params = new URLSearchParams();
    if (academicYear) params.set("academic_year", academicYear);
    if (districtId) params.set("district_id", String(districtId));
    if (schoolType) params.set("school_type", schoolType);
    if (name) params.set("school_name", name);
    params.set("page", String(p));
    return "/admin/schools?" + params.toString();
  }

  return (
    <>
      <div className="admin-page-head">
        <div>
          <h4>Schools Management</h4>
          <p className="admin-page-sub">All registered schools — {total.toLocaleString("en-GB")} matching your filters.</p>
        </div>
        <div className="d-flex gap-2 flex-wrap">
          <Link href="/admin/schools/create" className="btn btn-sm btn-primary"><i className="fas fa-plus mr-1" /> Add School</Link>
          <Link href="/admin/schools" className="btn btn-sm btn-outline-secondary"><i className="fas fa-rotate-left mr-1" /> Reset</Link>
        </div>
      </div>

      {/* Filters */}
      <div className="admin-card mb-4">
        <div className="card-body py-3">
          <form method="get" className="admin-filters">
            <div>
              <label className="small font-weight-bold" htmlFor="f-year">Academic Year</label>
              <select id="f-year" name="academic_year" className="form-control form-control-sm" defaultValue={academicYear}>
                <option value="">All Years</option>
                {years.map((y) => <option key={y} value={y}>{y}</option>)}
              </select>
            </div>
            <div>
              <label className="small font-weight-bold" htmlFor="f-district">District</label>
              <select id="f-district" name="district_id" className="form-control form-control-sm" defaultValue={districtId ? String(districtId) : ""}>
                <option value="">All Districts</option>
                {districts.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
              </select>
            </div>
            <div>
              <label className="small font-weight-bold" htmlFor="f-type">School Type</label>
              <select id="f-type" name="school_type" className="form-control form-control-sm" defaultValue={schoolType}>
                <option value="">All Types</option>
                {SCHOOL_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
              </select>
            </div>
            <div className="admin-filters__grow">
              <label className="small font-weight-bold" htmlFor="f-search">Search</label>
              <input id="f-search" type="search" name="school_name" className="form-control form-control-sm" placeholder="School name, EMIS code, or head teacher" defaultValue={name} />
            </div>
            <div className="admin-filters__btns">
              <button type="submit" className="btn btn-sm btn-primary"><i className="fas fa-filter mr-1" /> Apply Filters</button>
            </div>
          </form>
        </div>
      </div>

      {/* Schools table */}
      <div className="admin-card">
        <div className="card-header d-flex align-items-center justify-content-between flex-wrap gap-2">
          <h6 className="mb-0 font-weight-bold"><i className="fas fa-school mr-2 text-success" /> All Schools</h6>
          <span className="text-muted small">Page {page} of {pages}</span>
        </div>
        <div className="table-responsive">
          <table className="table table-hover admin-table admin-table--stack mb-0">
            <thead>
              <tr>
                <th>#</th><th>EMIS Code</th><th>School Name</th><th>School Type</th><th>School Gender</th>
                <th>Level</th><th>District</th><th>Tehsil</th><th>Head Teacher</th><th>Academic Year</th><th>Students</th><th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {schools.length === 0 ? (
                <tr><td colSpan={12} className="text-center text-muted py-4">No schools match these filters.</td></tr>
              ) : schools.map((s, i) => (
                <tr key={s.id} className={s.isActive ? "" : "table-light"}>
                  <td data-label="#">{(page - 1) * PER_PAGE + i + 1}</td>
                  <td data-label="EMIS Code" className="font-weight-semibold">{s.emisCode}</td>
                  <td data-label="School Name">
                    <span className="font-weight-semibold">{s.name}</span>
                    {!s.isActive ? <span className="badge badge-suspended ml-1">Suspended</span> : null}
                  </td>
                  <td data-label="School Type">{s.schoolType}</td>
                  <td data-label="School Gender">{s.gender || "—"}</td>
                  <td data-label="Level">{s.level}</td>
                  <td data-label="District">{s.district}</td>
                  <td data-label="Tehsil">{s.tehsil}</td>
                  <td data-label="Head Teacher">{s.headTeacher}</td>
                  <td data-label="Academic Year">{s.currentAcademicYear}</td>
                  <td data-label="Students">{s._count.students}</td>
                  <td data-label="Actions">
                    <div className="admin-row-actions">
                      <Link href={"/admin/schools/" + s.id + "/edit"} className="btn btn-sm btn-primary" title="Edit school">Edit</Link>
                      <Link href={"/admin/schools/" + s.id} className="btn btn-sm btn-outline-success" title="View school">View</Link>
                      <SchoolQuickActions schoolId={s.id} active={s.isActive} />
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {pages > 1 ? (
        <nav className="d-flex justify-content-center mt-3" aria-label="Schools pagination">
          <ul className="pagination pagination-sm flex-wrap">
            <li className={"page-item" + (page <= 1 ? " disabled" : "")}>
              <Link className="page-link" href={pageUrl(Math.max(1, page - 1))}>‹</Link>
            </li>
            {Array.from({ length: pages }, (_, i) => i + 1).slice(Math.max(0, page - 3), page + 2).map((p) => (
              <li key={p} className={"page-item" + (p === page ? " active" : "")}>
                <Link className="page-link" href={pageUrl(p)}>{p}</Link>
              </li>
            ))}
            <li className={"page-item" + (page >= pages ? " disabled" : "")}>
              <Link className="page-link" href={pageUrl(Math.min(pages, page + 1))}>›</Link>
            </li>
          </ul>
        </nav>
      ) : null}
    </>
  );
}
