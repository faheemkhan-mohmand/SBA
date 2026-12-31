"use client";

import { useState } from "react";
import AdminModal from "./AdminModal";
import { FormMessage, useAdminApi } from "./useAdminApi";

export interface ZoneRow {
  zone: string;
  currentAcademicYear: string;
  promotionYear: string | null;
  updatedBy: string | null;
  updatedAt: string;
}

function ZoneCard({
  z,
  years,
  busy,
  onSave,
}: {
  z: ZoneRow;
  years: string[];
  busy: boolean;
  onSave: (zone: string, year: string) => Promise<boolean>;
}) {
  const [year, setYear] = useState(z.currentAcademicYear);
  const options = Array.from(new Set([z.currentAcademicYear, ...years]));
  return (
    <div className="col-lg-6 mb-3">
      <div className="admin-card h-100">
        <div className="card-header d-flex align-items-center justify-content-between flex-wrap gap-2">
          <h6 className="mb-0 font-weight-bold">
            <i className={"fas mr-2 text-success " + (z.zone === "Summer Zone" ? "fa-sun" : "fa-snowflake")} />
            {z.zone}
          </h6>
          <span className="badge badge-active">{z.currentAcademicYear}</span>
        </div>
        <div className="card-body">
          <div className="form-group mb-3">
            <label className="admin-field-label" htmlFor={"zone-year-" + z.zone}>Current academic year</label>
            <div className="d-flex gap-2 flex-wrap">
              <select
                id={"zone-year-" + z.zone}
                className="form-control form-control-sm"
                style={{ maxWidth: 180 }}
                value={year}
                onChange={(e) => setYear(e.target.value)}
              >
                {options.map((y) => <option key={y} value={y}>{y}</option>)}
              </select>
              <button
                type="button"
                className="btn btn-sm btn-success"
                disabled={busy || year === z.currentAcademicYear}
                onClick={() => onSave(z.zone, year)}
              >
                {busy ? "Saving…" : "Save zone year"}
              </button>
            </div>
          </div>
          <dl className="admin-dl row mb-0">
            <div className="col-sm-6">
              <dt>Last updated by</dt>
              <dd>{z.updatedBy || "—"}</dd>
            </div>
            <div className="col-sm-6">
              <dt>Last updated at</dt>
              <dd>{z.updatedAt}</dd>
            </div>
            <div className="col-sm-6">
              <dt>Promotion year</dt>
              <dd>{z.promotionYear || "Not available"}</dd>
            </div>
          </dl>
        </div>
      </div>
    </div>
  );
}

export default function ZonesManager({ zones, years }: { zones: ZoneRow[]; years: string[] }) {
  const { busy, msg, setMsg, call } = useAdminApi();
  const [yearOpen, setYearOpen] = useState(false);

  async function saveZone(zone: string, year: string): Promise<boolean> {
    return call("/api/admin/zones", "PUT", { zone, currentAcademicYear: year });
  }

  async function addYear(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const ok = await call("/api/admin/zones/academic-years", "POST", { label: new FormData(form).get("label") });
    if (ok) { form.reset(); setYearOpen(false); }
  }

  return (
    <>
      <div className="d-flex justify-content-end mb-3">
        <button type="button" className="btn btn-sm btn-primary" onClick={() => { setMsg(null); setYearOpen(true); }}>
          <i className="fas fa-plus mr-1" /> Add Academic Year
        </button>
      </div>
      <FormMessage msg={msg} />
      <div className="row">
        {zones.map((z) => (
          <ZoneCard key={z.zone} z={z} years={years} busy={busy} onSave={saveZone} />
        ))}
      </div>

      <div className="admin-card mb-4">
        <div className="card-header">
          <h6 className="mb-0 font-weight-bold"><i className="fas fa-circle-info mr-2 text-success" /> How zone years work</h6>
        </div>
        <div className="card-body">
          <p className="small text-muted mb-0">
            A school derives its current academic year from its zone. Changing a zone year opens promotion for the
            immediately preceding year and leaves all results attached to the year and grade in which they were
            recorded. The zone stays read-only until it is advanced to the next academic year.
          </p>
        </div>
      </div>

      {yearOpen ? (
        <AdminModal title="Add Academic Year" onClose={() => setYearOpen(false)}>
          <FormMessage msg={msg} />
          <form onSubmit={addYear}>
            <div className="form-group mb-3">
              <label className="admin-field-label" htmlFor="new-year-label">Academic year label *</label>
              <input id="new-year-label" name="label" className="form-control form-control-sm" placeholder="2026-27" required pattern="\d{4}-\d{2}" autoFocus />
              <small className="form-text text-muted">Use the YYYY-YY format and consecutive years, for example 2026-27.</small>
            </div>
            <div className="d-flex gap-2 flex-wrap">
              <button type="submit" className="btn btn-primary btn-sm" disabled={busy}>{busy ? "Adding…" : "Add Year"}</button>
              <button type="button" className="btn btn-light btn-sm border" onClick={() => setYearOpen(false)}>Cancel</button>
            </div>
          </form>
        </AdminModal>
      ) : null}
    </>
  );
}
