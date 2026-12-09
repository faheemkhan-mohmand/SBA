/**
 * SBA Portal — Community Project
 * Promote Students table (exact replica): filter, checkboxes with
 * bulk promote, single actions, "Confirm student action" modal
 * (confirm without results + remark), past batches with Undo.
 */
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

interface StudentRow {
  id: number;
  roll: string;
  studentName: string;
  fatherName: string | null;
  gradeName: string;
  gradeId: number;
  section: string | null;
  status: string;
  resultsCount: number;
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

function nextYear(year: string): string {
  const [a, b] = year.split("-").map(Number);
  return `${a + 1}-${String(b + 1).padStart(2, "0")}`;
}

export default function PromotionsTable({
  students,
  batches,
  grades,
  year,
  gradeId,
  section,
  resultStatus,
  sections,
}: {
  students: StudentRow[];
  batches: BatchRow[];
  grades: { id: number; name: string }[];
  year: string;
  gradeId: string;
  section: string;
  resultStatus: string;
  sections: string[];
}) {
  const router = useRouter();
  const [selected, setSelected] = useState<number[]>([]);
  const [modal, setModal] = useState<"single" | "bulk" | null>(null);
  const [activeStudent, setActiveStudent] = useState<StudentRow | null>(null);
  const [confirmNoResults, setConfirmNoResults] = useState(false);
  const [remark, setRemark] = useState("");
  const [busy, setBusy] = useState(false);

  const allChecked = students.length > 0 && selected.length === students.length;

  function toggleAll() {
    setSelected(allChecked ? [] : students.map((s) => s.id));
  }
  function toggleOne(id: number) {
    setSelected((s) => (s.includes(id) ? s.filter((x) => x !== id) : [...s, id]));
  }

  async function doPromote() {
    if (!modal) return;
    setBusy(true);
    try {
      const ids = modal === "single" && activeStudent ? [activeStudent.id] : selected;
      const payload = {
        mode: modal,
        student_ids: ids,
        source_year: year,
        grade_id: modal === "single" && activeStudent ? activeStudent.gradeId : undefined,
        confirm_without_results: confirmNoResults,
        remark,
      };
      const res = await fetch("/api/promotions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        alert(data.message ?? "Promotion failed.");
        return;
      }
      setModal(null);
      setSelected([]);
      setConfirmNoResults(false);
      setRemark("");
      router.refresh();
    } catch {
      alert("Network error during promotion.");
    } finally {
      setBusy(false);
    }
  }

  async function undoBatch(batchId: number) {
    if (!confirm("Undo this promotion batch? Students will return to their previous grade and year.")) return;
    const res = await fetch(`/api/promotions/${batchId}/undo`, { method: "POST" });
    if (res.ok) router.refresh();
    else alert("Could not undo this batch.");
  }

  const withoutResults = students.filter(
    (s) => s.id === activeStudent?.id && s.resultsCount === 0
  ).length > 0;

  return (
    <section className="section">
      <div className="page-header p-2">
        <h4 className="page-title font-weight-bold">Promote Students</h4>
      </div>

      {/* Filter (exact replica) */}
      <form method="GET" action="/school/promotions" className="mb-4">
        <div className="card shadow-sm">
          <div className="card-body">
            <div className="row align-items-end">
              <div className="col-md-3 mb-3">
                <label>Grade</label>
                <select name="grade_id" className="form-control" defaultValue={gradeId}>
                  <option value="">All Grades</option>
                  {grades.map((g) => (
                    <option key={g.id} value={g.id}>
                      {g.name}
                    </option>
                  ))}
                </select>
              </div>
              <div className="col-md-3 mb-3">
                <label>Section</label>
                <select name="section" className="form-control" defaultValue={section}>
                  <option value="">All Sections</option>
                  {sections.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </div>
              <div className="col-md-3 mb-3">
                <label>Result status</label>
                <select name="result_status" className="form-control" defaultValue={resultStatus}>
                  <option value="">All</option>
                  <option value="with">With results</option>
                  <option value="without">Without results</option>
                </select>
              </div>
              <div className="col-md-3 mb-3 d-flex">
                <button type="submit" className="btn btn-primary">
                  <i className="fa fa-filter" /> Filter
                </button>
              </div>
            </div>
          </div>
        </div>
      </form>

      <h5 className="mb-3">Students in {year}</h5>

      <div className="card shadow-sm mb-4">
        <div className="card-body">
          {/* Bulk bar */}
          <div className="d-flex align-items-center mb-3 flex-wrap" style={{ gap: ".5rem" }}>
            <button
              className="btn btn-sm btn-primary"
              disabled={selected.length === 0}
              onClick={() => {
                setConfirmNoResults(false);
                setModal("bulk");
              }}
            >
              <i className="fa fa-arrow-up mr-1" /> Promote selected ({selected.length})
            </button>
            <small className="text-muted">
              Promote/Archive all or selected. Individual actions remain available per row.
            </small>
          </div>

          <div className="table-responsive">
            <table className="table table-hover mb-0">
              <thead>
                <tr>
                  <th>
                    <input type="checkbox" checked={allChecked} onChange={toggleAll} aria-label="Select all" />
                  </th>
                  <th>Roll</th>
                  <th>Student name</th>
                  <th>Father name</th>
                  <th>Grade</th>
                  <th>Section</th>
                  <th>Status</th>
                  <th>Results</th>
                  <th>Remarks</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {students.length === 0 ? (
                  <tr>
                    <td colSpan={10} className="text-center py-5">
                      <div className="empty-state">
                        <i className="fas fa-users fa-3x text-muted mb-3" />
                        <h5 className="text-muted">No students found</h5>
                        <p className="text-muted">No students match this filter.</p>
                      </div>
                    </td>
                  </tr>
                ) : (
                  students.map((s) => (
                    <tr key={s.id}>
                      <td>
                        <input
                          type="checkbox"
                          checked={selected.includes(s.id)}
                          onChange={() => toggleOne(s.id)}
                          aria-label={`Select ${s.studentName}`}
                        />
                      </td>
                      <td>{s.roll}</td>
                      <td>{s.studentName}</td>
                      <td>{s.fatherName ?? "—"}</td>
                      <td>{s.gradeName}</td>
                      <td>{s.section ?? "—"}</td>
                      <td>
                        <span
                          className={`badge ${s.status === "active" ? "badge-success" : "badge-secondary"}`}
                        >
                          {s.status}
                        </span>
                      </td>
                      <td>{s.resultsCount}</td>
                      <td>—</td>
                      <td>
                        <button
                          className="btn btn-sm btn-outline-primary"
                          onClick={() => {
                            setActiveStudent(s);
                            setConfirmNoResults(false);
                            setModal("single");
                          }}
                        >
                          <i className="fa fa-arrow-up mr-1" /> Promote
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Past batches with undo (exact replica) */}
      <div className="card shadow-sm">
        <div className="card-header border-bottom">
          <h5 className="mb-0 font-weight-bold">
            <i className="fas fa-history text-primary mr-2" /> Promotion History
          </h5>
        </div>
        <div className="card-body">
          {batches.length === 0 ? (
            <p className="text-muted mb-0">No promotions have been made yet.</p>
          ) : (
            <div className="table-responsive">
              <table className="table table-hover mb-0">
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
                        {b.fromYear} → {b.toYear}
                      </td>
                      <td>
                        <form
                          onSubmit={(e) => {
                            e.preventDefault();
                            undoBatch(b.id);
                          }}
                          className="d-inline"
                        >
                          <button type="submit" className="btn btn-sm btn-warning">
                            <i className="fa fa-undo" /> Undo batch
                          </button>
                        </form>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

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
                    <strong>Current grade:</strong> {activeStudent.gradeName} — students will be
                    moved to the next grade for {nextYear(year)}.
                    {activeStudent.resultsCount === 0 ? (
                      <span className="text-danger d-block mt-2">
                        This student has no recorded results.
                      </span>
                    ) : null}
                  </p>
                ) : (
                  <p>
                    <strong>{selected.length} student(s)</strong> will be moved to the next grade
                    for {nextYear(year)}.
                  </p>
                )}

                <div className="form-group">
                  <label className="d-block">
                    <input
                      type="checkbox"
                      checked={confirmNoResults}
                      onChange={(e) => setConfirmNoResults(e.target.checked)}
                    />{" "}
                    I confirm this action without results.
                  </label>
                </div>
                <div className="form-group">
                  <label>Remark (optional)</label>
                  <input
                    type="text"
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
                <button type="button" className="btn btn-primary" onClick={doPromote} disabled={busy}>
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
