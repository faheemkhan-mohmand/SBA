"use client";

import { useState } from "react";
import { MONTHS } from "@/lib/constants";

export interface Opt { id: number; name: string; }
export interface TehsilOpt { id: number; name: string; districtId: number; }
export interface SchoolOpt { id: number; name: string; districtId: number | null; tehsilId: number | null; }

/** "Export Student Results" filter form with dependent tehsil / school selects. */
export default function ResultsExportForm({
  districts,
  tehsils,
  schools,
  years,
  grades,
}: {
  districts: Opt[];
  tehsils: TehsilOpt[];
  schools: SchoolOpt[];
  years: string[];
  grades: Opt[];
}) {
  const [districtId, setDistrictId] = useState("");
  const [tehsilId, setTehsilId] = useState("");
  const [schoolId, setSchoolId] = useState("");

  const tehsilOptions = tehsils.filter((t) => !districtId || String(t.districtId) === districtId);
  const schoolOptions = schools.filter((s) =>
    (!districtId || String(s.districtId) === districtId) && (!tehsilId || String(s.tehsilId) === tehsilId)
  );

  const input = "form-control form-control-sm";

  return (
    <form method="get" action="/api/admin/admin-result-exports/download" className="row">
      <div className="col-md-4 col-lg-3 mb-3">
        <label className="admin-field-label" htmlFor="rx-district">District</label>
        <select id="rx-district" name="district_id" className={input} value={districtId} onChange={(e) => { setDistrictId(e.target.value); setTehsilId(""); setSchoolId(""); }}>
          <option value="">All Districts</option>
          {districts.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
        </select>
      </div>
      <div className="col-md-4 col-lg-3 mb-3">
        <label className="admin-field-label" htmlFor="rx-tehsil">Tehsil</label>
        <select id="rx-tehsil" name="tehsil_id" className={input} value={tehsilId} onChange={(e) => { setTehsilId(e.target.value); setSchoolId(""); }}>
          <option value="">All Tehsils</option>
          {tehsilOptions.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
        </select>
      </div>
      <div className="col-md-4 col-lg-3 mb-3">
        <label className="admin-field-label" htmlFor="rx-school">School</label>
        <select id="rx-school" name="school_id" className={input} value={schoolId} onChange={(e) => setSchoolId(e.target.value)}>
          <option value="">All Schools</option>
          {schoolOptions.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
        </select>
      </div>
      <div className="col-md-4 col-lg-3 mb-3">
        <label className="admin-field-label" htmlFor="rx-year">Academic Year</label>
        <select id="rx-year" name="year" className={input} defaultValue="">
          <option value="">All Academic Years</option>
          {years.map((y) => <option key={y} value={y}>{y}</option>)}
        </select>
      </div>
      <div className="col-md-4 col-lg-3 mb-3">
        <label className="admin-field-label" htmlFor="rx-grade">Grade</label>
        <select id="rx-grade" name="grade_id" className={input} defaultValue="">
          <option value="">All Grades</option>
          {grades.map((g) => <option key={g.id} value={g.id}>{g.name}</option>)}
        </select>
      </div>
      <div className="col-md-4 col-lg-3 mb-3">
        <label className="admin-field-label" htmlFor="rx-type">Paper Type</label>
        <select id="rx-type" name="type" className={input} defaultValue="">
          <option value="">All Types</option>
          <option value="formative">Formative</option>
          <option value="semester">Semester</option>
        </select>
      </div>
      <div className="col-md-4 col-lg-3 mb-3">
        <label className="admin-field-label" htmlFor="rx-month">Month</label>
        <select id="rx-month" name="month" className={input} defaultValue="">
          <option value="">All Months</option>
          {MONTHS.map((m) => <option key={m} value={m}>{m}</option>)}
        </select>
      </div>
      <div className="col-md-4 col-lg-3 mb-3">
        <label className="admin-field-label" htmlFor="rx-semester">Semester</label>
        <select id="rx-semester" name="semester" className={input} defaultValue="">
          <option value="">All Semesters</option>
          <option value="Fall">Fall (S1 Summer / S2 Winter)</option>
          <option value="Spring">Spring (S2 Summer / S1 Winter)</option>
        </select>
      </div>
      <div className="col-12">
        <button type="submit" className="btn btn-success btn-sm">
          <i className="fas fa-download mr-1" /> Download Results
        </button>
      </div>
    </form>
  );
}
