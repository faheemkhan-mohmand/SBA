/**
 * SBA Portal — Community Project
 * /admin/item-bank v3.2 — server-side searchable/filterable/paginated
 * item bank with CSV export, bulk actions and an inline editor.
 */
import Link from "next/link";
import { prisma } from "@/lib/db";
import ItemBankEditor from "@/components/admin/ItemBankEditor";
import ItemBulkBar from "@/components/admin/ItemBulkBar";
import ItemRowActions from "@/components/admin/ItemRowActions";
import SelectAllCheckbox from "@/components/admin/SelectAllCheckbox";

export const dynamic = "force-dynamic";

const PER_PAGE = 30;

export default async function AdminItemBankPage({
  searchParams,
}: {
  searchParams: Promise<{
    q?: string;
    grade?: string;
    subject?: string;
    type?: string;
    difficulty?: string;
    status?: string;
    page?: string;
    add?: string;
    edit?: string;
  }>;
}) {
  const sp = await searchParams;
  const q = (sp.q ?? "").trim();
  const grade = sp.grade ? Number(sp.grade) : 0;
  const subject = sp.subject ? Number(sp.subject) : 0;
  const type = sp.type === "MCQ" || sp.type === "RRQ" || sp.type === "ERQ" ? sp.type : "";
  const difficulty =
    sp.difficulty === "easy" || sp.difficulty === "medium" || sp.difficulty === "hard"
      ? sp.difficulty
      : "";
  const status = sp.status === "active" || sp.status === "inactive" ? sp.status : "";
  const page = Math.max(1, Number(sp.page) || 1);

  const where: Record<string, unknown> = {};
  if (q) where.questionEn = { contains: q };
  if (grade) where.gradeId = grade;
  if (subject) where.subjectId = subject;
  if (type) where.type = type;
  if (difficulty) where.difficulty = difficulty;
  if (status === "active") where.isActive = true;
  if (status === "inactive") where.isActive = false;

  const [grades, subjects, total, items, editItem] = await Promise.all([
    prisma.grade.findMany({ orderBy: { order: "asc" }, select: { id: true, name: true } }),
    prisma.subject.findMany({
      orderBy: { name: "asc" },
      select: { id: true, name: true, hasUrdu: true },
    }),
    prisma.itemBankQuestion.count({ where }),
    prisma.itemBankQuestion.findMany({
      where,
      orderBy: [{ gradeId: "asc" }, { subjectId: "asc" }, { type: "asc" }, { id: "asc" }],
      skip: (page - 1) * PER_PAGE,
      take: PER_PAGE,
      include: {
        grade: { select: { name: true } },
        subject: { select: { name: true } },
      },
    }),
    sp.edit ? prisma.itemBankQuestion.findUnique({ where: { id: Number(sp.edit) } }) : Promise.resolve(null),
  ]);

  const pages = Math.max(1, Math.ceil(total / PER_PAGE));
  const gradeById = new Map(grades.map((g) => [g.id, g.name]));
  const subjectById = new Map(subjects.map((s) => [s.id, s.name]));

  function withParams(extra: Record<string, string>) {
    const params = new URLSearchParams();
    if (q) params.set("q", q);
    if (grade) params.set("grade", String(grade));
    if (subject) params.set("subject", String(subject));
    if (type) params.set("type", type);
    if (difficulty) params.set("difficulty", difficulty);
    if (status) params.set("status", status);
    for (const [k, v] of Object.entries(extra)) {
      if (v) params.set(k, v);
      else params.delete(k);
    }
    const s = params.toString();
    return `/admin/item-bank${s ? `?${s}` : ""}`;
  }

  const cancelHref = withParams({ add: "", edit: "", page: "" });

  return (
    <>
      <div className="d-flex flex-wrap align-items-center justify-content-between mb-4 gap-2">
        <div>
          <h4 className="mb-1 font-weight-bold">Item Bank</h4>
          <p className="text-muted small mb-0">
            The question pool every school generates papers from. English and Urdu (Nastaliq)
            variants are supported; MCQs need options + the correct answer.
          </p>
        </div>
        <div className="d-flex flex-wrap" style={{ gap: "0.4rem" }}>
          <Link href={withParams({ add: "1" })} className="btn btn-success btn-sm">
            <i className="fas fa-plus mr-1" /> Add Question
          </Link>
          <a
            href={`/api/admin/item-bank/export?${new URLSearchParams({
              ...(q ? { q } : {}),
              ...(grade ? { grade: String(grade) } : {}),
              ...(subject ? { subject: String(subject) } : {}),
              ...(type ? { type } : {}),
              ...(difficulty ? { difficulty } : {}),
              ...(status ? { status } : {}),
            }).toString()}`}
            className="btn btn-outline-success btn-sm"
          >
            <i className="fas fa-file-csv mr-1" /> Export CSV
          </a>
        </div>
      </div>

      {sp.add || sp.edit ? (
        <ItemBankEditor
          grades={grades}
          subjects={subjects}
          editItem={
            editItem
              ? {
                  id: editItem.id,
                  gradeId: editItem.gradeId,
                  subjectId: editItem.subjectId,
                  type: editItem.type,
                  questionEn: editItem.questionEn,
                  questionUr: editItem.questionUr,
                  optionAEn: editItem.optionAEn,
                  optionBEn: editItem.optionBEn,
                  optionCEn: editItem.optionCEn,
                  optionDEn: editItem.optionDEn,
                  optionAUr: editItem.optionAUr,
                  optionBUr: editItem.optionBUr,
                  optionCUr: editItem.optionCUr,
                  optionDUr: editItem.optionDUr,
                  correctOption: editItem.correctOption,
                  answerNotes: editItem.answerNotes,
                  marks: editItem.marks,
                  difficulty: editItem.difficulty,
                  isActive: editItem.isActive,
                }
              : null
          }
          cancelHref={cancelHref}
        />
      ) : null}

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
                placeholder="Question text…"
                defaultValue={q}
              />
            </div>
            <div>
              <label className="small font-weight-bold">Grade</label>
              <select name="grade" className="form-control form-control-sm" defaultValue={grade || ""}>
                <option value="">All</option>
                {grades.map((g) => (
                  <option key={g.id} value={g.id}>{g.name}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="small font-weight-bold">Subject</label>
              <select name="subject" className="form-control form-control-sm" defaultValue={subject || ""}>
                <option value="">All</option>
                {subjects.map((s) => (
                  <option key={s.id} value={s.id}>{s.name}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="small font-weight-bold">Type</label>
              <select name="type" className="form-control form-control-sm" defaultValue={type}>
                <option value="">All</option>
                <option value="MCQ">MCQ</option>
                <option value="RRQ">RRQ</option>
                <option value="ERQ">ERQ</option>
              </select>
            </div>
            <div>
              <label className="small font-weight-bold">Difficulty</label>
              <select
                name="difficulty"
                className="form-control form-control-sm"
                defaultValue={difficulty}
              >
                <option value="">All</option>
                <option value="easy">Easy</option>
                <option value="medium">Medium</option>
                <option value="hard">Hard</option>
              </select>
            </div>
            <div>
              <label className="small font-weight-bold">Status</label>
              <select name="status" className="form-control form-control-sm" defaultValue={status}>
                <option value="">All</option>
                <option value="active">Active</option>
                <option value="inactive">Inactive</option>
              </select>
            </div>
            <div className="admin-filters__btns">
              <button type="submit" className="btn btn-sm btn-primary btn-block">
                <i className="fas fa-filter mr-1" /> Apply
              </button>
              <Link href="/admin/item-bank" className="btn btn-sm btn-outline-secondary btn-block">
                Reset
              </Link>
            </div>
          </form>
        </div>
      </div>

      {/* List */}
      <div className="admin-card">
        <div className="card-header d-flex flex-wrap align-items-center justify-content-between gap-2">
          <h6 className="mb-0 font-weight-bold">
            <i className="fas fa-book mr-2 text-success" /> Questions ({total})
          </h6>
          <small className="text-muted">
            Page {page} of {pages}
          </small>
        </div>
        <div className="card-body py-2 border-bottom">
          <ItemBulkBar />
        </div>
        <div className="table-responsive">
          <table className="table table-hover admin-table admin-table--stack mb-0">
            <thead>
              <tr>
                <th style={{ width: 36 }}>
                  <SelectAllCheckbox />
                </th>
                <th>Grade</th>
                <th>Subject</th>
                <th>Type</th>
                <th>Question</th>
                <th>Marks</th>
                <th>Difficulty</th>
                <th>Active</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {items.length === 0 ? (
                <tr>
                  <td colSpan={9} className="text-center text-muted py-4">
                    No questions match. Add a question or use the bulk JSON import.
                  </td>
                </tr>
              ) : (
                items.map((i) => (
                  <tr key={i.id}>
                    <td data-label="">
                      <input type="checkbox" name="item-ids" value={i.id} aria-label={`Select question ${i.id}`} />
                    </td>
                    <td data-label="Grade">{i.grade?.name ?? gradeById.get(i.gradeId) ?? "—"}</td>
                    <td data-label="Subject">{i.subject?.name ?? subjectById.get(i.subjectId) ?? "—"}</td>
                    <td data-label="Type">
                      <span className="badge badge-active">{i.type}</span>
                    </td>
                    <td data-label="Question" style={{ maxWidth: 380 }} className="text-truncate">
                      {i.questionEn}
                    </td>
                    <td data-label="Marks">{i.marks}</td>
                    <td data-label="Difficulty" className="text-capitalize">{i.difficulty}</td>
                    <td data-label="Active">
                      {i.isActive ? (
                        <span className="badge badge-active">Active</span>
                      ) : (
                        <span className="badge badge-suspended">Off</span>
                      )}
                    </td>
                    <td data-label="Actions">
                      <div className="d-flex flex-wrap gap-1">
                        <Link
                          href={withParams({ edit: String(i.id) })}
                          className="btn btn-sm btn-outline-primary"
                          title="Edit question"
                        >
                          <i className="fas fa-pen" />
                        </Link>
                        <ItemRowActions id={i.id} />
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {pages > 1 ? (
          <div className="card-body py-2 d-flex flex-wrap align-items-center justify-content-between gap-2">
            <small className="text-muted">
              Showing {(page - 1) * PER_PAGE + 1}–{Math.min(page * PER_PAGE, total)} of {total}
            </small>
            <div className="btn-group">
              {page > 1 ? (
                <Link href={withParams({ page: String(page - 1) })} className="btn btn-sm btn-outline-secondary">
                  ← Prev
                </Link>
              ) : null}
              <span className="btn btn-sm btn-outline-secondary disabled">{page}</span>
              {page < pages ? (
                <Link href={withParams({ page: String(page + 1) })} className="btn btn-sm btn-outline-secondary">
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
