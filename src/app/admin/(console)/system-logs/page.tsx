/**
 * SBA Portal
 * /admin/system-logs — "System Logs / All Logs" (live System Reports).
 * Filters: action type, tehsil, school. Columns: # | School | Tehsil |
 * Action Type | Description | Date & Time, with paging.
 */
import Link from "next/link";
import { prisma } from "@/lib/db";
import { LOG_ACTIONS, logActionLabel } from "@/lib/constants";
import { formatDateTime } from "@/lib/format";

export const dynamic = "force-dynamic";
const PER_PAGE = 20;

export default async function AdminSystemLogsPage({
  searchParams,
}: {
  searchParams: Promise<{ action_type?: string; tehsil_id?: string; school_id?: string; page?: string }>;
}) {
  const sp = await searchParams;
  const actionType = LOG_ACTIONS.some((a) => a.value === sp.action_type) ? (sp.action_type as string) : "";
  const tehsilId = Number(sp.tehsil_id) || 0;
  const schoolId = Number(sp.school_id) || 0;
  const page = Math.max(1, Number(sp.page) || 1);

  const tehsil = tehsilId ? await prisma.tehsil.findUnique({ where: { id: tehsilId }, select: { name: true } }) : null;
  const where: Record<string, unknown> = {};
  if (actionType) where.actionType = actionType;
  if (tehsilId) where.tehsilName = tehsil?.name ?? "__none__";
  if (schoolId) where.schoolId = schoolId;

  const [total, logs, tehsils, schools] = await Promise.all([
    prisma.systemLog.count({ where }),
    prisma.systemLog.findMany({ where, orderBy: { createdAt: "desc" }, skip: (page - 1) * PER_PAGE, take: PER_PAGE }),
    prisma.tehsil.findMany({ orderBy: { name: "asc" }, select: { id: true, name: true } }),
    prisma.school.findMany({ orderBy: { name: "asc" }, select: { id: true, name: true, tehsilId: true } }),
  ]);
  const pages = Math.max(1, Math.ceil(total / PER_PAGE));
  const from = total === 0 ? 0 : (page - 1) * PER_PAGE + 1;
  const to = Math.min(total, page * PER_PAGE);

  function pageUrl(p: number) {
    const params = new URLSearchParams();
    if (actionType) params.set("action_type", actionType);
    if (tehsilId) params.set("tehsil_id", String(tehsilId));
    if (schoolId) params.set("school_id", String(schoolId));
    params.set("page", String(p));
    return "/admin/system-logs?" + params.toString();
  }

  return (
    <>
      <div className="admin-page-head">
        <div>
          <h4>System Logs</h4>
          <p className="admin-page-sub">Activity across the platform — school sign-ins, generated papers, promotions, registrations and results.</p>
        </div>
      </div>

      <div className="admin-card mb-4">
        <div className="card-body py-3">
          <form method="get" className="admin-filters">
            <div>
              <label className="small font-weight-bold" htmlFor="sl-action">Action Type</label>
              <select id="sl-action" name="action_type" className="form-control form-control-sm" defaultValue={actionType}>
                <option value="">All Actions</option>
                {LOG_ACTIONS.map((a) => <option key={a.value} value={a.value}>{a.label}</option>)}
              </select>
            </div>
            <div>
              <label className="small font-weight-bold" htmlFor="sl-tehsil">Tehsil</label>
              <select id="sl-tehsil" name="tehsil_id" className="form-control form-control-sm" defaultValue={tehsilId ? String(tehsilId) : ""}>
                <option value="">All Tehsils</option>
                {tehsils.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
              </select>
            </div>
            <div className="admin-filters__grow">
              <label className="small font-weight-bold" htmlFor="sl-school">School</label>
              <select id="sl-school" name="school_id" className="form-control form-control-sm" defaultValue={schoolId ? String(schoolId) : ""}>
                <option value="">All Schools</option>
                {schools.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
              </select>
            </div>
            <div className="admin-filters__btns">
              <button type="submit" className="btn btn-sm btn-primary"><i className="fas fa-filter mr-1" /> Filter</button>
              <Link href="/admin/system-logs" className="btn btn-sm btn-outline-secondary">Reset</Link>
            </div>
          </form>
        </div>
      </div>

      <div className="admin-card">
        <div className="card-header d-flex align-items-center justify-content-between flex-wrap gap-2">
          <h6 className="mb-0 font-weight-bold"><i className="fas fa-clipboard-list mr-2 text-success" /> All Logs</h6>
          <span className="small text-muted">Showing {from} to {to} of {total.toLocaleString("en-GB")}</span>
        </div>
        <div className="table-responsive">
          <table className="table table-hover admin-table admin-table--stack mb-0">
            <thead><tr><th>#</th><th>School</th><th>Tehsil</th><th>Action Type</th><th>Description</th><th>Date &amp; Time</th></tr></thead>
            <tbody>
              {logs.length === 0 ? (
                <tr><td colSpan={6} className="text-center text-muted py-4">No log entries match these filters.</td></tr>
              ) : logs.map((l, i) => (
                <tr key={l.id}>
                  <td data-label="#">{from + i}</td>
                  <td data-label="School" className="font-weight-semibold">{l.schoolName || "—"}</td>
                  <td data-label="Tehsil">{l.tehsilName || "—"}</td>
                  <td data-label="Action Type"><span className="badge badge-light border text-dark">{logActionLabel(l.actionType)}</span></td>
                  <td data-label="Description" className="small">{l.description}</td>
                  <td data-label="Date & Time" className="small text-muted text-nowrap">{formatDateTime(l.createdAt)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {pages > 1 ? (
        <nav className="d-flex justify-content-center mt-3" aria-label="System logs pagination">
          <ul className="pagination pagination-sm flex-wrap">
            <li className={"page-item" + (page <= 1 ? " disabled" : "")}><Link className="page-link" href={pageUrl(Math.max(1, page - 1))}>‹</Link></li>
            {Array.from({ length: Math.min(pages, 10) }, (_, i) => i + 1).map((p) => (
              <li key={p} className={"page-item" + (p === page ? " active" : "")}><Link className="page-link" href={pageUrl(p)}>{p}</Link></li>
            ))}
            {pages > 10 ? <li className="page-item disabled"><span className="page-link">… {pages}</span></li> : null}
            <li className={"page-item" + (page >= pages ? " disabled" : "")}><Link className="page-link" href={pageUrl(Math.min(pages, page + 1))}>›</Link></li>
          </ul>
        </nav>
      ) : null}
    </>
  );
}
