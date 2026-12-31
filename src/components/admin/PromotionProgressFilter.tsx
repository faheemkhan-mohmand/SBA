"use client";

import { useState } from "react";

export interface DistrictOpt { id: number; name: string; }
export interface SchoolOpt { id: number; name: string; districtId: number | null; }

/** Filter bar for Promotion Progress with a district-dependent school picker. */
export default function PromotionProgressFilter({
  years,
  districts,
  schools,
  initial,
}: {
  years: string[];
  districts: DistrictOpt[];
  schools: SchoolOpt[];
  initial: { academicYear: string; zone: string; districtId: string; schoolId: string };
}) {
  const [districtId, setDistrictId] = useState(initial.districtId);
  const [schoolId, setSchoolId] = useState(initial.schoolId);
  const visibleSchools = districtId ? schools.filter((s) => String(s.districtId) === districtId) : schools;

  return (
    <form method="get" className="admin-filters">
      <div>
        <label className="small font-weight-bold" htmlFor="pp-year">Academic Year</label>
        <select id="pp-year" name="academic_year" className="form-control form-control-sm" defaultValue={initial.academicYear}>
          {years.map((y) => <option key={y} value={y}>{y}</option>)}
        </select>
      </div>
      <div>
        <label className="small font-weight-bold" htmlFor="pp-zone">Zone</label>
        <select id="pp-zone" name="zone" className="form-control form-control-sm" defaultValue={initial.zone}>
          <option value="">All zones</option>
          <option value="Summer Zone">Summer Zone</option>
          <option value="Winter Zone">Winter Zone</option>
        </select>
      </div>
      <div>
        <label className="small font-weight-bold" htmlFor="pp-district">District</label>
        <select
          id="pp-district"
          name="district_id"
          className="form-control form-control-sm"
          value={districtId}
          onChange={(e) => { setDistrictId(e.target.value); setSchoolId(""); }}
        >
          <option value="">All permitted districts</option>
          {districts.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
        </select>
      </div>
      <div className="admin-filters__grow">
        <label className="small font-weight-bold" htmlFor="pp-school">School</label>
        <select id="pp-school" name="school_id" className="form-control form-control-sm" value={schoolId} onChange={(e) => setSchoolId(e.target.value)}>
          <option value="">{districtId ? "All schools" : "All schools (select a district to narrow)"}</option>
          {visibleSchools.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
        </select>
      </div>
      <div className="admin-filters__btns">
        <button type="submit" className="btn btn-sm btn-primary"><i className="fas fa-filter mr-1" /> Filter</button>
        <button type="submit" className="btn btn-sm btn-outline-success" formAction="/api/admin/promotion-progress/download">
          <i className="fas fa-download mr-1" /> Download
        </button>
      </div>
    </form>
  );
}
