/**
 * SBA Portal
 * "SBA – Paper Generator" (admin "Create Paper"): paper type, month /
 * semester, tehsil, zone, grade and subject → generates a paper from the
 * item bank using the latest paper format for that grade+subject+type,
 * shows a live preview + answer key and offers print-ready downloads.
 */
"use client";

import { useState } from "react";
import { MONTHS, SEMESTER_NAMES, ZONES } from "@/lib/constants";

export interface Opt { id: number; name: string; }
export interface TehsilOpt { id: number; name: string; districtName: string; }

interface GenItem {
  id: number;
  item_type: string;
  item_description: string;
  option_a: string | null;
  option_b: string | null;
  option_c: string | null;
  option_d: string | null;
  correct_answer: string | null;
  possible_answers: string | null;
  marking_hints: string | null;
  rubric: string | null;
  stimulus: string | null;
  item_image: string | null;
  option_type: string;
  total_marks: number;
  is_urdu: boolean;
}
interface GenResult {
  grade: string; subject: string; paper_type: string; month: string | null; semester: string | null;
  academic_year: string; tehsil: string; district: string; zone: string; total_marks: number;
  format_version: number | null; paper_id: number; items: GenItem[];
}

const input = "form-control form-control-sm";
const label = "admin-field-label";

export default function AdminPaperGenerator({
  grades, subjects, tehsils,
}: {
  grades: Opt[];
  subjects: Opt[];
  tehsils: TehsilOpt[];
}) {
  const [paperType, setPaperType] = useState("semester");
  const [month, setMonth] = useState("");
  const [semester, setSemester] = useState("");
  const [tehsilId, setTehsilId] = useState("");
  const [zone, setZone] = useState("");
  const [gradeId, setGradeId] = useState("");
  const [subjectId, setSubjectId] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState<GenResult | null>(null);

  async function onGenerate(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    setResult(null);
    setBusy(true);
    try {
      const res = await fetch("/api/admin/admin-paper-generator/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          paper_type: paperType,
          month: paperType === "formative" ? month : "",
          semester: paperType === "semester" ? semester : "",
          tehsil_id: tehsilId, zone, grade_id: gradeId, subject_id: subjectId,
        }),
      });
      const data = (await res.json().catch(() => ({}))) as GenResult & { error?: string };
      if (!res.ok || data.error) {
        setError(data.error ?? "Could not generate the paper.");
        return;
      }
      setResult(data);
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  function download(mode: "paper" | "key") {
    if (!result) return;
    window.open("/api/admin/admin-paper-generator/download-paper?paper_id=" + result.paper_id + "&mode=" + mode, "_blank", "noopener");
  }

  const typeLabel = paperType === "formative" ? "Formative" : "Semester";

  return (
    <>
      <div className="admin-card mb-4 admin-no-print">
        <div className="card-header"><h6 className="mb-0 font-weight-bold"><i className="fas fa-wand-magic-sparkles mr-2 text-success" /> Paper Generator</h6></div>
        <div className="card-body">
          {error ? <div className="alert alert-danger py-2 small" role="alert">{error}</div> : null}
          <form id="paperForm" onSubmit={onGenerate} className="row">
            <div className="col-md-3 col-6 mb-3">
              <label className={label} htmlFor="pg-type">Paper Type *</label>
              <select id="pg-type" className={input} value={paperType} onChange={(e) => setPaperType(e.target.value)} required>
                <option value="semester">Semester Exam</option>
                <option value="formative">Formative Assessment</option>
              </select>
            </div>
            {paperType === "formative" ? (
              <div className="col-md-3 col-6 mb-3">
                <label className={label} htmlFor="pg-month">Month *</label>
                <select id="pg-month" className={input} value={month} onChange={(e) => setMonth(e.target.value)} required>
                  <option value="">Select Month</option>
                  {MONTHS.map((m) => <option key={m} value={m}>{m}</option>)}
                </select>
              </div>
            ) : (
              <div className="col-md-3 col-6 mb-3">
                <label className={label} htmlFor="pg-semester">Semester *</label>
                <select id="pg-semester" className={input} value={semester} onChange={(e) => setSemester(e.target.value)} required>
                  <option value="">Select Semester</option>
                  <option value="Fall">Fall Semester</option>
                  <option value="Spring">Spring Semester</option>
                </select>
              </div>
            )}
            <div className="col-md-3 mb-3">
              <label className={label} htmlFor="pg-tehsil">Tehsil *</label>
              <select id="pg-tehsil" className={input} value={tehsilId} onChange={(e) => setTehsilId(e.target.value)} required>
                <option value="">Select Tehsil</option>
                {tehsils.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
              </select>
            </div>
            <div className="col-md-3 col-6 mb-3">
              <label className={label} htmlFor="pg-zone">Zone *</label>
              <select id="pg-zone" className={input} value={zone} onChange={(e) => setZone(e.target.value)} required>
                <option value="">Select Zone</option>
                {ZONES.map((z) => <option key={z} value={z}>{z}</option>)}
              </select>
            </div>
            <div className="col-md-3 col-6 mb-3">
              <label className={label} htmlFor="pg-grade">Grade *</label>
              <select id="pg-grade" className={input} value={gradeId} onChange={(e) => setGradeId(e.target.value)} required>
                <option value="">Select Grade</option>
                {grades.map((g) => <option key={g.id} value={g.id}>{g.name}</option>)}
              </select>
            </div>
            <div className="col-md-3 col-6 mb-3">
              <label className={label} htmlFor="pg-subject">Subject *</label>
              <select id="pg-subject" className={input} value={subjectId} onChange={(e) => setSubjectId(e.target.value)} required>
                <option value="">Select Subject</option>
                {subjects.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
              </select>
            </div>
            <div className="col-12 mt-3 d-flex flex-wrap gap-2">
              <button type="submit" className="btn btn-success" disabled={busy}>
                <i className={busy ? "fas fa-spinner fa-spin mr-1" : "fas fa-wand-magic-sparkles mr-1"} /> {busy ? "Generating…" : "Generate Paper"}
              </button>
              <button type="button" className="btn btn-outline-success" disabled={!result} onClick={() => download("paper")}>
                <i className="fas fa-file-pdf mr-1" /> Download Paper PDF
              </button>
              <button type="button" className="btn btn-outline-secondary" disabled={!result} onClick={() => download("key")}>
                <i className="fas fa-key mr-1" /> Download Answer Key
              </button>
            </div>
          </form>
          <p className="small text-muted mt-2 mb-0">The paper follows the latest Paper Format for the chosen grade, subject and type (or the built-in blueprint when no format exists).</p>
        </div>
      </div>

      {result ? (
        <>
          <div className="admin-card mb-4 admin-no-print">
            <div className="card-body py-2 d-flex flex-wrap gap-2 align-items-center justify-content-between">
              <span className="small text-muted">Generated paper <strong>#{result.paper_id}</strong> · {result.items.length} questions · {result.total_marks} marks</span>
              <span className="small text-muted">Paper type: {result.paper_type}{result.month ? " · " + result.month : result.semester ? " · " + result.semester : ""} · {result.zone}</span>
            </div>
          </div>

          <div className="admin-print-area admin-paper-sheet mb-4">
            <div className="text-center border-bottom pb-3 mb-3">
              <div className="h6 font-weight-bold mb-1">SBA Portal</div>
              <div className="small text-muted">{result.tehsil} · {result.district}</div>
              <h5 className="font-weight-bold mt-2 mb-2">SCHOOL BASED ASSESSMENT — {typeLabel.toUpperCase()} — {result.academic_year}</h5>
              <div className="admin-paper-meta justify-content-center">
                <span><strong>Class:</strong> {result.grade}</span>
                <span><strong>Subject:</strong> {result.subject}</span>
                <span><strong>Paper Type:</strong> {typeLabel}</span>
                <span><strong>Term:</strong> {result.month ?? result.semester ?? "—"}</span>
                <span><strong>Academic Year:</strong> {result.academic_year}</span>
                <span><strong>Total Marks:</strong> {result.total_marks}</span>
                <span><strong>Total Questions:</strong> {result.items.length}</span>
              </div>
            </div>

            {(["MCQ", "RRQ", "ERQ"] as const).map((type) => {
              const items = result.items.filter((i) => i.item_type === type);
              if (items.length === 0) return null;
              const title = type === "MCQ" ? "Section A – Multiple Choice Questions" : type === "RRQ" ? "Section B – Short Response Questions (RRQ)" : "Section C – Extended Response Questions (ERQ)";
              let qNo = result.items.findIndex((i) => i.item_type === type);
              return (
                <div key={type}>
                  <h6 className="font-weight-bold mt-4 mb-2 p-2" style={{ background: "#f1f5f2", borderLeft: "4px solid #2f7a44" }}>
                    {title} ({items.length} Questions)
                  </h6>
                  {items.map((it) => {
                    qNo += 1;
                    const marks = it.total_marks;
                    return (
                      <div className="admin-paper-q" key={it.id}>
                        <div style={{ whiteSpace: "pre-line" }}>
                          <strong>{qNo}.</strong> {it.item_description} <span className="text-muted small">[{marks} {marks === 1 ? "Mark" : "Marks"}]</span>
                        </div>
                        {it.item_type === "MCQ" ? (
                          <div className="admin-paper-opts">
                            {(["a", "b", "c", "d"] as const).map((l) => {
                              const v = (it as unknown as Record<string, string | null>)["option_" + l];
                              return v ? <span key={l}><strong>{l.toUpperCase()}.</strong> {v}</span> : null;
                            })}
                          </div>
                        ) : (
                          <div className="border-bottom mt-2" style={{ height: 34 }} />
                        )}
                      </div>
                    );
                  })}
                </div>
              );
            })}

            <div className="mt-4 pt-3 border-top">
              <h5 className="text-center font-weight-bold mb-3">Answer Key</h5>
              {result.items.map((it, idx) => (
                <div className="mb-2 small" key={it.id} style={{ whiteSpace: "pre-line" }}>
                  <strong>Q{idx + 1}.</strong>{" "}
                  {it.item_type === "MCQ"
                    ? <>Correct Answer: <strong>{it.correct_answer || "—"}</strong></>
                    : <>{it.rubric ? "Rubric: " + it.rubric + " " : ""}{it.possible_answers ? "Possible Answer: " + it.possible_answers + " " : ""}{it.marking_hints ? "Marking Hints: " + it.marking_hints : ""}</>}
                </div>
              ))}
            </div>
          </div>
        </>
      ) : null}
    </>
  );
}
