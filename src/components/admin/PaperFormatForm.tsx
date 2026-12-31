"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { FormMessage, useAdminApi } from "./useAdminApi";

export interface FormatOption { id: number; name: string; }
export interface PaperFormatRecord {
  id?: number;
  gradeId: number;
  subjectId: number;
  paperType: string;
  perMonthQs: number;
  mcqEasy: number; mcqMedium: number; mcqHard: number;
  mcqKnowledge: number; mcqApplication: number; mcqUnderstand: number;
  rrqEasy: number; rrqMedium: number; rrqHard: number;
  rrqKnowledge: number; rrqApplication: number; rrqUnderstand: number;
  erqEasy: number; erqMedium: number; erqHard: number;
  erqKnowledge: number; erqApplication: number; erqUnderstand: number;
  totalMarks?: number;
}

type CountKey =
  | "mcqEasy" | "mcqMedium" | "mcqHard" | "mcqKnowledge" | "mcqApplication" | "mcqUnderstand"
  | "rrqEasy" | "rrqMedium" | "rrqHard" | "rrqKnowledge" | "rrqApplication" | "rrqUnderstand"
  | "erqEasy" | "erqMedium" | "erqHard" | "erqKnowledge" | "erqApplication" | "erqUnderstand";

const GROUPS: { key: "mcq" | "rrq" | "erq"; label: string; title: string }[] = [
  { key: "mcq", label: "MCQs", title: "MCQ Distribution" },
  { key: "rrq", label: "RRQs", title: "RRQ Distribution" },
  { key: "erq", label: "ERQs", title: "ERQ Distribution" },
];
const DIFFS: { key: "easy" | "medium" | "hard"; label: string }[] = [
  { key: "easy", label: "Easy" },
  { key: "medium", label: "Medium" },
  { key: "hard", label: "Hard" },
];
const CATS: { key: "knowledge" | "application" | "understand"; label: string }[] = [
  { key: "knowledge", label: "Knowledge (K)" },
  { key: "application", label: "Application (A)" },
  { key: "understand", label: "Understand (U)" },
];

function emptyCounts(): Record<CountKey, number> {
  return {
    mcqEasy: 0, mcqMedium: 0, mcqHard: 0, mcqKnowledge: 0, mcqApplication: 0, mcqUnderstand: 0,
    rrqEasy: 0, rrqMedium: 0, rrqHard: 0, rrqKnowledge: 0, rrqApplication: 0, rrqUnderstand: 0,
    erqEasy: 0, erqMedium: 0, erqHard: 0, erqKnowledge: 0, erqApplication: 0, erqUnderstand: 0,
  };
}

