/**
 * SBA Portal
 * /admin/item-bank — "Item Bank / All Items" (live Manage Items → View Items).
 * Filters mirror the live page: subject, grade, month, type, difficulty,
 * zone and order; columns: # | Subject | Grade | Type | Description |
 * Difficulty | Month | Zone | Actions (View / Edit / Delete).
 */
import Link from "next/link";
import { prisma } from "@/lib/db";
import DeleteButton from "@/components/admin/DeleteButton";
import { MONTHS } from "@/lib/constants";

export const dynamic = "force-dynamic";

const PER_PAGE = 50;

export default async function AdminItemBankPage({
  searchParams,
}: {
  searchParams: Promise<{
    subject_id?: string; grade_id?: string; month?: string; item_type?: string;
    difficulty?: string; zone?: string; order_by?: string; page?: string;
  }>;
}) {
  const sp = await searchParams;
  const subjectId = Number(sp.subject_id) || 0;
  const gradeId = Number(sp.grade_id) || 0;
  const month = (MONTHS as readonly string[]).includes(sp.month ?? "") ? (sp.month as string) : "";
  const itemType = ["MCQ", "RRQ", "ERQ"].includes(sp.item_type ?? "") ? (sp.item_type as string) : "";
  const difficulty = ["easy", "medium", "hard"].includes(sp.difficulty ?? "") ? (sp.difficulty as string) : "";
  const zone = ["Summer Zone", "Winter Zone"].includes(sp.zone ?? "") ? (sp.zone as string) : "";
  const orderBy = ["newest", "oldest", "subject", "grade"].includes(sp.order_by ?? "") ? (sp.order_by as string) : "newest";
  const page = Math.max(1, Number(sp.page) || 1);

  const where: Record<string, unknown> = {};
  if (subjectId) where.subjectId = subjectId;
  if (gradeId) where.gradeId = gradeId;
  if (month) where.month = month;
  if (itemType) where.type = itemType;
  if (difficulty) where.difficulty = difficulty;
  if (zone) where.zone = zone;

  const order =
    orderBy === "oldest" ? [{ id: "asc" as const }] :
    orderBy === "subject" ? [{ subjectId: "asc" as const }, { id: "desc" as const }] :
    orderBy === "grade" ? [{ gradeId: "asc" as const }, { id: "desc" as const }] :
    [{ id: "desc" as const }];

  const [grades, subjects, total, items, filtered] = await Promise.all([
    prisma.grade.findMany({ orderBy: { order: "asc" }, select: { id: true, name: true, order: true } }),
    prisma.subject.findMany({ orderBy: { name: "asc" }, select: { id: true, name: true } }),
    prisma.itemBankQuestion.count({ where }),
    prisma.itemBankQuestion.findMany({
      where, orderBy: order, skip: (page - 1) * PER_PAGE, take: PER_PAGE,
      include: { grade: { select: { name: true } }, subject: { select: { name: true } } },
    }),
    // grade order lookup for the "grade" ordering label (kept for clarity)
    Promise.resolve(null),
  ]);
  const pages = Math.max(1, Math.ceil(total / PER_PAGE));

  function pageUrl(p: number) {
    const params = new URLSearchParams();
    if (subjectId) params.set("subject_id", String(subjectId));
    if (gradeId) params.set("grade_id", String(gradeId));
    if (month) params.set("month", month);
    if (itemType) params.set("item_type", itemType);
    if (difficulty) params.set("difficulty", difficulty);
    if (zone) params.set("zone", zone);
    if (orderBy) params.set("order_by", orderBy);
    params.set("page", String(p));
    return "/admin/item-bank?" + params.toString();
  }

  return (
    <>
      <div className="admin-page-head">
        <div>
          <h4>Item Bank</h4>
          <p className="admin-page-sub">All items — {total.toLocaleString("en-GB")} matching your filters.</p>
        </div>
        <Link href="/admin/item-bank/create" className="btn btn-sm btn-success"><i className="fas fa-plus mr-1" /> Add New Items</Link>
      </div>

      <div className="admin-card mb-4">
        <div className="card-body py-3">
          <form method="get" id="filterForm" className="admin-filters">
            <div>
              <label className="small font-weight-bold" htmlFor="f-subject">Subject</label>
              <select id="f-subject" name="subject_id" className="form-control form-control-sm" defaultValue={subjectId ? String(subjectId) : ""}>
                <option value="">All Subjects</option>
                {subjects.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
              </select>
            </div>
            <div>
              <label className="small font-weight-bold" htmlFor="f-grade">Grade</label>
              <select id="f-grade" name="grade_id" className="form-control form-control-sm" defaultValue={gradeId ? String(gradeId) : ""}>
                <option value="">All Grades</option>
                {grades.map((g) => <option key={g.id} value={g.id}>{g.name}</option>)}
              </select>
            </div>
            <div>
              <label className="small font-weight-bold" htmlFor="f-month">Month</label>
              <select id="f-month" name="month" className="form-control form-control-sm" defaultValue={month}>
                <option value="">All Months</option>
                {MONTHS.map((m) => <option key={m} value={m}>{m}</option>)}
              </select>
            </div>
            <div>
              <label className="small font-weight-bold" htmlFor="f-type">Item Type</label>
              <select id="f-type" name="item_type" className="form-control form-control-sm" defaultValue={itemType}>
                <option value="">All Types</option>
                <option value="MCQ">MCQ</option>
                <option value="RRQ">RRQ</option>
                <option value="ERQ">ERQ</option>
              </select>
            </div>
            <div>
              <label className="small font-weight-bold" htmlFor="f-diff">Difficulty</label>
              <select id="f-diff" name="difficulty" className="form-control form-control-sm" defaultValue={difficulty}>
                <option value="">All Levels</option>
                <option value="easy">Easy</option>
                <option value="medium">Medium</option>
                <option value="hard">Hard</option>
              </select>
            </div>
            <div>
              <label className="small font-weight-bold" htmlFor="f-zone">Zone</label>
              <select id="f-zone" name="zone" className="form-control form-control-sm" defaultValue={zone}>
                <option value="">All Zones</option>
                <option value="Summer Zone">Summer Zone</option>
                <option value="Winter Zone">Winter Zone</option>
              </select>
            </div>
            <div>
              <label className="small font-weight-bold" htmlFor="f-order">Order</label>
              <select id="f-order" name="order_by" className="form-control form-control-sm" defaultValue={orderBy}>
                <option value="newest">Newest First</option>
                <option value="oldest">Oldest First</option>
                <option value="subject">Subject</option>
                <option value="grade">Grade</option>
              </select>
            </div>
            <div className="admin-filters__btns">
              <button type="submit" className="btn btn-sm btn-primary"><i className="fas fa-filter mr-1" /> Filter</button>
              <Link href="/admin/item-bank" className="btn btn-sm btn-outline-secondary">Reset</Link>
            </div>
          </form>
        </div>
      </div>

      <div className="admin-card">
        <div className="card-header d-flex align-items-center justify-content-between flex-wrap gap-2">
          <h6 className="mb-0 font-weight-bold"><i className="fas fa-book mr-2 text-success" /> All Items</h6>
          <span className="small text-muted">Page {page} of {pages}</span>
        </div>
        <div className="table-responsive">
          <table className="table table-hover admin-table admin-table--stack mb-0">
            <thead>
              <tr><th>#</th><th>Subject</th><th>Grade</th><th>Type</th><th>Description</th><th>Difficulty</th><th>Month</th><th>Zone</th><th>Actions</th></tr>
            </thead>
            <tbody>
              {items.length === 0 ? (
                <tr><td colSpan={9} className="text-center text-muted py-4">No items match these filters. Use "Add New Items" to create one.</td></tr>
              ) : items.map((it, i) => (
                <tr key={it.id}>
                  <td data-label="#">{(page - 1) * PER_PAGE + i + 1}</td>
                  <td data-label="Subject">{it.subject.name}</td>
                  <td data-label="Grade">{it.grade.name}</td>
                  <td data-label="Type"><span className="badge badge-light border text-dark">{it.type}</span></td>
                  <td data-label="Description" style={{ maxWidth: 320 }} className="text-truncate" title={it.questionEn}>{it.questionEn}</td>
                  <td data-label="Difficulty">{it.difficulty ? it.difficulty.charAt(0).toUpperCase() + it.difficulty.slice(1) : "—"}</td>
                  <td data-label="Month">{it.month || "—"}</td>
                  <td data-label="Zone">{it.zone || "—"}</td>
                  <td data-label="Actions">
                    <div className="admin-row-actions">
                      <Link href={"/admin/item-bank/" + it.id} className="btn btn-sm btn-outline-success">View</Link>
                      <Link href={"/admin/item-bank/" + it.id + "/edit"} className="btn btn-sm btn-primary">Edit</Link>
                      <DeleteButton url={"/api/admin/item-bank/" + it.id} confirmText="Delete this item permanently?" />
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {pages > 1 ? (
        <nav className="d-flex justify-content-center mt-3" aria-label="Item bank pagination">
          <ul className="pagination pagination-sm flex-wrap">
            <li className={"page-item" + (page <= 1 ? " disabled" : "")}><Link className="page-link" href={pageUrl(Math.max(1, page - 1))}>‹</Link></li>
            {Array.from({ length: pages }, (_, i) => i + 1).slice(Math.max(0, page - 3), page + 2).map((p) => (
              <li key={p} className={"page-item" + (p === page ? " active" : "")}><Link className="page-link" href={pageUrl(p)}>{p}</Link></li>
            ))}
            <li className={"page-item" + (page >= pages ? " disabled" : "")}><Link className="page-link" href={pageUrl(Math.min(pages, page + 1))}>›</Link></li>
          </ul>
        </nav>
      ) : null}
    </>
  );
}
