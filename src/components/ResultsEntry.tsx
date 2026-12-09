/**
 * SBA Portal — Community Project
 * Add Student Result (exact replica of the original flow):
 * select paper criteria → fetch paper (AJAX) → questions reference panel
 * → per-student per-question marks grid with live totals →
 * Excel template download / import → Save Results.
 */
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

interface Q {
  id: number;
  description: string;
  marks: number;
}
interface S {
  id: number;
  student_name: string;
  father_name: string;
}
interface FetchPaperResponse {
  paper: {
    id: number;
    grade: string;
    subject: string;
    paper_type: string;
    total_marks: number;
  };
  questions: Q[];
  students: S[];
  existing: Record<string, Record<string, number>>;
}

export default function ResultsEntry({
  grades,
  subjects,
  months,
}: {
  grades: { id: number; name: string }[];
  subjects: { id: number; name: string }[];
  months: string[];
}) {
  const router = useRouter();
  const [paperType, setPaperType] = useState("semester");
  const [month, setMonth] = useState("");
  const [semester, setSemester] = useState("");
  const [gradeId, setGradeId] = useState("");
  const [subjectId, setSubjectId] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [data, setData] = useState<FetchPaperResponse | null>(null);
  const [marks, setMarks] = useState<Record<string, string>>({});
  const [remarks, setRemarks] = useState("");
  const [saveMsg, setSaveMsg] = useState("");
  const [saving, setSaving] = useState(false);
  const [importMsg, setImportMsg] = useState("");
  const [uploadOpen, setUploadOpen] = useState(false);

  async function loadPaper() {
    setError("");
    setSaveMsg("");
    if (!paperType || !gradeId || !subjectId) {
      setError("Please select Paper Type, Grade, and Subject.");
      return;
    }
    if (paperType === "formative" && !month) {
      setError("Please select Month for formative paper.");
      return;
    }
    if (paperType === "semester" && !semester) {
      setError("Please select Semester for semester paper.");
      return;
    }
    setLoading(true);
    setData(null);
    try {
      const res = await fetch("/api/results/fetch-paper", {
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
      const json = (await res.json()) as FetchPaperResponse & { error?: string; message?: string };
      if (!res.ok) {
        setError(json.error ?? json.message ?? "Failed to load paper.");
        return;
      }
      setData(json);
      // prefill existing marks
      const pre: Record<string, string> = {};
      Object.entries(json.existing ?? {}).forEach(([sid, qs]) => {
        Object.entries(qs).forEach(([qid, v]) => {
          pre[`${sid}_${qid}`] = String(v);
        });
      });
      setMarks(pre);
    } catch {
      setError("Network error while loading the paper.");
    } finally {
      setLoading(false);
    }
  }

  function totalFor(studentId: number): number {
    return (data?.questions ?? []).reduce(
      (sum, q) => sum + (Number(marks[`${studentId}_${q.id}`]) || 0),
      0
    );
  }

  async function saveResults() {
    if (!data) return;
    setSaving(true);
    setSaveMsg("");
    try {
      const payload: Record<string, unknown> = {
        paper_id: data.paper.id,
        remarks_global: remarks,
        student_ids: data.students.map((s) => s.id),
        results: {},
      };
      const results = payload.results as Record<string, Record<string, number>>;
      data.students.forEach((s) => {
        results[String(s.id)] = {};
        data.questions.forEach((q) => {
          const v = Number(marks[`${s.id}_${q.id}`]);
          if (!Number.isNaN(v)) results[String(s.id)][String(q.id)] = v;
        });
      });
      const res = await fetch("/api/results/store", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const json = await res.json();
      setSaveMsg(
        res.ok && json.success
          ? "✅ " + (json.message ?? "Results saved.")
          : "❌ " + (json.message ?? "Save failed.")
      );
    } catch {
      setSaveMsg("❌ Network error while saving.");
    } finally {
      setSaving(false);
    }
  }

  async function importExcel(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!data) return;
    const fd = new FormData(e.currentTarget);
    fd.set("paper_id", String(data.paper.id));
    const res = await fetch("/api/results/import", { method: "POST", body: fd });
    const json = await res.json();
    setImportMsg(
      res.ok && json.success
        ? "✅ Imported — reloading paper…"
        : "❌ " + (json.message ?? "Import failed.")
    );
    if (res.ok) await loadPaper();
  }

  return (
    <>
      {loading ? (
        <div
          style={{
            position: "fixed",
            inset: 0,
            background: "rgba(255,255,255,0.8)",
            zIndex: 9999,
            textAlign: "center",
          }}
        >
          <div className="spinner-border text-primary mt-5" role="status" />
          <p className="font-weight-bold">Loading paper…</p>
        </div>
      ) : null}

      <section className="section">
        <div className="page-header p-2">
          <h4 className="page-title font-weight-bold">Add Student Result</h4>
        </div>

        {/* Paper selection (exact replica) */}
        <div className="card mb-4">
          <div className="card-body">
            <div className="row">
              <div className="col-md-3 mb-3">
                <label>Paper Type</label>
                <select className="form-control" value={paperType} onChange={(e) => setPaperType(e.target.value)}>
                  <option value="">Select Type</option>
                  <option value="formative">Formative</option>
                  <option value="semester">Semester</option>
                </select>
              </div>
              <div className="col-md-3 mb-3" style={{ display: paperType === "formative" ? "" : "none" }}>
                <label>Month (Formative)</label>
                <select className="form-control" value={month} onChange={(e) => setMonth(e.target.value)}>
                  <option value="">Select Month</option>
                  {months.map((m) => (
                    <option key={m} value={m}>
                      {m}
                    </option>
                  ))}
                </select>
              </div>
              <div className="col-md-3 mb-3" style={{ display: paperType === "semester" ? "" : "none" }}>
                <label>Semester</label>
                <select className="form-control" value={semester} onChange={(e) => setSemester(e.target.value)}>
                  <option value="">Select Semester</option>
                  <option value="Spring">Spring Semester (S1)</option>
                  <option value="Fall">Fall Semester (S2)</option>
                </select>
              </div>
              <div className="col-md-3 mb-3">
                <label>Grade</label>
                <select className="form-control" value={gradeId} onChange={(e) => setGradeId(e.target.value)}>
                  <option value="">Select Grade</option>
                  {grades.map((g) => (
                    <option key={g.id} value={g.id}>
                      {g.name}
                    </option>
                  ))}
                </select>
              </div>
              <div className="col-md-3 mb-3">
                <label>Subject</label>
                <select className="form-control" value={subjectId} onChange={(e) => setSubjectId(e.target.value)}>
                  <option value="">Select Subject</option>
                  {subjects.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>
            {error ? <div className="alert alert-danger py-2">{error}</div> : null}
            <button className="btn btn-primary" onClick={loadPaper}>
              Add Result
            </button>
          </div>
        </div>

        {data ? (
          <>
            {/* Excel download / upload (exact replica) */}
            <div className="card mb-4" id="excelSection">
              <div className="card-body d-flex flex-wrap align-items-center" style={{ gap: ".6rem" }}>
                <a
                  className="btn btn-success"
                  id="downloadExcelBtn"
                  href={`/api/results/download-template?paper_id=${data.paper.id}`}
                >
                  <i className="fas fa-file-excel mr-1" /> Download
                </a>
                <button className="btn btn-primary" id="showUploadBtn" onClick={() => setUploadOpen((v) => !v)}>
                  <i className="fas fa-upload mr-1" /> Upload
                </button>
                <div className="ml-2">
                  <strong>Grade:</strong> {data.paper.grade} | <strong>Subject:</strong>{" "}
                  {data.paper.subject} — <strong>Total Marks:</strong> {data.paper.total_marks}
                </div>
              </div>
              {uploadOpen ? (
                <div className="card-body border-top" id="uploadSection">
                  <form onSubmit={importExcel} className="d-flex flex-wrap align-items-end" style={{ gap: ".6rem" }}>
                    <div>
                      <label>Select Excel File</label>
                      <input type="file" name="excel_file" className="form-control" accept=".xlsx,.xls" required />
                    </div>
                    <button className="btn btn-secondary" type="button" onClick={() => setUploadOpen(false)}>
                      Cancel
                    </button>
                    <button className="btn btn-primary" type="submit">
                      <i className="fas fa-upload mr-1" /> Import
                    </button>
                  </form>
                  {importMsg ? <div className="alert alert-info py-2 mt-3 mb-0">{importMsg}</div> : null}
                </div>
              ) : null}
            </div>

            {/* Questions reference (exact replica) */}
            <div className="card mb-4" id="questionsPanel">
              <div className="card-header border-bottom">
                <h5 className="mb-0 font-weight-bold">Paper Questions &amp; Marks for Reference</h5>
              </div>
              <div className="card-body">
                <div className="row">
                  {data.questions.map((q, i) => (
                    <div className="col-12" key={q.id}>
                      <div className="question-item border rounded p-1 bg-white mb-1">
                        <div className="d-flex justify-content-between align-items-start">
                          <div>
                            <strong className="text-primary">Q{i + 1}:</strong>{" "}
                            <span className="ml-1" title={q.description}>
                              {q.description.length > 100 ? q.description.slice(0, 100) + "…" : q.description}
                            </span>
                          </div>
                          <span className="badge badge-info ml-2" style={{ whiteSpace: "nowrap" }}>
                            {q.marks} marks
                          </span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Marks grid (exact replica) */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                saveResults();
              }}
            >
              <div className="card mb-4" id="paperArea">
                <div className="card-body table-responsive">
                  <table className="table table-hover mb-0">
                    <thead>
                      <tr id="questionHeader">
                        <th>Student</th>
                        <th>Father Name</th>
                        {data.questions.map((q, i) => (
                          <th key={q.id}>
                            <div>Q{i + 1}</div>
                            <small>({q.marks})</small>
                          </th>
                        ))}
                        <th>Obtained</th>
                        <th>Total</th>
                      </tr>
                    </thead>
                    <tbody id="studentsBody">
                      {data.students.length === 0 ? (
                        <tr>
                          <td colSpan={data.questions.length + 4} className="text-center py-4 text-muted">
                            No active students found in this grade for the current academic year.
                          </td>
                        </tr>
                      ) : (
                        data.students.map((s) => (
                          <tr key={s.id} data-student={s.id}>
                            <td>
                              <div className="student-name text-truncate" style={{ maxWidth: 140 }} title={s.student_name}>
                                {s.student_name}
                              </div>
                            </td>
                            <td>
                              <div className="student-name text-truncate" style={{ maxWidth: 140 }} title={s.father_name}>
                                {s.father_name}
                              </div>
                            </td>
                            {data.questions.map((q) => (
                              <td key={q.id}>
                                <input
                                  type="number"
                                  className="form-control q-input"
                                  style={{ width: 74 }}
                                  value={marks[`${s.id}_${q.id}`] ?? ""}
                                  max={q.marks}
                                  min={0}
                                  step={1}
                                  onChange={(e) =>
                                    setMarks((m) => ({ ...m, [`${s.id}_${q.id}`]: e.target.value }))
                                  }
                                />
                              </td>
                            ))}
                            <td className="student-total font-weight-bold">{totalFor(s.id)}</td>
                            <td className="student-possible">{data.paper.total_marks}</td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>

              <div className="card mb-4">
                <div className="card-body">
                  <div className="form-group">
                    <label>Remarks (optional default for all):</label>
                    <input
                      type="text"
                      className="form-control"
                      value={remarks}
                      onChange={(e) => setRemarks(e.target.value)}
                    />
                  </div>
                  {saveMsg ? <div className="alert alert-info py-2">{saveMsg}</div> : null}
                  <button type="submit" className="btn btn-primary" disabled={saving}>
                    <i className="fas fa-save mr-2" />
                    {saving ? "Saving…" : "Save Results"}
                  </button>
                </div>
              </div>
            </form>
          </>
        ) : null}
      </section>
    </>
  );
}
