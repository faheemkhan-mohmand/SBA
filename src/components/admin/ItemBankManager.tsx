/**
 * SBA Portal — Community Project
 * Super-admin item-bank manager: filter, list, add/edit questions
 * (English + Urdu, MCQ/RRQ/ERQ) and bulk JSON import.
 */
"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";

interface Grade {
  id: number;
  name: string;
}
interface Subject {
  id: number;
  name: string;
  hasUrdu: boolean;
}
export interface ItemRow {
  id: number;
  gradeId: number;
  subjectId: number;
  type: string;
  questionEn: string;
  questionUr: string | null;
  optionAEn: string | null;
  optionBEn: string | null;
  optionCEn: string | null;
  optionDEn: string | null;
  optionAUr: string | null;
  optionBUr: string | null;
  optionCUr: string | null;
  optionDUr: string | null;
  correctOption: string | null;
  answerNotes: string | null;
  marks: number;
  difficulty: string;
  isActive: boolean;
}

const EMPTY = {
  id: 0,
  gradeId: 0,
  subjectId: 0,
  type: "MCQ",
  questionEn: "",
  questionUr: "",
  optionAEn: "", optionBEn: "", optionCEn: "", optionDEn: "",
  optionAUr: "", optionBUr: "", optionCUr: "", optionDUr: "",
  correctOption: "",
  answerNotes: "",
  marks: 1,
  difficulty: "medium",
  isActive: true,
};

type Draft = typeof EMPTY;

