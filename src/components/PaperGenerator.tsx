/**
 * SBA Portal — Community Project
 * SBA Paper Generator (exact replica of the original flow):
 * paper type → month/semester → grade → subject (filtered by enabled
 * controls), AJAX generate, paper preview with sections A/B/C,
 * answer key, download (print) buttons, Urdu (Nastaliq) support.
 */
"use client";

import { useMemo, useState } from "react";

export interface Control {
  paper_type: string;
  semester?: number | null; // 1 | 2 | null (both)
  grade_ids: number[];
  subject_ids: number[];
}

interface Grade {
  id: number;
  name: string;
}
interface Subject {
  id: number;
  name: string;
  hasUrdu: boolean;
  gradeIds: number[];
}

interface Item {
  id: number;
  item_type: string; // MCQ | RRQ | ERQ
  item_description: string;
  option_a?: string;
  option_b?: string;
  option_c?: string;
  option_d?: string;
  correct_answer?: string;
  possible_answers?: string;
  total_marks: number;
  is_urdu?: boolean;
}

export interface GenerateResponse {
  grade: string;
  subject: string;
  paper_type: string;
  month?: string;
  semester?: string;
  academic_year: string;
  total_marks: number;
  tehsil_id: number;
  paper_id: number;
  // Blueprint meta (admin-designed professional paper)
  blueprint_name?: string | null;
  time_minutes?: number | null;
  instructions?: string;
  items: Item[];
}

const URDU_DIGITS = ["۰", "۱", "۲", "۳", "۴", "۵", "۶", "۷", "۸", "۹"];
const URDU_OPTIONS: Record<string, string> = { A: "الف", B: "ب", C: "ج", D: "د" };
const SECTION_TITLES: Record<string, [string, string]> = {
  MCQ: ["سوالن کا انتخاب کریں", "Section A – Multiple Choice Questions"],
  RRQ: ["مختصر جوابات", "Section B – Short Response Questions"],
  ERQ: ["تفصیلی جوابات", "Section C – Extended Response Questions"],
};

