/**
 * SBA Portal — Community Project
 * Admin paper-blueprint manager: design professional paper structures
 * (MCQ / RRQ / ERQ counts, duration, printed instructions). The ACTIVE
 * blueprint for a paper type is what schools get when they generate.
 */
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export interface BlueprintRow {
  id: number;
  name: string;
  paperType: string;
  mcqCount: number;
  rrqCount: number;
  erqCount: number;
  timeMinutes: number;
  instructions: string;
  academicYear: string;
  isActive: boolean;
}

// Draft rows use id 0 for "new" and the real id when editing
type Draft = BlueprintRow;

const EMPTY: Draft = {
  id: 0,
  name: "",
  paperType: "semester",
  mcqCount: 10,
  rrqCount: 4,
  erqCount: 1,
  timeMinutes: 90,
  instructions: "",
  academicYear: "2026-27",
  isActive: true,
};

export default function BlueprintManager({
  blueprints,
  years,
}: {
  blueprints: BlueprintRow[];
  years: string[];
}) {
  const router = useRouter();
  const [draft, setDraft] = useState<Draft | null>(null);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);

  function set<K extends keyof Draft>(key: K, value: Draft[K]) {
    setDraft((d) => (d ? { ...d, [key]: value } : d));
  }

  async function save(e: React.FormEvent) {
    e.preventDefault();
    if (!draft) return;
    setBusy(true);
    setMsg(null);
    try {
      const payload = {
        name: draft.name,
        paperType: draft.paperType,
        mcqCount: draft.mcqCount,
        rrqCount: draft.rrqCount,
        erqCount: draft.erqCount,
        timeMinutes: draft.timeMinutes,
        instructions: draft.instructions,
        academicYear: draft.academicYear,
        isActive: draft.isActive,
      };
      const res = await fetch(
        draft.id ? `/api/admin/blueprints/${draft.id}` : "/api/admin/blueprints",
        {
          method: draft.id ? "PATCH" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        }
      );
      const data = await res.json();
      if (!res.ok || !data.success) {
        setMsg({ ok: false, text: data.message ?? "Save failed." });
        return;
      }
      setMsg({ ok: true, text: draft.id ? "Blueprint updated." : "Blueprint created." });
      setDraft(null);
      router.refresh();
    } catch {
      setMsg({ ok: false, text: "Network error while saving." });
    } finally {
      setBusy(false);
    }
  }

  async function toggleActive(b: BlueprintRow) {
    setBusy(true);
    try {
      await fetch(`/api/admin/blueprints/${b.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isActive: !b.isActive }),
      });
      router.refresh();
    } finally {
      setBusy(false);
    }
  }

  async function remove(b: BlueprintRow) {
    if (!window.confirm(`Delete blueprint "${b.name}"?`)) return;
    setBusy(true);
    try {
      await fetch(`/api/admin/blueprints/${b.id}`, { method: "DELETE" });
      setMsg({ ok: true, text: "Blueprint deleted." });
      router.refresh();
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <div className="mb-4 d-flex flex-wrap align-items-center justify-content-between" style={{ gap: ".5rem" }}>
        <div>
          <h4 className="mb-1 font-weight-bold">Paper Blueprints</h4>
          <p className="text-muted small mb-0">
            Design professional paper structures — section counts, exam duration and printed
            instructions. The active blueprint of each paper type drives the school paper
            generator.
          </p>
        </div>
        <button
          className="btn btn-success"
          onClick={() => {
            setMsg(null);
            setDraft({ ...EMPTY, academicYear: years[0] ?? "2026-27" });
          }}
        >
          <i className="fas fa-plus mr-1" /> New Blueprint
        </button>
      </div>

      {msg ? (
        <div className={`alert ${msg.ok ? "alert-success" : "alert-danger"} py-2`}>{msg.text}</div>
      ) : null}

      {/* Draft form */}
      {draft ? (
        <div className="admin-card mb-4">
          <div className="card-header">
            <h6 className="mb-0 font-weight-bold">
              <i className="fas fa-pen mr-1" /> {draft.id ? "Edit Blueprint" : "New Blueprint"}
            </h6>
          </div>
          <div className="card-body">
            <form onSubmit={save}>
              <div className="row">
                <div className="col-md-4 mb-3">
                  <label>Blueprint Name</label>
                  <input
                    className="form-control"
                    value={draft.name}
                    onChange={(e) => set("name", e.target.value)}
                    placeholder="e.g. Standard Semester Paper"
                    required
                    minLength={3}
                  />
                </div>
                <div className="col-md-4 mb-3">
                  <label>Paper Type</label>
                  <select
                    className="form-control"
                    value={draft.paperType}
                    onChange={(e) => set("paperType", e.target.value)}
                  >
                    <option value="semester">Semester</option>
                    <option value="formative">Formative</option>
                  </select>
                </div>
                <div className="col-md-4 mb-3">
                  <label>Academic Year</label>
                  <select
                    className="form-control"
                    value={draft.academicYear}
                    onChange={(e) => set("academicYear", e.target.value)}
                  >
                    {years.map((y) => (
                      <option key={y} value={y}>
                        {y}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="col-md-3 col-6 mb-3">
                  <label>MCQs (Section A)</label>
                  <input
                    type="number"
                    className="form-control"
                    value={draft.mcqCount}
                    onChange={(e) => set("mcqCount", Number(e.target.value))}
                    min={0}
                    max={50}
                    required
                  />
                </div>
                <div className="col-md-3 col-6 mb-3">
                  <label>RRQs (Section B)</label>
                  <input
                    type="number"
                    className="form-control"
                    value={draft.rrqCount}
                    onChange={(e) => set("rrqCount", Number(e.target.value))}
                    min={0}
                    max={30}
                    required
                  />
                </div>
                <div className="col-md-3 col-6 mb-3">
                  <label>ERQs (Section C)</label>
                  <input
                    type="number"
                    className="form-control"
                    value={draft.erqCount}
                    onChange={(e) => set("erqCount", Number(e.target.value))}
                    min={0}
                    max={20}
                    required
                  />
                </div>
                <div className="col-md-3 col-6 mb-3">
                  <label>Time (minutes)</label>
                  <input
                    type="number"
                    className="form-control"
                    value={draft.timeMinutes}
                    onChange={(e) => set("timeMinutes", Number(e.target.value))}
                    min={10}
                    max={300}
                    required
                  />
                </div>

                <div className="col-12 mb-3">
                  <label>Instructions (printed on every generated paper)</label>
                  <textarea
                    className="form-control"
                    rows={3}
                    value={draft.instructions}
                    onChange={(e) => set("instructions", e.target.value)}
                    placeholder={"e.g.\n1. Read each question carefully before answering.\n2. Attempt all sections.\n3. Marks are shown against each question."}
                    maxLength={1500}
                  />
                </div>

                <div className="col-12 mb-3 form-check">
                  <input
                    type="checkbox"
                    className="form-check-input"
                    id="bpActive"
                    checked={draft.isActive}
                    onChange={(e) => set("isActive", e.target.checked)}
                  />
                  <label className="form-check-label" htmlFor="bpActive">
                    Active (this blueprint is used by the school paper generator for its paper
                    type — most recent active one wins)
                  </label>
                </div>
              </div>

              <div className="d-flex" style={{ gap: ".5rem" }}>
                <button type="submit" className="btn btn-primary" disabled={busy}>
                  <i className="fas fa-save mr-1" /> {busy ? "Saving…" : "Save Blueprint"}
                </button>
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => setDraft(null)}
                  disabled={busy}
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      ) : null}

      {/* Blueprints table */}
      <div className="admin-card">
        <div className="card-header">
          <h6 className="mb-0 font-weight-bold">
            <i className="fas fa-layer-group mr-1" /> All Blueprints ({blueprints.length})
          </h6>
        </div>
        <div className="table-responsive">
          <table className="table table-hover admin-table mb-0">
            <thead>
              <tr>
                <th>Name</th>
                <th>Type</th>
                <th>Structure</th>
                <th>Time</th>
                <th>Year</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {blueprints.length === 0 ? (
                <tr>
                  <td colSpan={7} className="text-center py-4 text-muted">
                    No blueprints yet — the generator uses the built-in defaults
                    (Semester: 10 MCQ + 4 RRQ + 1 ERQ · Formative: 5 MCQ + 2 RRQ).
                  </td>
                </tr>
              ) : (
                blueprints.map((b) => (
                  <tr key={b.id}>
                    <td>
                      <strong>{b.name}</strong>
                      {b.instructions ? (
                        <div className="small text-muted" style={{ maxWidth: 260 }}>
                          {b.instructions.slice(0, 80)}
                          {b.instructions.length > 80 ? "…" : ""}
                        </div>
                      ) : null}
                    </td>
                    <td className="text-capitalize">{b.paperType}</td>
                    <td>
                      {b.mcqCount} MCQ · {b.rrqCount} RRQ · {b.erqCount} ERQ
                    </td>
                    <td>{b.timeMinutes} min</td>
                    <td>{b.academicYear}</td>
                    <td>
                      <span className={`badge ${b.isActive ? "bg-success" : "bg-secondary"}`}>
                        {b.isActive ? "Active" : "Inactive"}
                      </span>
                    </td>
                    <td>
                      <div className="d-flex" style={{ gap: ".25rem" }}>
                        <button
                          className="btn btn-sm btn-outline-primary"
                          title="Edit"
                          onClick={() => {
                            setMsg(null);
                            setDraft({ ...b });
                            window.scrollTo({ top: 0, behavior: "smooth" });
                          }}
                        >
                          <i className="fas fa-pen" />
                        </button>
                        <button
                          className={`btn btn-sm btn-outline-${b.isActive ? "warning" : "success"}`}
                          title={b.isActive ? "Deactivate" : "Activate"}
                          onClick={() => toggleActive(b)}
                          disabled={busy}
                        >
                          <i className={`fas fa-${b.isActive ? "toggle-off" : "toggle-on"}`} />
                        </button>
                        <button
                          className="btn btn-sm btn-outline-danger"
                          title="Delete"
                          onClick={() => remove(b)}
                          disabled={busy}
                        >
                          <i className="fas fa-trash" />
                        </button>
                      </div>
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