export default function ItemBankManager({
  grades,
  subjects,
  items,
}: {
  grades: Grade[];
  subjects: Subject[];
  items: ItemRow[];
}) {
  const router = useRouter();
  const [fGrade, setFGrade] = useState("");
  const [fSubject, setFSubject] = useState("");
  const [fType, setFType] = useState("");
  const [fQuery, setFQuery] = useState("");

  const [draft, setDraft] = useState<Draft | null>(null);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [importJson, setImportJson] = useState("");
  const [importOpen, setImportOpen] = useState(false);

  const filtered = useMemo(
    () =>
      items.filter(
        (i) =>
          (!fGrade || String(i.gradeId) === fGrade) &&
          (!fSubject || String(i.subjectId) === fSubject) &&
          (!fType || i.type === fType) &&
          (!fQuery || i.questionEn.toLowerCase().includes(fQuery.toLowerCase()))
      ),
    [items, fGrade, fSubject, fType, fQuery]
  );

  function startNew() {
    setMsg(null);
    setDraft({ ...EMPTY, gradeId: grades[0]?.id ?? 0, subjectId: subjects[0]?.id ?? 0 });
  }

  function startEdit(i: ItemRow) {
    setMsg(null);
    setDraft({
      id: i.id,
      gradeId: i.gradeId,
      subjectId: i.subjectId,
      type: i.type,
      questionEn: i.questionEn,
      questionUr: i.questionUr ?? "",
      optionAEn: i.optionAEn ?? "", optionBEn: i.optionBEn ?? "",
      optionCEn: i.optionCEn ?? "", optionDEn: i.optionDEn ?? "",
      optionAUr: i.optionAUr ?? "", optionBUr: i.optionBUr ?? "",
      optionCUr: i.optionCUr ?? "", optionDUr: i.optionDUr ?? "",
      correctOption: i.correctOption ?? "",
      answerNotes: i.answerNotes ?? "",
      marks: i.marks,
      difficulty: i.difficulty,
      isActive: i.isActive,
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function save() {
    if (!draft) return;
    setBusy(true);
    setMsg(null);
    try {
      const res = await fetch(
        draft.id ? `/api/admin/item-bank/${draft.id}` : "/api/admin/item-bank",
        {
          method: draft.id ? "PUT" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(draft),
        }
      );
      const data = await res.json();
      if (!res.ok || !data.success) {
        setMsg({ ok: false, text: data.message ?? "Save failed." });
        return;
      }
      setDraft(null);
      setMsg({ ok: true, text: draft.id ? "Question updated." : "Question added." });
      router.refresh();
    } catch {
      setMsg({ ok: false, text: "Network error." });
    } finally {
      setBusy(false);
    }
  }

  async function remove(id: number) {
    if (!confirm("Delete this question from the item bank?")) return;
    const res = await fetch(`/api/admin/item-bank/${id}`, { method: "DELETE" });
    if (res.ok) {
      setMsg({ ok: true, text: "Question deleted." });
      router.refresh();
    } else {
      setMsg({ ok: false, text: "Delete failed." });
    }
  }

  async function doImport() {
    setBusy(true);
    setMsg(null);
    try {
      const parsed = JSON.parse(importJson);
      const arr = Array.isArray(parsed) ? parsed : parsed.items;
      if (!Array.isArray(arr) || arr.length === 0) {
        setMsg({ ok: false, text: "Provide a JSON array of questions." });
        return;
      }
      const res = await fetch("/api/admin/item-bank/import", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ items: arr }),
      });
      const data = await res.json();
      setMsg({ ok: res.ok && data.success, text: data.message ?? "Import done." });
      if (res.ok) {
        setImportJson("");
        setImportOpen(false);
        router.refresh();
      }
    } catch (e) {
      setMsg({ ok: false, text: `Invalid JSON: ${e instanceof Error ? e.message : "error"}` });
    } finally {
      setBusy(false);
    }
  }

  const input = "form-control form-control-sm";

  return (
    <>
      {/* Editor */}
      {draft ? (
        <div className="admin-card mb-4">
          <div className="card-header d-flex justify-content-between align-items-center">
            <h6 className="mb-0 font-weight-bold">
              <i className="fas fa-pen mr-2 text-success" />
              {draft.id ? `Edit Question #${draft.id}` : "Add Question"}
            </h6>
            <button className="btn btn-sm btn-outline-secondary" onClick={() => setDraft(null)}>
              Cancel
            </button>
          </div>
          <div className="card-body">
            <div className="row">
              <div className="col-md-3 col-6 mb-2">
                <label className="small font-weight-bold">Grade</label>
                <select
                  className={input}
                  value={draft.gradeId}
                  onChange={(e) => setDraft({ ...draft, gradeId: Number(e.target.value) })}
                >
                  {grades.map((g) => (
                    <option key={g.id} value={g.id}>{g.name}</option>
                  ))}
                </select>
              </div>
              <div className="col-md-3 col-6 mb-2">
                <label className="small font-weight-bold">Subject</label>
                <select
                  className={input}
                  value={draft.subjectId}
                  onChange={(e) => setDraft({ ...draft, subjectId: Number(e.target.value) })}
                >
                  {subjects.map((s) => (
                    <option key={s.id} value={s.id}>{s.name}</option>
                  ))}
                </select>
              </div>
              <div className="col-md-2 col-6 mb-2">
                <label className="small font-weight-bold">Type</label>
                <select
                  className={input}
                  value={draft.type}
                  onChange={(e) => {
                    const t = e.target.value;
                    setDraft({
                      ...draft,
                      type: t,
                      marks: t === "MCQ" ? 1 : t === "RRQ" ? 4 : 8,
                    });
                  }}
                >
                  <option value="MCQ">MCQ</option>
                  <option value="RRQ">RRQ</option>
                  <option value="ERQ">ERQ</option>
                </select>
              </div>
              <div className="col-md-2 col-6 mb-2">
                <label className="small font-weight-bold">Marks</label>
                <input
                  type="number" min={1} max={100} className={input}
                  value={draft.marks}
                  onChange={(e) => setDraft({ ...draft, marks: Number(e.target.value) })}
                />
              </div>
              <div className="col-md-2 col-6 mb-2">
                <label className="small font-weight-bold">Difficulty</label>
                <select
                  className={input}
                  value={draft.difficulty}
                  onChange={(e) => setDraft({ ...draft, difficulty: e.target.value })}
                >
                  <option value="easy">Easy</option>
                  <option value="medium">Medium</option>
                  <option value="hard">Hard</option>
                </select>
              </div>

              <div className="col-12 mb-2">
                <label className="small font-weight-bold">Question (English) *</label>
                <textarea
                  className={input} rows={2} required
                  value={draft.questionEn}
                  onChange={(e) => setDraft({ ...draft, questionEn: e.target.value })}
                />
              </div>
              <div className="col-12 mb-2">
                <label className="small font-weight-bold">Question (Urdu — optional)</label>
                <textarea
                  className={`${input} urdu-text`} rows={2}
                  value={draft.questionUr}
                  onChange={(e) => setDraft({ ...draft, questionUr: e.target.value })}
                />
              </div>

              {draft.type === "MCQ" ? (
                <>
                  {(["A", "B", "C", "D"] as const).map((L) => (
                    <div className="col-md-3 col-6 mb-2" key={L}>
                      <label className="small font-weight-bold">Option {L} {L === "A" || L === "B" ? "*" : ""}</label>
                      <input
                        type="text" className={input}
                        value={draft[`option${L}En` as keyof Draft] as string}
                        onChange={(e) =>
                          setDraft({ ...draft, [`option${L}En`]: e.target.value } as Draft)
                        }
                      />
                    </div>
                  ))}
                  <div className="col-md-3 col-6 mb-2">
                    <label className="small font-weight-bold">Correct option *</label>
                    <select
                      className={input}
                      value={draft.correctOption}
                      onChange={(e) => setDraft({ ...draft, correctOption: e.target.value })}
                    >
                      <option value="">—</option>
                      <option value="A">A</option>
                      <option value="B">B</option>
                      <option value="C">C</option>
                      <option value="D">D</option>
                    </select>
                  </div>
                </>
              ) : (
                <div className="col-12 mb-2">
                  <label className="small font-weight-bold">Model answer / rubric (optional)</label>
                  <textarea
                    className={input} rows={2}
                    value={draft.answerNotes}
                    onChange={(e) => setDraft({ ...draft, answerNotes: e.target.value })}
                  />
                </div>
              )}
            </div>

            {msg ? (
              <div className={`alert ${msg.ok ? "alert-success" : "alert-danger"} py-2 small`}>
                {msg.text}
              </div>
            ) : null}

            <div className="d-flex" style={{ gap: "0.5rem" }}>
              <button className="btn btn-success btn-sm" onClick={save} disabled={busy}>
                <i className="fas fa-save mr-1" /> {busy ? "Saving…" : "Save Question"}
              </button>
              <button className="btn btn-outline-secondary btn-sm" onClick={() => setDraft(null)}>
                Cancel
              </button>
            </div>
          </div>
        </div>
      ) : null}

      {/* Toolbar + filters */}
      <div className="admin-card mb-4">
        <div className="card-header d-flex flex-wrap align-items-center justify-content-between">
          <h6 className="mb-0 font-weight-bold">
            <i className="fas fa-book mr-2 text-success" /> Item Bank ({items.length} questions)
          </h6>
          <div className="d-flex" style={{ gap: "0.4rem" }}>
            <button className="btn btn-sm btn-success" onClick={startNew}>
              <i className="fas fa-plus mr-1" /> Add Question
            </button>
            <button
              className="btn btn-sm btn-outline-success"
              onClick={() => setImportOpen((v) => !v)}
            >
              <i className="fas fa-file-import mr-1" /> Bulk JSON Import
            </button>
          </div>
        </div>

        {importOpen ? (
          <div className="card-body border-bottom">
            <label className="small font-weight-bold">
              Paste a JSON array — format:
              <code className="ml-1">
                {`[{"grade":"Grade-6","subject":"Mathematics","type":"MCQ","questionEn":"2+2=?","optionAEn":"4","optionBEn":"5","correctOption":"A"}]`}
              </code>
              (optional: questionUr, optionCUr…, marks, difficulty, answerNotes)
            </label>
            <textarea
              className="form-control font-monospace"
              style={{ fontSize: "0.8rem" }}
              rows={7}
              value={importJson}
              onChange={(e) => setImportJson(e.target.value)}
              placeholder='[{"grade":"Grade-6","subject":"Mathematics","type":"MCQ","questionEn":"...","optionAEn":"...","optionBEn":"...","correctOption":"A"}]'
            />
            <button
              className="btn btn-success btn-sm mt-2"
              onClick={doImport}
              disabled={busy || !importJson.trim()}
            >
              <i className="fas fa-file-import mr-1" /> {busy ? "Importing…" : "Import Questions"}
            </button>
          </div>
        ) : null}

        <div className="card-body py-2">
          <div className="row g-2 align-items-end">
            <div className="col-md-3 col-6">
              <label className="small font-weight-bold">Grade</label>
              <select className={input} value={fGrade} onChange={(e) => setFGrade(e.target.value)}>
                <option value="">All</option>
                {grades.map((g) => (
                  <option key={g.id} value={g.id}>{g.name}</option>
                ))}
              </select>
            </div>
            <div className="col-md-3 col-6">
              <label className="small font-weight-bold">Subject</label>
              <select className={input} value={fSubject} onChange={(e) => setFSubject(e.target.value)}>
                <option value="">All</option>
                {subjects.map((s) => (
                  <option key={s.id} value={s.id}>{s.name}</option>
                ))}
              </select>
            </div>
            <div className="col-md-2 col-6">
              <label className="small font-weight-bold">Type</label>
              <select className={input} value={fType} onChange={(e) => setFType(e.target.value)}>
                <option value="">All</option>
                <option value="MCQ">MCQ</option>
                <option value="RRQ">RRQ</option>
                <option value="ERQ">ERQ</option>
              </select>
            </div>
            <div className="col-md-4 col-6">
              <label className="small font-weight-bold">Search</label>
              <input
                type="text" className={input}
                value={fQuery}
                onChange={(e) => setFQuery(e.target.value)}
                placeholder="Question text…"
              />
            </div>
          </div>
        </div>

        <div className="table-responsive">
          <table className="table table-hover admin-table mb-0">
            <thead>
              <tr>
                <th>#</th>
                <th>Grade</th>
                <th>Subject</th>
                <th>Type</th>
                <th>Question</th>
                <th>Marks</th>
                <th>Difficulty</th>
                <th>Active</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={9} className="text-center text-muted py-4">
                    No questions match. The item bank starts empty — add questions or use the bulk
                    JSON import.
                  </td>
                </tr>
              ) : (
                filtered.slice(0, 100).map((i, idx) => (
                  <tr key={i.id}>
                    <td>{idx + 1}</td>
                    <td>{grades.find((g) => g.id === i.gradeId)?.name ?? "—"}</td>
                    <td>{subjects.find((s) => s.id === i.subjectId)?.name ?? "—"}</td>
                    <td><span className="badge badge-success">{i.type}</span></td>
                    <td style={{ maxWidth: 360 }} className="text-truncate">
                      {i.questionEn}
                    </td>
                    <td>{i.marks}</td>
                    <td className="text-capitalize">{i.difficulty}</td>
                    <td>
                      {i.isActive ? (
                        <span className="badge badge-active">Active</span>
                      ) : (
                        <span className="badge badge-suspended">Off</span>
                      )}
                    </td>
                    <td>
                      <button className="btn btn-sm btn-outline-primary mr-1" onClick={() => startEdit(i)}>
                        <i className="fas fa-pen" />
                      </button>
                      <button className="btn btn-sm btn-outline-danger" onClick={() => remove(i.id)}>
                        <i className="fas fa-trash" />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
        {filtered.length > 100 ? (
          <div className="card-body py-2 small text-muted">
            Showing first 100 of {filtered.length} — narrow the filters.
          </div>
        ) : null}
      </div>

      {!draft && msg ? (
        <div className={`alert ${msg.ok ? "alert-success" : "alert-danger"} py-2 small`}>{msg.text}</div>
      ) : null}
    </>
  );
}
