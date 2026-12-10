/**
 * SBA Portal — Community Project
 * Promote Students table — exact replica of the live portal: four stat
 * cards, filter block (grade / section / result status + Filter & Reset),
 * bulk action panel, student table with status & result pills, per-row
 * Promote / Archive / Undo batch actions and the "Confirm student action"
 * modal with the source-without-results confirmation.
 */
"use client";

import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";

interface StudentRow {
  id: number;
  roll: string;
  studentCode: string;
  studentName: string;
  fatherName: string | null;
  gradeName: string;
  gradeId: number;
  nextGradeName: string;
  section: string | null;
  status: string;
  resultsCount: number;
  batch: { id: number; fromGrade: string; toGrade: string; fromYear: string; toYear: string; createdAt: string } | null;
}

interface BatchRow {
  id: number;
  count: number;
  fromGrade: string;
  toGrade: string;
  fromYear: string;
  toYear: string;
  createdAt: string;
}

const PROMOTION_CSS = `
.promotion-page .dashboard-stat-card{position:relative;display:flex;align-items:center;gap:.75rem;min-height:170px;padding:1.15rem 1.25rem;border-radius:20px;background:#fff;border:1px solid rgba(15,23,42,.06);box-shadow:0 12px 28px rgba(15,23,42,.08);overflow:hidden;transition:transform .25s ease,box-shadow .25s ease,border-color .25s ease}
.promotion-page .dashboard-stat-card::after{content:'';position:absolute;inset:auto -40px -40px auto;width:120px;height:120px;border-radius:50%;background:rgba(255,255,255,.35);pointer-events:none}
.promotion-page .dashboard-stat-card:hover{transform:translateY(-4px);box-shadow:0 18px 36px rgba(15,23,42,.12);border-color:rgba(100,116,139,.16)}
.promotion-page .stat-icon{flex:0 0 52px;width:52px;height:52px;display:inline-flex;align-items:center;justify-content:center;border-radius:18px;font-size:1.35rem;box-shadow:inset 0 1px 0 rgba(255,255,255,.35)}
.promotion-page .stat-content{position:relative;z-index:1;flex:1 1 auto;min-width:0}
.promotion-page .stat-title{display:block;margin-bottom:.35rem;font-size:.72rem;font-weight:800;letter-spacing:.1em;text-transform:uppercase;color:#64748b}
.promotion-page .stat-value{margin:0;font-size:1.5rem;font-weight:600;line-height:1.1;color:#0f172a}
.promotion-page .stat-subtitle{display:block;margin-top:.35rem;font-size:.82rem;color:#475569}
.promotion-page .theme-slate{background:linear-gradient(135deg,#ffffff 0%,#f8fafc 100%)}
.promotion-page .theme-green{background:linear-gradient(135deg,#ffffff 0%,#ecfdf5 100%)}
.promotion-page .theme-amber{background:linear-gradient(135deg,#ffffff 0%,#fffbeb 100%)}
.promotion-page .theme-rose{background:linear-gradient(135deg,#ffffff 0%,#fff1f2 100%)}
.promotion-page .icon-slate{color:#475569;background:linear-gradient(135deg,rgba(71,85,105,.14),rgba(148,163,184,.28))}
.promotion-page .icon-green{color:#059669;background:linear-gradient(135deg,rgba(5,150,105,.16),rgba(52,211,153,.28))}
.promotion-page .icon-amber{color:#d97706;background:linear-gradient(135deg,rgba(217,119,6,.16),rgba(251,191,36,.3))}
.promotion-page .icon-rose{color:#be123c;background:linear-gradient(135deg,rgba(190,18,60,.14),rgba(251,113,133,.28))}
.promotion-page .promotion-card{border:1px solid rgba(15,23,42,.06);border-radius:20px;box-shadow:0 12px 28px rgba(15,23,42,.07);overflow:hidden}
.promotion-page .promotion-card-header{padding:1rem 1.25rem;background:#fff;border-bottom:1px solid #eef2f7}
.promotion-page .promotion-card-header h4{font-size:1.05rem;font-weight:700;color:#0f172a}
.promotion-page .promotion-filter-block{padding-bottom:1rem;border-bottom:1px solid #eef2f7}
.promotion-page .promotion-label{display:block;margin-bottom:.35rem;font-size:.72rem;font-weight:700;letter-spacing:.08em;text-transform:uppercase;color:#64748b}
.promotion-page .promotion-filter-actions{display:flex;align-items:center;gap:.5rem;flex-wrap:nowrap}
.promotion-page .promotion-filter-actions .btn{white-space:nowrap}
.promotion-page .promotion-action-panel{padding:1rem;border:1px solid #e2e8f0;border-radius:16px;background:#f8fafc}
.promotion-page .promotion-action-buttons{display:flex;align-items:center;gap:.5rem;flex-wrap:wrap}
.promotion-page .promotion-note{padding:.85rem 1rem;border:1px solid transparent;border-radius:14px;font-size:.9rem}
.promotion-page .promotion-note--info{border-color:#e2e8f0;background:#f8fafc;color:#475569}
.promotion-page .promotion-table{min-width:960px}
.promotion-page .promotion-table thead th{padding-top:.8rem;padding-bottom:.8rem;border-top:0;border-bottom:1px solid #e2e8f0;background:#f8fafc;color:#64748b;font-size:.7rem;font-weight:700;letter-spacing:.06em;text-transform:uppercase;white-space:nowrap}
.promotion-page .promotion-table tbody td{border-color:#eef2f7;vertical-align:middle}
.promotion-page .promotion-table tbody tr:hover{background:#f8fafc}
.promotion-page .promotion-pill{display:inline-flex;align-items:center;padding:.32rem .62rem;border-radius:999px;font-size:.74rem;font-weight:600;line-height:1.2;white-space:nowrap}
.promotion-page .promotion-pill--success{background:#ecfdf5;color:#047857}
.promotion-page .promotion-pill--promoted{background:#f1f5f9;color:#334155}
.promotion-page .promotion-pill--warning{background:#fffbeb;color:#b45309}
.promotion-page .promotion-pill--muted{background:#f1f5f9;color:#475569}
.promotion-page .promotion-remark{display:block;max-width:240px;padding:.35rem .55rem;border-radius:10px;background:#f8fafc;color:#475569;font-size:.78rem;text-align:left;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
@media (max-width:1199.98px){.promotion-page .dashboard-stat-card{min-height:150px;flex-direction:column;align-items:flex-start;gap:.75rem;padding:1rem}}
@media (max-width:767.98px){.promotion-page .promotion-filter-actions{justify-content:flex-start}.promotion-page .promotion-action-buttons{width:100%}}
`;