export default function PaperFormatForm({
  grades,
  subjects,
  format,
}: {
  grades: FormatOption[];
  subjects: FormatOption[];
  format?: PaperFormatRecord;
}) {
  const router = useRouter();
  const { busy, msg, setMsg, call } = useAdminApi();
  const [gradeId, setGradeId] = useState<string>(format ? String(format.gradeId) : "");
  const [subjectId, setSubjectId] = useState<string>(format ? String(format.subjectId) : "");
  const [paperType, setPaperType] = useState<string>(format?.paperType ?? "semester");
  const [perMonthQs, setPerMonthQs] = useState<number>(format?.perMonthQs ?? 0);
  const [counts, setCounts] = useState<Record<CountKey, number>>(() => {
    const base = emptyCounts();
    if (format) for (const k of Object.keys(base) as CountKey[]) base[k] = Number(format[k] ?? 0);
    return base;
  });

  const totals = {
    mcq: counts.mcqEasy + counts.mcqMedium + counts.mcqHard,
    rrq: counts.rrqEasy + counts.rrqMedium + counts.rrqHard,
    erq: counts.erqEasy + counts.erqMedium + counts.erqHard,
  };
  const overall = totals.mcq + totals.rrq + totals.erq;

  function setCount(key: CountKey, raw: string) {
    const n = Math.max(0, Math.floor(Number(raw) || 0));
    setCounts((prev) => ({ ...prev, [key]: n }));
  }

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setMsg(null);
    const body = {
      gradeId: Number(gradeId),
      subjectId: Number(subjectId),
      paperType,
      perMonthQs,
      ...counts,
      totalMarks: format?.totalMarks ?? 0,
    };
    const ok = format?.id
      ? await call("/api/admin/paper-formats/" + format.id, "PUT", body)
      : await call("/api/admin/paper-formats", "POST", body);
    if (ok) {
      router.push("/admin/paper-formats");
      router.refresh();
    }
  }

  const input = "form-control form-control-sm";
  const label = "admin-field-label";
  const num = "form-control form-control-sm text-center";

  return (
    <form onSubmit={onSubmit}>
      <FormMessage msg={msg} />

      <div className="admin-card mb-3">
        <div className="card-header">
          <h6 className="mb-0 font-weight-bold"><i className="fas fa-sliders mr-2 text-success" /> Format Details</h6>
        </div>
        <div className="card-body">
          <div className="row">
            <div className="col-md-4 mb-3">
              <label className={label} htmlFor="pf-grade">Grade *</label>
              <select id="pf-grade" className={input} value={gradeId} onChange={(e) => setGradeId(e.target.value)} required>
                <option value="">Select Grade</option>
                {grades.map((g) => <option key={g.id} value={g.id}>{g.name}</option>)}
              </select>
            </div>
            <div className="col-md-4 mb-3">
              <label className={label} htmlFor="pf-type">Paper Type *</label>
              <select id="pf-type" className={input} value={paperType} onChange={(e) => setPaperType(e.target.value)} required>
                <option value="formative">Formative</option>
                <option value="semester">Semester</option>
              </select>
            </div>
            <div className="col-md-4 mb-3">
              <label className={label} htmlFor="pf-subject">Subject *</label>
              <select id="pf-subject" className={input} value={subjectId} onChange={(e) => setSubjectId(e.target.value)} required>
                <option value="">Select Subject</option>
                {subjects.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
              </select>
            </div>
          </div>
        </div>
      </div>

      <div className="admin-card mb-3">
        <div className="card-header d-flex align-items-center justify-content-between flex-wrap gap-2">
          <h6 className="mb-0 font-weight-bold"><i className="fas fa-chart-pie mr-2 text-success" /> Questions Distribution</h6>
          <span className="small text-muted">
            MCQ Total: <strong>{totals.mcq}</strong> · RRQ Total: <strong>{totals.rrq}</strong> · ERQ Total: <strong>{totals.erq}</strong>
          </span>
        </div>
        <div className="card-body">
          <div className="row">
            {GROUPS.map((g) => (
              <div className="col-lg-4 mb-3" key={g.key}>
                <div className="border rounded h-100 p-3">
                  <div className="d-flex align-items-center justify-content-between mb-2">
                    <strong className="small text-uppercase text-muted">{g.title}</strong>
                    <span className="badge badge-active">Total: {totals[g.key]}</span>
                  </div>
                  <div className="small font-weight-bold mb-1">Difficulty</div>
                  <div className="row no-gutters mb-2">
                    {DIFFS.map((d) => {
                      const key = (g.key + d.key[0].toUpperCase() + d.key.slice(1)) as CountKey;
                      return (
                        <div className="col-4 px-1 mb-2" key={key}>
                          <label className="small text-muted mb-1 d-block text-center" htmlFor={"pf-" + key}>{d.label}</label>
                          <input id={"pf-" + key} type="number" min={0} step={1} className={num} value={counts[key]} onChange={(e) => setCount(key, e.target.value)} />
                        </div>
                      );
                    })}
                  </div>
                  <div className="small font-weight-bold mb-1">Category</div>
                  <div className="row no-gutters">
                    {CATS.map((c) => {
                      const key = (g.key + c.key[0].toUpperCase() + c.key.slice(1)) as CountKey;
                      return (
                        <div className="col-4 px-1 mb-2" key={key}>
                          <label className="small text-muted mb-1 d-block text-center" htmlFor={"pf-" + key}>{c.label.split(" ")[0] === "Knowledge" ? "K" : c.label.split(" ")[0] === "Application" ? "A" : "U"}</label>
                          <input id={"pf-" + key} type="number" min={0} step={1} className={num} value={counts[key]} onChange={(e) => setCount(key, e.target.value)} />
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            ))}
          </div>
          <div className="row align-items-end">
            <div className="col-md-4 mb-3">
              <label className={label} htmlFor="pf-per-month">Per Month Questions</label>
              <input id="pf-per-month" type="number" min={0} step={1} className={input} value={perMonthQs} onChange={(e) => setPerMonthQs(Math.max(0, Math.floor(Number(e.target.value) || 0)))} placeholder="Enter number of questions" />
            </div>
            <div className="col-md-8 mb-3">
              <div className="d-flex align-items-center justify-content-between border rounded p-3">
                <span className="font-weight-bold">Overall Total</span>
                <span className="h4 mb-0 font-weight-bold text-success">{overall}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="d-flex gap-2 flex-wrap">
        <button type="submit" className="btn btn-success" disabled={busy}>
          {busy ? "Saving…" : format?.id ? "Save Changes" : "Create Format"}
        </button>
        <button type="button" className="btn btn-light border" onClick={() => router.push("/admin/paper-formats")}>Cancel</button>
      </div>
    </form>
  );
}
