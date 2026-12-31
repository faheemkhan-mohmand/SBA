/**
 * SBA Portal
 * /admin/generated-papers — "All Generated Papers" (live Manage Papers →
 * Generated Papers). Filters: tehsil, subject, grade. Columns: # | Tehsil |
 * Grade | Subject | Paper Type | Month / Semester | Format Version |
 * Academic Year | Total Questions | Total Marks | Actions.
 */
import Link from "next/link";
import { prisma } from "@/lib/db";
import DeleteButton from "@/components/admin/DeleteButton";

export const dynamic = "force-dynamic";
const PER_PAGE = 50;

export default async function AdminGeneratedPapersPage({
  searchParams,
}: {
  searchParams: Promise<{ tehsil_id?: string; subject_id?: string; grade_id?: string; page?: string }>;
}) {
  const sp = await searchParams;
  const tehsilId = Number(sp.tehsil_id) || 0;
  const subjectId = Number(sp.subject_id) || 0;
  const gradeId = Number(sp.grade_id) || 0;
  const page = Math.max(1, Number(sp.page) || 1);

  const where: Record<string, unknown> = {};
  if (tehsilId) where.tehsilName = (await prisma.tehsil.findUnique({ where: { id: tehsilId }, select: { name: true } }))?.name ?? "__none__";
  if (subjectId) where.subjectId = subjectId;
  if (gradeId) where.gradeId = gradeId;

  const [total, papers, tehsils, subjects, grades] = await Promise.all([
    prisma.paper.count({ where }),
    prisma.paper.findMany({
      where,
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * PER_PAGE,
      take: PER_PAGE,
      include: { grade: { select: { name: true } }, subject: { select: { name: true } }, school: { select: { name: true, tehsil: true } } },
    }),
    prisma.tehsil.findMany({ orderBy: { name: "asc" }, select: { id: true, name: true } }),
    prisma.subject.findMany({ orderBy: { name: "asc" }, select: { id: true, name: true } }),
    prisma.grade.findMany({ orderBy: { order: "asc" }, select: { id: true, name: true } }),
  ]);
  const pages = Math.max(1, Math.ceil(total / PER_PAGE));

  function pageUrl(p: number) {
    const params = new URLSearchParams();
    if (tehsilId) params.set("tehsil_id", String(tehsilId));
    if (subjectId) params.set("subject_id", String(subjectId));
    if (gradeId) params.set("grade_id", String(gradeId));
    params.set("page", String(p));
    return "/admin/generated-papers?" + params.toString();
  }

  return (
    <>
      <div className="admin-page-head">
        <div>
          <h4>Generated Papers</h4>
          <p className="admin-page-sub">All Generated Papers — {total.toLocaleString("en-GB")} matching your filters.</p>
        </div>
        <Link href="/admin/admin-paper-generator" className="btn btn-sm btn-success"><i className="fas fa-wand-magic-sparkles mr-1" /> Create Paper</Link>
      </div>

      <div className="admin-card mb-4">
        <div className="card-body py-3">
          <form method="get" className="admin-filters">
            <div>
              <label className="small font-weight-bold" htmlFor="gp-tehsil">Tehsil</label>
              <select id="gp-tehsil" name="tehsil_id" className="form-control form-control-sm" defaultValue={tehsilId ? String(tehsilId) : ""}>
                <option value="">All Tehsils</option>
                {tehsils.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
              </select>
            </div>
            <div>
              <label className="small font-weight-bold" htmlFor="gp-subject">Subject</label>
              <select id="gp-subject" name="subject_id" className="form-control form-control-sm" defaultValue={subjectId ? String(subjectId) : ""}>
                <option value="">All Subjects</option>
                {subjects.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
              </select>
            </div>
            <div>
              <label className="small font-weight-bold" htmlFor="gp-grade">Grade</label>
              <select id="gp-grade" name="grade_id" className="form-control form-control-sm" defaultValue={gradeId ? String(gradeId) : ""}>
                <option value="">All Grades</option>
                {grades.map((g) => <option key={g.id} value={g.id}>{g.name}</option>)}
              </select>
            </div>
            <div className="admin-filters__btns">
              <button type="submit" className="btn btn-sm btn-primary"><i className="fas fa-filter mr-1" /> Filter</button>
              <Link href="/admin/generated-papers" className="btn btn-sm btn-outline-secondary">Reset</Link>
            </div>
          </form>
        </div>
      </div>

      <div className="admin-card">
        <div className="card-header d-flex align-items-center justify-content-between flex-wrap gap-2">
          <h6 className="mb-0 font-weight-bold"><i className="fas fa-file-pdf mr-2 text-success" /> All Generated Papers</h6>
          <span className="small text-muted">Page {page} of {pages}</span>
        </div>
        <div className="table-responsive">
          <table className="table table-hover admin-table admin-table--stack mb-0">
            <thead>
              <tr><th>#</th><th>Tehsil</th><th>Grade</th><th>Subject</th><th>Paper Type</th><th>Month / Semester</th><th>Format Version</th><th>Academic Year</th><th>Total Questions</th><th>Total Marks</th><th>Actions</th></tr>
            </thead>
            <tbody>
              {papers.length === 0 ? (
                <tr><td colSpan={11} className="text-center text-muted py-4">No generated papers yet.</td></tr>
              ) : papers.map((p, i) => {
                const term = p.paperType === "formative" ? (p.month || "—") : (p.semester === 2 ? "Fall" : "Spring") + " (Semester-" + p.semester + ")";
                const tehsil = p.tehsilName ?? p.school?.tehsil ?? "—";
                return (
                  <tr key={p.id}>
                    <td data-label="#">{(page - 1) * PER_PAGE + i + 1}</td>
                    <td data-label="Tehsil">{tehsil}</td>
                    <td data-label="Grade">{p.grade.name}</td>
                    <td data-label="Subject">{p.subject.name}</td>
                    <td data-label="Paper Type">{p.paperType === "formative" ? "Formative" : "Semester"}</td>
                    <td data-label="Month / Semester">{term}</td>
                    <td data-label="Format Version">{p.formatVersion}</td>
                    <td data-label="Academic Year">{p.academicYear}</td>
                    <td data-label="Total Questions">{p.totalQuestions || p.mcqCount + p.crqCount}</td>
                    <td data-label="Total Marks">{p.totalMarks}</td>
                    <td data-label="Actions">
                      <div className="admin-row-actions">
                        <a href={"/api/admin/admin-paper-generator/download-paper?paper_id=" + p.id + "&mode=paper"} target="_blank" rel="noreferrer" className="btn btn-sm btn-outline-success" title="Download paper (print / save as PDF)">Download</a>
                        <DeleteButton url={"/api/admin/generated-papers/" + p.id} confirmText={"Delete generated paper #" + p.id + "?"} />
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {pages > 1 ? (
        <nav className="d-flex justify-content-center mt-3" aria-label="Generated papers pagination">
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
