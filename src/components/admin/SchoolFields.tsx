"use client";

import { useState } from "react";
import { SCHOOL_GENDERS, SCHOOL_LEVELS, SCHOOL_TYPES, ZONES } from "@/lib/constants";

export interface DistrictOpt { id: number; name: string; }
export interface TehsilOpt { id: number; name: string; districtId: number; }
export interface SchoolDefaults {
  emisCode?: string;
  name?: string;
  schoolType?: string;
  level?: string;
  zone?: string;
  districtId?: number | null;
  tehsilId?: number | null;
  headTeacher?: string;
  headTeacherPhone?: string | null;
  email?: string | null;
  numberOfTeachers?: number;
  gender?: string | null;
  currentAcademicYear?: string;
  isActive?: boolean;
}

const input = "form-control form-control-sm";
const label = "admin-field-label";

/** Shared live-parity school fields for the Add School and Edit School forms. */
export default function SchoolFields({
  districts,
  tehsils,
  years,
  school,
  passwordRequired = false,
  showActive = false,
}: {
  districts: DistrictOpt[];
  tehsils: TehsilOpt[];
  years: string[];
  school?: SchoolDefaults;
  passwordRequired?: boolean;
  showActive?: boolean;
}) {
  const [districtId, setDistrictId] = useState<string>(school?.districtId ? String(school.districtId) : "");
  const [tehsilId, setTehsilId] = useState<string>(school?.tehsilId ? String(school.tehsilId) : "");
  const yearOptions = Array.from(new Set([school?.currentAcademicYear ?? "", ...years].filter(Boolean)));
  const tehsilOptions = tehsils.filter((t) => String(t.districtId) === districtId);

  return (
    <div className="row">
      <div className="col-md-5 mb-3">
        <label className={label} htmlFor="school-name">School Name *</label>
        <input id="school-name" name="name" className={input} defaultValue={school?.name ?? ""} required minLength={3} maxLength={190} />
      </div>
      <div className="col-md-3 col-6 mb-3">
        <label className={label} htmlFor="school-emis">EMIS Code *</label>
        <input id="school-emis" name="emisCode" className={input} defaultValue={school?.emisCode ?? ""} required pattern="\d{1,12}" inputMode="numeric" title="Numeric EMIS code" />
      </div>
      <div className="col-md-4 col-6 mb-3">
        <label className={label} htmlFor="school-type">School Type *</label>
        <select id="school-type" name="schoolType" className={input} defaultValue={school?.schoolType ?? "E&SED"} required>
          {SCHOOL_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
        </select>
      </div>

      <div className="col-md-4 col-6 mb-3">
        <label className={label} htmlFor="school-level">School Level *</label>
        <select id="school-level" name="level" className={input} defaultValue={school?.level ?? "Primary"} required>
          {SCHOOL_LEVELS.map((l) => <option key={l} value={l}>{l}</option>)}
        </select>
      </div>
      <div className="col-md-4 col-6 mb-3">
        <label className={label} htmlFor="school-zone">Zone *</label>
        <select id="school-zone" name="zone" className={input} defaultValue={school?.zone ?? "Summer Zone"} required>
          {ZONES.map((z) => <option key={z} value={z}>{z}</option>)}
        </select>
      </div>
      <div className="col-md-4 col-6 mb-3">
        <label className={label} htmlFor="school-gender">School Gender *</label>
        <select id="school-gender" name="gender" className={input} defaultValue={school?.gender ?? ""} required>
          <option value="">Select Gender</option>
          {SCHOOL_GENDERS.map((g) => <option key={g} value={g}>{g}</option>)}
        </select>
      </div>

      <div className="col-md-6 mb-3">
        <label className={label} htmlFor="school-district">District *</label>
        <select
          id="school-district"
          name="districtId"
          className={input}
          value={districtId}
          onChange={(e) => { setDistrictId(e.target.value); setTehsilId(""); }}
          required
        >
          <option value="">Select District</option>
          {districts.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
        </select>
      </div>
      <div className="col-md-6 mb-3">
        <label className={label} htmlFor="school-tehsil">Tehsil *</label>
        <select
          id="school-tehsil"
          name="tehsilId"
          className={input}
          value={tehsilId}
          onChange={(e) => setTehsilId(e.target.value)}
          required
          disabled={!districtId}
        >
          <option value="">{districtId ? "Select Tehsil" : "Select District first"}</option>
          {tehsilOptions.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
        </select>
      </div>

      <div className="col-md-4 mb-3">
        <label className={label} htmlFor="school-head">Head Teacher Name *</label>
        <input id="school-head" name="headTeacher" className={input} defaultValue={school?.headTeacher ?? ""} required minLength={2} maxLength={190} />
      </div>
      <div className="col-md-4 col-6 mb-3">
        <label className={label} htmlFor="school-head-phone">Head Teacher Phone *</label>
        <input id="school-head-phone" name="headTeacherPhone" className={input} defaultValue={school?.headTeacherPhone ?? ""} required maxLength={40} inputMode="tel" />
      </div>
      <div className="col-md-4 col-6 mb-3">
        <label className={label} htmlFor="school-email">Email</label>
        <input id="school-email" name="email" type="email" className={input} defaultValue={school?.email ?? ""} maxLength={190} />
      </div>

      <div className="col-md-4 col-6 mb-3">
        <label className={label} htmlFor="school-password">{passwordRequired ? "Password *" : "New Password (optional)"}</label>
        <input
          id="school-password"
          name="password"
          type="password"
          className={input}
          required={passwordRequired}
          minLength={6}
          autoComplete="new-password"
          placeholder={passwordRequired ? "Enter Password" : "Leave blank to keep current"}
        />
      </div>
      <div className="col-md-4 col-6 mb-3">
        <label className={label} htmlFor="school-teachers">Number of Teachers *</label>
        <input id="school-teachers" name="numberOfTeachers" type="number" min={0} step={1} className={input} defaultValue={school?.numberOfTeachers ?? 0} required />
      </div>
      <div className="col-md-4 mb-3">
        <label className={label} htmlFor="school-year">Academic Year *</label>
        <select id="school-year" name="currentAcademicYear" className={input} defaultValue={school?.currentAcademicYear ?? (yearOptions[0] ?? "2026-27")} required>
          {yearOptions.map((y) => <option key={y} value={y}>{y}</option>)}
        </select>
      </div>

      {showActive ? (
        <div className="col-12 mb-2">
          <label className="admin-check is-on mb-0" style={{ cursor: "pointer" }}>
            <input type="checkbox" name="isActive" value="1" defaultChecked={school?.isActive ?? true} />
            School is active (can sign in)
          </label>
        </div>
      ) : null}
    </div>
  );
}
