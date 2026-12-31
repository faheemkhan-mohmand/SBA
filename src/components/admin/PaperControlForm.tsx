"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { FormMessage, useAdminApi } from "./useAdminApi";
import { MONTHS, SEMESTER_NAMES, ZONES } from "@/lib/constants";

export interface Option { id: number; name: string; }
export interface PaperControlRecord {
  id?: number;
  paperType: string;
  zone: string | null;
  academicYear: string;
  gradeIds: number[];
  subjectIds: number[];
  allowedMonths: string[];
  allowedSemesters: string[];
  isActive: boolean;
  startDatetime: string;
  endDatetime: string;
}

const input = "form-control form-control-sm";
const label = "admin-field-label";

export default function PaperControlForm({
  grades,
  subjects,
  years,
  control,
}: {
  grades: Option[];
  subjects: Option[];
  years: string[];
  control?: PaperControlRecord;
}) {
  const router = useRouter();
  const { busy, msg, setMsg, call } = useAdminApi();
  const [isActive, setIsActive] = useState<boolean>(control?.isActive ?? true);
  const [zone, setZone] = useState<string>(control?.zone ?? "");
  const [paperType, setPaperType] = useState<string>(control?.paperType ?? "formative");
  const [academicYear, setAcademicYear] = useState<string>(control?.academicYear ?? years[0] ?? "2026-27");
  const [allowedMonths, setAllowedMonths] = useState<string[]>(control?.allowedMonths ?? []);
  const [allowedSemesters, setAllowedSemesters] = useState<string[]>(control?.allowedSemesters ?? []);
  const [gradeIds, setGradeIds] = useState<number[]>(control?.gradeIds ?? grades.map((g) => g.id));
  const [subjectIds, setSubjectIds] = useState<number[]>(control?.subjectIds ?? subjects.map((s) => s.id));
  const [startDatetime, setStartDatetime] = useState<string>(control?.startDatetime ?? "");
  const [endDatetime, setEndDatetime] = useState<string>(control?.endDatetime ?? "");

  function toggle<T>(list: T[], setList: (v: T[]) => void, value: T) {
    setList(list.includes(value) ? list.filter((x) => x !== value) : [...list, value]);
  }

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setMsg(null);
    if (!zone) { setMsg({ ok: false, text: "Select a zone." }); return; }
    if (gradeIds.length === 0) { setMsg({ ok: false, text: "Select at least one grade." }); return; }
    if (subjectIds.length === 0) { setMsg({ ok: false, text: "Select at least one subject." }); return; }
    const body = {
      paperType, zone, academicYear, gradeIds, subjectIds,
      allowedMonths: paperType === "formative" ? allowedMonths : [],
      allowedSemesters: paperType === "semester" ? allowedSemesters : [],
      isActive, startDatetime, endDatetime,
    };
    const ok = control?.id
      ? await call("/api/admin/paper-controls/" + control.id, "PUT", body)
      : await call("/api/admin/paper-controls", "POST", body);
    if (ok) {
      router.push("/admin/paper-control");
      router.refresh();
    }
  }

  const chipCls = (on: boolean) => "admin-check" + (on ? " is-on" : "");

  return (
    <form onSubmit={onSubmit}>
      <FormMessage msg={msg} />

      <div className="admin-card mb-3">
        <div className="card-header">
          <h6 className="mb-0 font-weight-bold"><i className="fas fa-sliders mr-2 text-success" /> Control Details</h6>
        </div>
        <div className="card-body">
          <div className="row">
            <div className="col-md-3 col-6 mb-3">
              <label className={label}>Enabled</label>
              <div className="d-flex align-items-center" style={{ minHeight: 31 }}>
                <label className="admin-check is-on mb-0" style={{ cursor: "pointer" }}>
                  <input type="checkbox" checked={isActive} onChange={(e) => setIsActive(e.target.checked)} />
                  {isActive ? "Enabled" : "Disabled"}
                </label>
              </div>
            </div>
            <div className="col-md-3 col-6 mb-3">
              <label className={label} htmlFor="pc-zone">Zone *</label>
              <select id="pc-zone" className={input} value={zone} onChange={(e) => setZone(e.target.value)} required>
                <option value="">Select Zone</option>
                {ZONES.map((z) => <option key={z} value={z}>{z}</option>)}
              </select>
            </div>
            <div className="col-md-3 mb-3">
              <label className={label} htmlFor="pc-year">Academic Year *</label>
              <select id="pc-year" className={input} value={academicYear} onChange={(e) => setAcademicYear(e.target.value)} required>
                {Array.from(new Set([academicYear, ...years])).map((y) => <option key={y} value={y}>{y}</option>)}
              </select>
            </div>
            <div className="col-md-3 mb-3">
              <label className={label}>Paper Type *</label>
              <div className="d-flex gap-3 flex-wrap" style={{ minHeight: 31, alignItems: "center" }}>
                <label className="mb-0 small" style={{ cursor: "pointer" }}>
                  <input type="radio" name="paperType" value="formative" checked={paperType === "formative"} onChange={() => setPaperType("formative")} /> Formative
                </label>
                <label className="mb-0 small" style={{ cursor: "pointer" }}>
                  <input type="radio" name="paperType" value="semester" checked={paperType === "semester"} onChange={() => setPaperType("semester")} /> Semester
                </label>
              </div>
            </div>
          </div>

          {paperType === "formative" ? (
            <div className="mb-1">
              <label className={label}>Allowed Months</label>
              <div className="admin-check-grid">
                {MONTHS.map((m) => (
                  <label key={m} className={chipCls(allowedMonths.includes(m))}>
                    <input type="checkbox" checked={allowedMonths.includes(m)} onChange={() => toggle(allowedMonths, setAllowedMonths, m)} />
                    {m}
                  </label>
                ))}
                <button type="button" className="btn btn-sm btn-link" onClick={() => setAllowedMonths(allowedMonths.length === MONTHS.length ? [] : [...MONTHS])}>
                  {allowedMonths.length === MONTHS.length ? "Clear all" : "Select all"}
                </button>
              </div>
            </div>
          ) : (
            <div className="mb-1">
              <label className={label}>Allowed Semesters</label>
              <div className="admin-check-grid">
                {SEMESTER_NAMES.map((s) => (
                  <label key={s} className={chipCls(allowedSemesters.includes(s))}>
                    <input type="checkbox" checked={allowedSemesters.includes(s)} onChange={() => toggle(allowedSemesters, setAllowedSemesters, s)} />
                    {s}
                  </label>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="row">
        <div className="col-lg-6 mb-3">
          <div className="admin-card h-100">
            <div className="card-header d-flex align-items-center justify-content-between">
              <h6 className="mb-0 font-weight-bold"><i className="fas fa-layer-group mr-2 text-success" /> Grades ({gradeIds.length} selected)</h6>
              <button type="button" className="btn btn-sm btn-link" onClick={() => setGradeIds(gradeIds.length === grades.length ? [] : grades.map((g) => g.id))}>
                {gradeIds.length === grades.length ? "Clear all" : "Select all"}
              </button>
            </div>
            <div className="card-body">
              <div className="admin-check-grid">
                {grades.map((g) => (
                  <label key={g.id} className={chipCls(gradeIds.includes(g.id))}>
                    <input type="checkbox" checked={gradeIds.includes(g.id)} onChange={() => toggle(gradeIds, setGradeIds, g.id)} />
                    {g.name}
                  </label>
                ))}
              </div>
            </div>
          </div>
        </div>
        <div className="col-lg-6 mb-3">
          <div className="admin-card h-100">
            <div className="card-header d-flex align-items-center justify-content-between">
              <h6 className="mb-0 font-weight-bold"><i className="fas fa-book-open mr-2 text-success" /> Subjects ({subjectIds.length} selected)</h6>
              <button type="button" className="btn btn-sm btn-link" onClick={() => setSubjectIds(subjectIds.length === subjects.length ? [] : subjects.map((s) => s.id))}>
                {subjectIds.length === subjects.length ? "Clear all" : "Select all"}
              </button>
            </div>
            <div className="card-body">
              <div className="admin-check-grid">
                {subjects.map((s) => (
                  <label key={s.id} className={chipCls(subjectIds.includes(s.id))}>
                    <input type="checkbox" checked={subjectIds.includes(s.id)} onChange={() => toggle(subjectIds, setSubjectIds, s.id)} />
                    {s.name}
                  </label>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="admin-card mb-3">
        <div className="card-header">
          <h6 className="mb-0 font-weight-bold"><i className="fas fa-clock mr-2 text-success" /> Schedule Window</h6>
        </div>
        <div className="card-body">
          <div className="row">
            <div className="col-md-6 mb-3">
              <label className={label} htmlFor="pc-start">Start date &amp; time</label>
              <input id="pc-start" type="datetime-local" className={input} value={startDatetime} onChange={(e) => setStartDatetime(e.target.value)} />
            </div>
            <div className="col-md-6 mb-3">
              <label className={label} htmlFor="pc-end">End date &amp; time</label>
              <input id="pc-end" type="datetime-local" className={input} value={endDatetime} onChange={(e) => setEndDatetime(e.target.value)} />
            </div>
          </div>
          <p className="small text-muted mb-0">Optional. When both are set, generation is only allowed between the start and end (and the permission shows as Disabled outside the window).</p>
        </div>
      </div>

      <div className="d-flex gap-2 flex-wrap">
        <button type="submit" className="btn btn-success" disabled={busy}>
          {busy ? "Saving…" : control?.id ? "Save Changes" : "Create Control"}
        </button>
        <button type="button" className="btn btn-light border" onClick={() => router.push("/admin/paper-control")}>Cancel</button>
      </div>
    </form>
  );
}
