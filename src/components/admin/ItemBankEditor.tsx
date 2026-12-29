/**
 * SBA Portal — Community Project
 * ItemBankEditor — create / edit a single item-bank question (English +
 * Urdu variants, MCQ options, model answer) and bulk JSON import.
 * Used by the admin item-bank page; the list itself is server-rendered.
 */
"use client";

import { useState } from "react";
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

type Draft = {
  id: number;
  gradeId: number;
  subjectId: number;
  type: string;
  questionEn: string;
  questionUr: string;
  optionAEn: string;
  optionBEn: string;
  optionCEn: string;
  optionDEn: string;
  optionAUr: string;
  optionBUr: string;
  optionCUr: string;
  optionDUr: string;
  correctOption: string;
  answerNotes: string;
  marks: number;
  difficulty: string;
  isActive: boolean;
};

function toDraft(i?: ItemRow | null, grades?: Grade[], subjects?: Subject[]): Draft {
  if (i) {
    return {
      id: i.id,
      gradeId: i.gradeId,
      subjectId: i.subjectId,
      type: i.type,
      questionEn: i.questionEn,
      questionUr: i.questionUr ?? "",
      optionAEn: i.optionAEn ?? "",
      optionBEn: i.optionBEn ?? "",
      optionCEn: i.optionCEn ?? "",
      optionDEn: i.optionDEn ?? "",
      optionAUr: i.optionAUr ?? "",
      optionBUr: i.optionBUr ?? "",
      optionCUr: i.optionCUr ?? "",
      optionDUr: i.optionDUr ?? "",
      correctOption: i.correctOption ?? "",
      answerNotes: i.answerNotes ?? "",
      marks: i.marks,
      difficulty: i.difficulty,
      isActive: i.isActive,
    };
  }
  return {
    id: 0,
    gradeId: grades?.[0]?.id ?? 0,
    subjectId: subjects?.[0]?.id ?? 0,
    type: "MCQ",
    questionEn: "",
    questionUr: "",
    optionAEn: "",
    optionBEn: "",
    optionCEn: "",
    optionDEn: "",
    optionAUr: "",
    optionBUr: "",
    optionCUr: "",
    optionDUr: "",
    correctOption: "",
    answerNotes: "",
    marks: 1,
    difficulty: "medium",
    isActive: true,
  };
}

export default function ItemBankEditor({
  grades,
  subjects,
  editItem,
  cancelHref,
}: {
  grades: Grade[];
  subjects: Subject[];
  editItem?: ItemRow | null;
  cancelHref: string;
}) {
  const router = useRouter();
  const [draft, setDraft] = useState<Draft>(() => toDraft(editItem, grades, subjects));
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [importJson, setImportJson] = useState("");
  const [importOpen, setImportOpen] = useState(false);

  async function save() {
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
      setMsg({ ok: true, text: draft.id ? "Question updated." : "Question added." });
      router.push(cancelHref);
      router.refresh();
    } catch {
      setMsg({ ok: false, text: "Network error." });
    } finally {
      setBusy(false);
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
      {/* Editor card */}
      <div className="admin-card mb-4">
        <div className="card-header d-flex justify-content-between align-items-center">
          <h6 className="mb-0 font-weight-bold">
            <i className="fas fa-pen mr-2 text-success" />
            {draft.id ? `Edit Question #${draft.id}` : "Add Question"}
          </h6>
          <a href={cancelHref} className="btn btn-sm btn-outline-secondary">
            Cancel
          </a>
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
                    <label className="small font-weight-bold">
                      Option {L} {L === "A" || L === "B" ? "*" : ""}
                    </label>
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

            <div className="col-12 mb-2">
              <label className="d-flex align-items-center" style={{ gap: "0.5rem", cursor: "pointer" }}>
                <input
                  type="checkbox"
                  checked={draft.isActive}
                  onChange={(e) => setDraft({ ...draft, isActive: e.target.checked })}
                />
                <span className="small font-weight-bold mb-0">Active (available to paper generator)</span>
              </label>
            </div>
          </div>

          {msg ? (
            <div className={`alert ${msg.ok ? "alert-success" : "alert-danger"} py-2 small`}>
              {msg.text}
            </div>
          ) : null}

          <div className="d-flex flex-wrap" style={{ gap: "0.5rem" }}>
            <button className="btn btn-success btn-sm" onClick={save} disabled={busy}>
              <i className="fas fa-save mr-1" /> {busy ? "Saving…" : "Save Question"}
            </button>
            <button
              type="button"
              className="btn btn-outline-success btn-sm"
              onClick={() => setImportOpen((v) => !v)}
            >
              <i className="fas fa-file-import mr-1" /> Bulk JSON Import
            </button>
          </div>

          {importOpen ? (
            <div className="mt-3 p-3" style={{ background: "#f6f9f7", borderRadius: 10 }}>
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
        </div>
      </div>
    </>
  );
}