export default function PaperGenerator({
  grades,
  subjects,
  controls,
  tehsilName,
  schoolName,
  months,
}: {
  grades: Grade[];
  subjects: Subject[];
  controls: Control[];
  tehsilName: string;
  schoolName: string;
  months: string[];
}) {
  const [paperType, setPaperType] = useState("");
  const [month, setMonth] = useState("");
  const [semester, setSemester] = useState("");
  const [gradeId, setGradeId] = useState("");
  const [subjectId, setSubjectId] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [paper, setPaper] = useState<GenerateResponse | null>(null);

  // Paper types currently enabled by admin windows (exact portal behavior)
  const enabledTypes = ["formative", "semester"].filter((t) =>
    controls.some((c) => c.paper_type === t)
  ) as ("formative" | "semester")[];

  // Allowed grades for the selected paper type (client-side filter,
  // exactly like the original portal's paperControls logic)
  const allowedGrades = useMemo(() => {
    const forType = controls.filter((c) => c.paper_type === paperType);
    const ids = new Set(forType.flatMap((c) => c.grade_ids.map(String)));
    return grades.filter((g) => ids.has(String(g.id)));
  }, [paperType, controls, grades]);

  const allowedSubjects = useMemo(() => {
    const forType = controls.filter((c) => c.paper_type === paperType);
    const gradeSel = gradeId
      ? forType.filter((c) => c.grade_ids.map(String).includes(gradeId))
      : forType;
    const ids = new Set(gradeSel.flatMap((c) => c.subject_ids.map(String)));
    // Only subjects that run for the selected grade (live-portal behaviour)
    return subjects.filter(
      (s) =>
        ids.has(String(s.id)) &&
        (!gradeId || s.gradeIds.map(String).includes(gradeId))
    );
  }, [paperType, gradeId, controls, subjects]);

  const generationEnabled = enabledTypes.length > 0;

  // Which semesters are open (server-managed windows). A window with
  // semester 1 or 2 only opens that semester; null opens both.
  const semesterControls = controls.filter((c) => c.paper_type === "semester");
  const openSemesters = new Set(
    semesterControls.flatMap((c) => (c.semester === 1 || c.semester === 2 ? [c.semester] : [1, 2]))
  );

  const subject = subjects.find((s) => String(s.id) === subjectId);
  const isUrdu = Boolean(paper && subject?.hasUrdu);

  const num = (v: number | string) =>
    isUrdu
      ? String(v).replace(/\d/g, (d) => URDU_DIGITS[Number(d)])
      : String(v ?? "");
  const qNo = (v: number) => (isUrdu ? num(v) : `Q${v}`);
  const optLabel = (l: string) => (isUrdu ? URDU_OPTIONS[l] ?? l : l);

  async function onGenerate(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setBusy(true);
    setPaper(null);
    try {
      const res = await fetch("/api/paper-generator/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          paper_type: paperType,
          month,
          semester,
          grade_id: gradeId,
          subject_id: subjectId,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.message ?? data.error ?? "Failed to generate paper.");
        return;
      }
      setPaper(data as GenerateResponse);
    } catch {
      setError("Network error while generating the paper.");
    } finally {
      setBusy(false);
    }
  }

  function printPaper() {
    document.title = `SBA-Paper-${paper?.grade}-${paper?.subject}`;
    window.print();
  }
  function printKey() {
    document.title = `SBA-AnswerKey-${paper?.grade}-${paper?.subject}`;
    window.print();
  }

  const mcqs = paper?.items.filter((q) => q.item_type === "MCQ") ?? [];
  const rrqs = paper?.items.filter((q) => q.item_type === "RRQ") ?? [];
  const erqs = paper?.items.filter((q) => q.item_type === "ERQ") ?? [];
  const mcqMarks = mcqs.reduce((s, q) => s + (q.total_marks || 0), 0);
  const rrqMarks = rrqs.reduce((s, q) => s + (q.total_marks || 0), 0);
  const erqMarks = erqs.reduce((s, q) => s + (q.total_marks || 0), 0);

  /** Professional section header with question count and marks subtotal. */
  function sectionHeader(
    key: "MCQ" | "RRQ" | "ERQ",
    questions: typeof mcqs,
    marks: number
  ) {
    return (
      <h5 className={`font-weight-bold mt-3 ${isUrdu ? "urdu-section" : ""}`}>
        {isUrdu ? SECTION_TITLES[key][0] : SECTION_TITLES[key][1]}
        {!isUrdu && questions.length > 0 ? (
          <span className="text-muted" style={{ fontSize: ".8rem", fontWeight: 500 }}>
            {" "}
            ({questions.length} Question{questions.length > 1 ? "s" : ""} · {num(marks)}{" "}
            Mark{marks === 1 ? "" : "s"})
          </span>
        ) : null}
      </h5>
    );
  }

  let qNum = 0;

  return (
    <>
      {/* Loader overlay (exact replica) */}
      <div
        id="paperLoader"
        style={{
          display: busy ? "block" : "none",
          position: "fixed",
          top: 0,
          left: 0,
          width: "100%",
          height: "100%",
          background: "rgba(255,255,255,0.8)",
          zIndex: 9999,
          textAlign: "center",
        }}
      >
        <div style={{ position: "absolute", top: "50%", left: "50%", transform: "translate(-50%, -50%)" }}>
          <div className="spinner-border text-primary" role="status">
            <span className="sr-only">Loading...</span>
          </div>
          <p className="mt-2 font-weight-bold">Generating paper, please wait...</p>
        </div>
      </div>

      <section className="section">
        <div className="page-header p-2">
          <h4 className="page-title font-weight-bold">SBA – Paper Generator</h4>
          <ol className="breadcrumb">
            <li className="breadcrumb-item">
              <a href="/school/dashboard" className="text-light-color">
                Home
              </a>
            </li>
            <li className="breadcrumb-item active" aria-current="page">
              Paper Generator
            </li>
          </ol>
        </div>

        {/* Generator form (exact replica fields) */}
        <div className="card mb-4 no-print">
          <div className="card-body">
            <form id="paperForm" onSubmit={onGenerate}>
              <div className="row">
                <div className="col-md-3 mb-3">
                  <label>Paper Type</label>
                  <select
                    className="form-control"
                    required
                    value={paperType}
                    onChange={(e) => {
                      setPaperType(e.target.value);
                      setGradeId("");
                      setSubjectId("");
                    }}
                  >
                    {enabledTypes.length === 0 ? (
                      <option value="">No enabled paper types</option>
                    ) : (
                      <>
                        <option value="">Select Paper Type</option>
                        {enabledTypes.map((t) => (
                          <option key={t} value={t}>
                            {t === "formative" ? "Formative" : "Semester"}
                          </option>
                        ))}
                      </>
                    )}
                  </select>
                </div>

                <div className="col-md-3 mb-3" id="monthGroup" style={{ display: paperType === "semester" ? "none" : "" }}>
                  <label>Month</label>
                  <select className="form-control" value={month} onChange={(e) => setMonth(e.target.value)}>
                    <option value="">Select Month</option>
                    {months.map((m) => (
                      <option key={m} value={m}>
                        {m}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="col-md-3 mb-3" id="semesterGroup" style={{ display: paperType === "semester" ? "" : "none" }}>
                  <label>Semester</label>
                  <select className="form-control" value={semester} onChange={(e) => setSemester(e.target.value)}>
                    <option value="">Select Semester</option>
                    {[1, 2].map((s) =>
                      openSemesters.has(s) ? (
                        <option key={s} value={s === 1 ? "Spring" : "Fall"}>
                          {s === 1 ? "Spring Semester (S1)" : "Fall Semester (S2)"}
                        </option>
                      ) : null
                    )}
                  </select>
                </div>

                <div className="col-md-3 mb-3">
                  <label>Grade</label>
                  <select
                    className="form-control"
                    required
                    value={gradeId}
                    onChange={(e) => {
                      setGradeId(e.target.value);
                      setSubjectId("");
                    }}
                  >
                    <option value="">Select Grade</option>
                    {allowedGrades.map((g) => (
                      <option key={g.id} value={g.id}>
                        {g.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="col-md-3 mb-3">
                  <label>Subject</label>
                  <select className="form-control" required value={subjectId} onChange={(e) => setSubjectId(e.target.value)}>
                    <option value="">Select Subject</option>
                    {allowedSubjects.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {error ? <div className="alert alert-danger py-2">{error}</div> : null}

              <button
                type="submit"
                className="btn btn-primary"
                disabled={!generationEnabled || busy || !paperType || !gradeId || !subjectId}
              >
                {generationEnabled ? "Generate Paper" : "Disable Generation"}
              </button>
            </form>
          </div>
        </div>

        {/* Generated paper */}
        {paper ? (
          <div id="paperContainer">
            <div className="row">
              <div className="col-md-12 mb-3 no-print">
                <button id="downloadPaperBtn" className="btn btn-success mr-2" onClick={printPaper}>
                  <i className="fa fa-file-pdf" /> Download Paper PDF
                </button>
                <button id="downloadKeyBtn" className="btn btn-info" onClick={printKey}>
                  <i className="fa fa-key" /> Download Answer Key
                </button>
              </div>

              <div className="col-md-8">
                <div className="card shadow-sm paper-sheet">
                  <div className="card-body" id="paperContent">
                    {/* Professional exam paper header */}
                    <div className="paper-head text-center border-bottom pb-3 mb-3">
                      <h4 className="font-weight-bold mb-1">SCHOOL BASED ASSESSMENT</h4>
                      <div className="paper-head__sub font-weight-medium">
                        {paper.paper_type === "formative" ? "Formative Assessment" : "Semester Examination"}{" "}
                        — {paper.academic_year}
                      </div>
                      <div className="row text-left mt-3" style={{ fontSize: ".95rem" }}>
                        <div className="col-sm-6 mb-1">
                          <strong>School:</strong> {schoolName}
                        </div>
                        <div className="col-sm-6 mb-1">
                          <strong>Tehsil:</strong> {tehsilName}
                        </div>
                        <div className="col-sm-6 mb-1">
                          <strong>Class:</strong> {paper.grade}
                        </div>
                        <div className="col-sm-6 mb-1">
                          <strong>Subject:</strong> {paper.subject}
                        </div>
                        <div className="col-sm-6 mb-1">
                          <strong>Term:</strong>{" "}
                          {paper.paper_type === "formative" ? paper.month : paper.semester}
                        </div>
                        <div className="col-sm-6 mb-1">
                          <strong>Total Marks:</strong> {num(paper.total_marks)}
                        </div>
                        {paper.time_minutes ? (
                          <div className="col-sm-6 mb-1">
                            <strong>Time Allowed:</strong> {num(paper.time_minutes)} minutes
                          </div>
                        ) : null}
                        {paper.blueprint_name ? (
                          <div className="col-sm-6 mb-1">
                            <strong>Paper Blueprint:</strong> {paper.blueprint_name}
                          </div>
                        ) : null}
                      </div>
                    </div>

                    {/* Blueprint instructions (admin-defined) */}
                    {paper.instructions ? (
                      <div className="paper-instructions border rounded p-3 mb-3 bg-light">
                        <strong>
                          <i className="fas fa-info-circle mr-1" /> Instructions:
                        </strong>
                        <div className="paper-instructions__body">{paper.instructions}</div>
                      </div>
                    ) : null}
                    <div id="questionsArea">
                      {paper.items.length === 0 ? (
                        <p className="text-danger text-center">
                          No questions found for this selection.
                        </p>
                      ) : (
                        <>
                          {/* Section A – MCQ */}
                          {mcqs.length > 0 && (
                            <>
                              {sectionHeader("MCQ", mcqs, mcqMarks)}
                              {mcqs.map((q) => {
                                const n = ++qNum;
                                return (
                                  <div key={q.id} className="mb-4 p-3 border rounded">
                                    <strong className={isUrdu ? "urdu-text" : ""}>
                                      {qNo(n)}. {q.item_description}
                                    </strong>
                                    <ul className="list-unstyled mt-2 ps-3">
                                      {(["a", "b", "c", "d"] as const).map((k) => {
                                        const letter = k.toUpperCase();
                                        const text = (q as unknown as Record<string, string | undefined>)[`option_${k}`];
                                        if (!text) return null;
                                        return (
                                          <li key={k} className="mb-1">
                                            <span className={isUrdu ? "urdu-label" : ""}>
                                              {optLabel(letter)})
                                            </span>{" "}
                                            <span className={isUrdu ? "urdu-inline" : ""}>{text}</span>
                                          </li>
                                        );
                                      })}
                                    </ul>
                                  </div>
                                );
                              })}
                            </>
                          )}

                          {/* Section B – RRQ */}
                          {rrqs.length > 0 && (
                            <>
                              {sectionHeader("RRQ", rrqs, rrqMarks)}
                              {rrqs.map((q) => {
                                const n = ++qNum;
                                return (
                                  <div key={q.id} className="mb-4 p-3 border rounded">
                                    <strong className={isUrdu ? "urdu-text" : ""}>
                                      {qNo(n)}. {q.item_description}
                                    </strong>
                                    <div className="mt-2">
                                      <strong>Marks: {num(q.total_marks || 0)}</strong>
                                    </div>
                                  </div>
                                );
                              })}
                            </>
                          )}

                          {/* Section C – ERQ */}
                          {erqs.length > 0 && (
                            <>
                              {sectionHeader("ERQ", erqs, erqMarks)}
                              {erqs.map((q) => {
                                const n = ++qNum;
                                return (
                                  <div key={q.id} className="mb-4 p-3 border rounded">
                                    <strong className={isUrdu ? "urdu-text" : ""}>
                                      {qNo(n)}. {q.item_description}
                                    </strong>
                                    <div className="mt-2">
                                      <strong>Marks: {num(q.total_marks || 0)}</strong>
                                    </div>
                                  </div>
                                );
                              })}
                            </>
                          )}
                        </>
                      )}
                    </div>
                  </div>
                </div>
              </div>

              {/* Answer key */}
              <div className="col-md-4">
                <div className="card shadow-sm">
                  <div className="card-body">
                    <h5 className="text-center font-weight-bold">Answer Key</h5>
                    <hr />
                    <ul id="answerKey" className="list-unstyled text-center">
                      {paper.items.map((q, i) => (
                        <li key={q.id} className="mb-2">
                          {q.item_type === "MCQ" ? (
                            <>
                              <strong>{qNo(i + 1)}:</strong> {optLabel(q.correct_answer || "—")}
                            </>
                          ) : q.item_type === "RRQ" ? (
                            <>
                              <strong>{qNo(i + 1)}:</strong>{" "}
                              {q.possible_answers ? q.possible_answers.slice(0, 50) + "…" : "—"}
                            </>
                          ) : (
                            <>
                              <strong>{qNo(i + 1)}:</strong> Essay type (Rubric provided)
                            </>
                          )}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>
            </div>
          </div>
        ) : null}
      </section>
    </>
  );
}
