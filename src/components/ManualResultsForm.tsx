/**
 * SBA Portal — Community Project
 * Add Manual Results (exact replica): exam type / month / semester /
 * grade / subject / total marks → Load Students → obtained marks per
 * student → Save Results.
 */
"use client";

import { useState } from "react";

interface StudentRow {
  id: number;
  studentCode: string;
  studentName: string;
  fatherName: string | null;
  existing: number | null;
}

export default function ManualResultsForm({
  grades,
  subjects,
  months,
}: {
  grades: { id: number; name: string }[];
  subjects: { id: number; name: string }[];
  months: string[];
}) {
  const [paperType, setPaperType] = useState("semester");
  const [month, setMonth] = useState("");
  const [semester, setSemester] = useState("");
  const [gradeId, setGradeId] = useState("");
  const [subjectId, setSubjectId] = useState("");
  const [totalMarks, setTotalMarks] = useState("");
  const [students, setStudents] = useState<StudentRow[] | null>(null);
  const [marks, setMarks] = useState<Record<number, string>>({});
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");

  async function loadStudents() {
    setMessage("");
    if (!paperType || !gradeId || !subjectId || !totalMarks) {
      setMessage("❌ Please fill Exam Type, Grade, Subject and Paper Total Marks.");
      return;
    }
    if (paperType === "formative" && !month) {
      setMessage("❌ Please select Month for the formative assessment.");
      return;
    }
    if (paperType === "semester" && !semester) {
      setMessage("❌ Please select Semester.");
      return;
    }
    setLoading(true);
    try {
      const res = await fetch("/api/results/manual/students", {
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
      const json = await res.json();
      if (!res.ok) {
        setMessage("❌ " + (json.message ?? "Failed to load students."));
        return;
      }
      setStudents(
        (json.students as StudentRow[]).map((s) => ({ ...s, existing: null }))
      );
      const pre: Record<number, string> = {};
      (json.students as StudentRow[]).forEach((s) => {
        if (s.existing !== null && s.existing !== undefined) pre[s.id] = String(s.existing);
      });
      setMarks(pre);
    } catch {
      setMessage("❌ Network error while loading students.");
    } finally {
      setLoading(false);
    }
  }

  async function saveResults() {
    if (!students || students.length === 0) return;
    setSaving(true);
    setMessage("");
    try {
      const res = await fetch("/api/results/manual/store", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          paper_type: paperType,
          month,
          semester,
          grade_id: gradeId,
          subject_id: subjectId,
          total_marks: Number(totalMarks),
          obtained_marks: Object.fromEntries(
            Object.entries(marks).map(([k, v]) => [k, Number(v) || 0])
          ),
        }),
      });
      const json = await res.json();
      setMessage(
        res.ok && json.success
          ? "✅ " + (json.message ?? "Results saved.")
          : "❌ " + (json.message ?? "Save failed.")
      );
    } catch {
      setMessage("❌ Network error while saving.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <section className="section">
      <div className="page-header p-2">
        <h4 className="page-title font-weight-bold">Add Manual Results</h4>
      </div>

      {/* Selection (exact replica) */}
      <div className="card mb-4">
        <div className="card-body">
          <div className="row">
            <div className="col-md-2 mb-3">
              <label>Exam Type</label>
              <select className="form-control" value={paperType} onChange={(e) => setPaperType(e.target.value)}>
                <option value="">Select Type</option>
                <option value="formative">Formative</option>
                <option value="semester">Semester</option>
              </select>
            </div>
            <div className="col-md-2 mb-3" style={{ display: paperType === "formative" ? "" : "none" }}>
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
            <div className="col-md-2 mb-3" style={{ display: paperType === "semester" ? "" : "none" }}>
              <label>Semester</label>
              <select className="form-control" value={semester} onChange={(e) => setSemester(e.target.value)}>
                <option value="">Select Semester</option>
                <option value="Spring">Spring Semester (S1)</option>
                <option value="Fall">Fall Semester (S2)</option>
              </select>
            </div>
            <div className="col-md-2 mb-3">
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
            <div className="col-md-2 mb-3">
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
            <div className="col-md-2 mb-3">
              <label>Paper Total Marks</label>
              <input
                type="number"
                className="form-control"
                required
                min={1}
                value={totalMarks}
                onChange={(e) => setTotalMarks(e.target.value)}
              />
            </div>
          </div>
          {message ? <div className="alert alert-info py-2">{message}</div> : null}
          <button className="btn btn-primary" onClick={loadStudents} disabled={loading}>
            <i className="fas fa-users mr-2" />
            {loading ? "Loading…" : "Load Students"}
          </button>
        </div>
      </div>

      {/* Students marks (exact replica) */}
      {students ? (
        <div className="card mb-4">
          <div className="card-body table-responsive">
            {students.length === 0 ? (
              <div className="empty-state text-center">
                <i className="fas fa-users fa-3x text-muted mb-3" />
                <h5 className="text-muted">No students found in this grade.</h5>
              </div>
            ) : (
              <table className="table table-hover mb-0">
                <thead>
                  <tr>
                    <th>#</th>
                    <th>Student Code</th>
                    <th>Student Name</th>
                    <th>Father Name</th>
                    <th>Obtained Marks</th>
                    <th>Total</th>
                  </tr>
                </thead>
                <tbody>
                  {students.map((s, i) => (
                    <tr key={s.id}>
                      <td>{i + 1}</td>
                      <td>{s.studentCode}</td>
                      <td>{s.studentName}</td>
                      <td>{s.fatherName ?? "—"}</td>
                      <td style={{ width: 160 }}>
                        <input
                          type="number"
                          className="form-control"
                          required
                          min={0}
                          max={Number(totalMarks)}
                          value={marks[s.id] ?? ""}
                          onChange={(e) => setMarks((m) => ({ ...m, [s.id]: e.target.value }))}
                        />
                      </td>
                      <td>{totalMarks}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
          {students.length > 0 ? (
            <div className="card-body border-top">
              <button className="btn btn-primary" onClick={saveResults} disabled={saving}>
                <i className="fas fa-save mr-2" />
                {saving ? "Saving…" : "Save Results"}
              </button>
            </div>
          ) : null}
        </div>
      ) : null}
    </section>
  );
}
