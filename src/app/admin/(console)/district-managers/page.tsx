/**
 * SBA Portal
 * /admin/district-managers — "All Roles" (live Manage Roles): district and
 * department role users with district + name filters and pagination.
 */
import Link from "next/link";
import { prisma } from "@/lib/db";
import DistrictManagersManager from "@/components/admin/DistrictManagersManager";
import { formatDate } from "@/lib/format";

export const dynamic = "force-dynamic";
const PER_PAGE = 10;

export default async function AdminDistrictManagersPage({
  searchParams,
}: {
  searchParams: Promise<{ district_id?: string; name?: string; page?: string }>;
}) {
  const sp = await searchParams;
  const districtId = Number(sp.district_id) || 0;
  const name = (sp.name ?? "").trim();
  const page = Math.max(1, Number(sp.page) || 1);

  const where: Record<string, unknown> = {};
  if (districtId > 0) where.districtId = districtId;
  if (name) where.name = { contains: name };

  const [total, managers, districts] = await Promise.all([
    prisma.districtManager.count({ where }),
    prisma.districtManager.findMany({
      where,
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * PER_PAGE,
      take: PER_PAGE,
      include: { district: { select: { name: true } } },
    }),
    prisma.district.findMany({ orderBy: { name: "asc" }, select: { id: true, name: true } }),
  ]);
  const pages = Math.max(1, Math.ceil(total / PER_PAGE));

  function pageUrl(p: number) {
    const params = new URLSearchParams();
    if (districtId) params.set("district_id", String(districtId));
    if (name) params.set("name", name);
    params.set("page", String(p));
    return "/admin/district-managers?" + params.toString();
  }

  return (
    <>
      <div className="admin-page-head">
        <div>
          <h4>All Roles</h4>
          <p className="admin-page-sub">District managers and department roles with their district and school-gender scope.</p>
        </div>
      </div>

      <div className="admin-card mb-3">
        <div className="card-body py-3">
          <form method="get" className="admin-filters">
            <div>
              <label className="small font-weight-bold" htmlFor="f-district">District</label>
              <select id="f-district" name="district_id" className="form-control form-control-sm" defaultValue={districtId ? String(districtId) : ""}>
                <option value="">All Districts</option>
                {districts.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
              </select>
            </div>
            <div className="admin-filters__grow">
              <label className="small font-weight-bold" htmlFor="f-name">Search by Name</label>
              <input id="f-name" type="search" name="name" className="form-control form-control-sm" placeholder="Search by name" defaultValue={name} />
            </div>
            <div className="admin-filters__btns">
              <button type="submit" className="btn btn-sm btn-primary"><i className="fas fa-filter mr-1" /> Filter</button>
              <Link href="/admin/district-managers" className="btn btn-sm btn-outline-secondary">Reset</Link>
            </div>
          </form>
        </div>
      </div>

      <DistrictManagersManager
        districts={districts}
        managers={managers.map((m) => ({
          id: m.id,
          name: m.name,
          email: m.email,
          phone: m.phone,
          role: m.role,
          districtId: m.districtId,
          districtName: m.district?.name ?? null,
          gender: m.gender,
          createdAt: formatDate(m.createdAt),
        }))}
      />

      {pages > 1 ? (
        <nav className="d-flex justify-content-center mt-3" aria-label="Roles pagination">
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