export default function PromotionsTable({
  students,
  batches,
  grades,
  sourceYear,
  targetYear,
  gradeId,
  section,
  resultStatus,
  sections,
  stats,
}: {
  students: StudentRow[];
  batches: BatchRow[];
  grades: { id: number; name: string }[];
  sourceYear: string;
  targetYear: string;
  gradeId: string;
  section: string;
  resultStatus: string;
  sections: string[];
  stats: { total: number; eligible: number; withoutResults: number; alreadyPromoted: number };
}) {
  const router = useRouter();
  const [selected, setSelected] = useState<number[]>([]);
  const [modal, setModal] = useState<"single" | "bulk" | null>(null);
  const [modalAction, setModalAction] = useState<"promote" | "archive">("promote");
  const [activeStudent, setActiveStudent] = useState<StudentRow | null>(null);
  const [confirmNoResults, setConfirmNoResults] = useState(false);
  const [remark, setRemark] = useState("");
  const [busy, setBusy] = useState(false);

  const selectable = students.filter((s) => s.status === "active");
  const allChecked =
    selectable.length > 0 && selected.length === selectable.length;

  function toggleAll() {
    setSelected(allChecked ? [] : selectable.map((s) => s.id));
  }
  function toggleOne(id: number) {
    setSelected((s) => (s.includes(id) ? s.filter((x) => x !== id) : [...s, id]));
  }

  function openSingle(s: StudentRow, action: "promote" | "archive") {
    setActiveStudent(s);
    setModalAction(action);
    setConfirmNoResults(false);
    setModal("single");
  }
  function openBulk(action: "promote" | "archive") {
    setModalAction(action);
    setConfirmNoResults(false);
    setModal("bulk");
  }

  const modalTargets =
    modal === "single" && activeStudent ? [activeStudent] : students.filter((s) => selected.includes(s.id) && s.status === "active");
  const modalHasNoResults = modalTargets.some((s) => s.resultsCount === 0);

  async function doProcess() {
    if (!modal) return;
    setBusy(true);
    try {
      const ids = modal === "single" && activeStudent ? [activeStudent.id] : selected;
      const res = await fetch("/api/promotions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mode: modal,
          action: modalAction,
          student_ids: ids,
          confirm_without_results: confirmNoResults,
          remark,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        alert(data.message ?? "Action failed.");
        return;
      }
      setModal(null);
      setSelected([]);
      setConfirmNoResults(false);
      setRemark("");
      router.refresh();
    } catch {
      alert("Network error during the action.");
    } finally {
      setBusy(false);
    }
  }

  async function undoBatch(batchId: number) {
    if (
      !confirm(
        `Undo batch #${batchId} for this student and its other processed students? Results will not change.`
      )
    )
      return;
    const res = await fetch(`/api/promotions/${batchId}/undo`, { method: "POST" });
    if (res.ok) router.refresh();
    else alert("Could not undo this batch.");
  }

  const STAT_CARDS = [
    {
      theme: "theme-slate",
      icon: "fa fa-users",
      iconCls: "icon-slate",
      title: "Total students",
      value: stats.total,
      subtitle: "Students in the selected year",
    },
    {
      theme: "theme-green",
      icon: "fa fa-check-circle",
      iconCls: "icon-green",
      title: "Eligible",
      value: stats.eligible,
      subtitle: "Ready to process",
    },
    {
      theme: "theme-amber",
      icon: "fa fa-exclamation-circle",
      iconCls: "icon-amber",
      title: "Without results",
      value: stats.withoutResults,
      subtitle: "Needs confirmation",
    },
    {
      theme: "theme-rose",
      icon: "fa fa-graduation-cap",
      iconCls: "icon-rose",
      title: "Already promoted",
      value: stats.alreadyPromoted,
      subtitle: "Processed students",
    },
  ];

  return (
    <section className="section promotion-page">
      <style>{PROMOTION_CSS}</style>
      <div className="page-header p-2">
        <div className="d-flex justify-content-between align-items-center flex-wrap">
          <div>
            <h4 className="page-title font-weight-bold mb-1">Promote Students</h4>
            <p className="text-white-50 small mb-0">
              {sourceYear} <span className="mx-1">&rarr;</span> {targetYear}
            </p>
          </div>
        </div>
      </div>

      {/* Stat cards (exact replica) */}
      <div className="row mb-2">
        {STAT_CARDS.map((c) => (
          <div key={c.title} className="col-12 col-md-6 col-xl-3 mb-3">
            <div className={`dashboard-stat-card ${c.theme} h-100`}>
              <div className={`stat-icon ${c.iconCls}`}>
                <i className={c.icon} />
              </div>
              <div className="stat-content">
                <span className="stat-title">{c.title}</span>
                <h3 className="stat-value">{c.value}</h3>
                <span className="stat-subtitle">{c.subtitle}</span>
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="card promotion-card">
        <div className="card-header promotion-card-header d-flex justify-content-between align-items-center">
          <h4 className="mb-0">Students in {sourceYear}</h4>
          <span className="promotion-pill promotion-pill--muted">{sourceYear}</span>
        </div>
        <div className="card-body">
          {/* Filter (exact replica) */}
          <div className="promotion-filter-block mb-4">
            <form method="GET" action="/school/promotions" className="mb-0">
              <div className="row align-items-end">
                <div className="col-lg-4 col-md-6 mb-3 mb-lg-0">
                  <label className="promotion-label" htmlFor="grade_id">Grade</label>
                  <select name="grade_id" id="grade_id" className="form-control" defaultValue={gradeId}>
                    <option value="">All grades</option>
                    {grades.map((g) => (
                      <option key={g.id} value={g.id}>
                        {g.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="col-lg-3 col-md-6 mb-3 mb-lg-0">
                  <label className="promotion-label" htmlFor="section">Section</label>
                  <select name="section" id="section" className="form-control" defaultValue={section}>
                    <option value="">All sections</option>
                    {sections.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="col-lg-3 col-md-6 mb-3 mb-lg-0">
                  <label className="promotion-label" htmlFor="result_status">Result status</label>
                  <select
                    name="result_status"
                    id="result_status"
                    className="form-control"
                    defaultValue={resultStatus}
                  >
                    <option value="">With and without results</option>
                    <option value="with_results">With results</option>
                    <option value="without_results">No results</option>
                  </select>
                </div>
                <div className="col-lg-2 col-md-6">
                  <div className="promotion-filter-actions">
                    <button className="btn btn-sm btn-primary" type="submit">
                      <i className="fa fa-filter" /> Filter
                    </button>
                    <a href="/school/promotions" className="btn btn-sm btn-outline-secondary">
                      Reset
                    </a>
                  </div>
                </div>
              </div>
            </form>
          </div>

          <div className="promotion-note promotion-note--info mb-4">
            Select a grade to use Promote/Archive all or selected. Individual actions remain
            available in each row.
          </div>

          {/* Bulk action panel */}
          <div className="promotion-action-panel mb-4">
            <div className="promotion-action-buttons">
              <button
                className="btn btn-sm btn-primary"
                disabled={selected.length === 0}
                onClick={() => openBulk("promote")}
              >
                <i className="fa fa-arrow-up mr-1" /> Promote selected ({selected.length})
              </button>
              <button
                className="btn btn-sm btn-outline-secondary"
                disabled={selected.length === 0}
                onClick={() => openBulk("archive")}
              >
                <i className="fa fa-archive mr-1" /> Archive selected
              </button>
              <small className="text-muted">
                Selected students will be processed into {targetYear}.
              </small>
            </div>
          </div>

          <div className="table-responsive">
            <table className="table table-hover text-center promotion-table mb-0">
              <thead>
                <tr>
                  <th style={{ width: 42 }}>
                    <input
                      type="checkbox"
                      id="selectAllStudents"
                      title="Select all visible Active students"
                      checked={allChecked}
                      onChange={toggleAll}
                      disabled={selectable.length === 0}
                      aria-label="Select all"
                    />
                  </th>
                  <th>Roll</th>
                  <th>Student name</th>
                  <th>Father name</th>
                  <th>Grade</th>
                  <th>Section</th>
                  <th>Status</th>
                  <th>Results</th>
                  <th style={{ minWidth: 170 }}>Remarks</th>
                  <th style={{ minWidth: 145 }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {students.length === 0 ? (
                  <tr>
                    <td colSpan={10} className="text-center py-5">
                      <div className="empty-state">
                        <i className="fas fa-users fa-3x text-muted mb-3" />
                        <h5 className="text-muted">No students found</h5>
                        <p className="text-muted">
                          No {sourceYear} students match this filter.
                        </p>
                      </div>
                    </td>
                  </tr>
                ) : (
                  students.map((s) => {
                    const done = s.status !== "active";
                    return (
                      <tr key={s.id}>
                        <td>
                          <input
                            type="checkbox"
                            className="student-check"
                            checked={selected.includes(s.id)}
                            onChange={() => toggleOne(s.id)}
                            disabled={done}
                            aria-label={`Select ${s.studentName}`}
                          />
                        </td>
                        <td>{s.roll}</td>
                        <td className="text-left">
                          <Link href={`/school/students/${s.id}/history`}>{s.studentName}</Link>
                          <br />
                          <small className="text-muted">{s.studentCode}</small>
                        </td>
                        <td className="text-left">{s.fatherName ?? "—"}</td>
                        <td>{s.gradeName}</td>
                        <td>{s.section ?? "—"}</td>
                        <td>
                          {done ? (
                            <span className="promotion-pill promotion-pill--promoted">
                              {s.status === "promoted" ? "Promoted" : "Archived"}
                            </span>
                          ) : (
                            <span className="promotion-pill promotion-pill--success">Active</span>
                          )}
                        </td>
                        <td>
                          {s.resultsCount > 0 ? (
                            <span className="promotion-pill promotion-pill--success">With results</span>
                          ) : (
                            <span className="promotion-pill promotion-pill--warning">No results</span>
                          )}
                        </td>
                        <td>
                          <span className="text-muted">—</span>
                        </td>
                        <td>
                          {done && s.batch ? (
                            <button
                              className="btn btn-sm btn-outline-danger"
                              onClick={() => undoBatch(s.batch!.id)}
                            >
                              <i className="fa fa-undo" /> Undo batch
                            </button>
                          ) : (
                            <>
                              <button
                                className="btn btn-sm btn-outline-primary mr-1 mb-1"
                                onClick={() => openSingle(s, "promote")}
                              >
                                <i className="fa fa-arrow-up" /> Promote
                              </button>
                              <button
                                className="btn btn-sm btn-outline-secondary mb-1"
                                onClick={() => openSingle(s, "archive")}
                              >
                                <i className="fa fa-archive" /> Archive
                              </button>
                            </>
                          )}
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
            <small className="text-muted d-md-none d-lg-none">
              <i className="fa fa-arrows-h" /> Swipe horizontally to view all columns.
            </small>
          </div>
        </div>
      </div>

      {/* Past batches with undo */}
      {batches.length > 0 ? (
        <div className="card promotion-card mt-4">
          <div className="card-header promotion-card-header">
            <h4 className="mb-0">Promotion History</h4>
          </div>
          <div className="card-body">
            <div className="table-responsive">
              <table className="table table-hover text-center promotion-table mb-0">
                <thead>
                  <tr>
                    <th>#</th>
                    <th>Date</th>
                    <th>Students</th>
                    <th>From</th>
                    <th>To</th>
                    <th>Year</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {batches.map((b) => (
                    <tr key={b.id}>
                      <td>{b.id}</td>
                      <td>{new Date(b.createdAt).toLocaleDateString("en-GB")}</td>
                      <td>{b.count}</td>
                      <td>{b.fromGrade}</td>
                      <td>{b.toGrade}</td>
                      <td>
                        {b.fromYear} &rarr; {b.toYear}
                      </td>
                      <td>
                        <button
                          className="btn btn-sm btn-outline-danger"
                          onClick={() => undoBatch(b.id)}
                        >
                          <i className="fa fa-undo" /> Undo batch
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      ) : null}

      {/* Confirm modal (exact replica) */}
      {modal ? (
        <div
          className="modal d-block"
          style={{ background: "rgba(0,0,0,0.5)" }}
          tabIndex={-1}
          role="dialog"
        >
          <div className="modal-dialog modal-dialog-centered" role="document">
            <div className="modal-content">
              <div className="modal-header">
                <h5 className="modal-title" id="singleActionTitle">
                  Confirm student action
                </h5>
                <button type="button" className="close" onClick={() => setModal(null)}>
                  <span aria-hidden="true">&times;</span>
                </button>
              </div>
              <div className="modal-body">
                {modal === "single" && activeStudent ? (
                  <p>
                    <strong>Student:</strong> {activeStudent.studentName}
                    <br />
                    <strong>Students:</strong> 1
                  </p>
                ) : (
                  <p>
                    <strong>Students:</strong> {modalTargets.length}
                  </p>
                )}
                <p>
                  {modal === "single" && activeStudent ? (
                    <>
                      <strong>Source:</strong> {activeStudent.gradeName} ({sourceYear})
                      <br />
                      <strong>Target:</strong>{" "}
                      {modalAction === "promote"
                        ? `${activeStudent.nextGradeName} in ${targetYear}`
                        : `Archive from ${sourceYear}`}
                    </>
                  ) : (
                    <>
                      <strong>Source:</strong> {sourceYear}
                      <br />
                      <strong>Target:</strong>{" "}
                      {modalAction === "promote" ? `Next grade in ${targetYear}` : "Archive"}
                    </>
                  )}
                </p>
                <div className={`alert alert-warning ${modalHasNoResults ? "" : "d-none"}`}>
                  {modal === "single"
                    ? `This student has no uploaded results for ${sourceYear}.`
                    : `${modalTargets.filter((s) => s.resultsCount === 0).length} selected student(s) have no uploaded results for ${sourceYear}.`}
                  <div className="custom-control custom-checkbox mt-2">
                    <input
                      type="checkbox"
                      className="custom-control-input"
                      id="singleConfirmWithoutResults"
                      checked={confirmNoResults}
                      onChange={(e) => setConfirmNoResults(e.target.checked)}
                    />
                    <label
                      className="custom-control-label"
                      htmlFor="singleConfirmWithoutResults"
                    >
                      I confirm this action without results.
                    </label>
                  </div>
                </div>
                <div className="form-group mb-0">
                  <label htmlFor="promotionRemark">Remark (optional)</label>
                  <input
                    type="text"
                    id="promotionRemark"
                    className="form-control"
                    value={remark}
                    onChange={(e) => setRemark(e.target.value)}
                  />
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={() => setModal(null)}>
                  Cancel
                </button>
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={doProcess}
                  disabled={busy || (modalHasNoResults && !confirmNoResults)}
                >
                  {busy ? "Working…" : "Confirm"}
                </button>
              </div>
            </div>
          </div>
        </div>
      ) : null}
    </section>
  );
}
