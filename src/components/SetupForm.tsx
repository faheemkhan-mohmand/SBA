/**
 * SBA Portal — Community Project
 * First-run setup form: creates the super-admin + the first school.
 * Zero hardcoded data — this is the platform's only bootstrap.
 */
"use client";

import { useState } from "react";

export default function SetupForm() {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    setError("");
    setBusy(true);
    try {
      const res = await fetch("/api/setup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          admin: {
            name: fd.get("admin_name"),
            email: fd.get("admin_email"),
            password: fd.get("admin_password"),
          },
          school: {
            emisCode: fd.get("emis_code"),
            password: fd.get("school_password"),
            name: fd.get("school_name"),
            level: fd.get("level"),
            zone: fd.get("zone"),
            district: fd.get("district"),
            tehsil: fd.get("tehsil"),
            headTeacher: fd.get("head_teacher"),
            phone: fd.get("phone"),
            email: fd.get("school_email"),
            currentAcademicYear: fd.get("academic_year"),
          },
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        setError(data.message ?? "Setup failed.");
        return;
      }
      window.location.href = data.redirect ?? "/admin";
    } catch {
      setError("Network error during setup.");
    } finally {
      setBusy(false);
    }
  }

  const input = "form-control";
  const label = "font-weight-semibold text-dark";

  return (
    <form onSubmit={onSubmit}>
      {/* ── Super-admin account ── */}
      <h5 className="font-weight-bold text-primary mb-3">
        <i className="fas fa-user-shield mr-2" /> Step 1 — Platform Super-Admin
      </h5>
      <div className="row">
        <div className="col-md-6 mb-3">
          <label className={label}>Full Name *</label>
          <input type="text" name="admin_name" className={input} required minLength={2} />
        </div>
        <div className="col-md-6 mb-3">
          <label className={label}>Email *</label>
          <input type="email" name="admin_email" className={input} required />
        </div>
        <div className="col-md-6 mb-3">
          <label className={label}>Password * <small className="text-muted">(min 8 chars, letter + number)</small></label>
          <input type="password" name="admin_password" className={input} required minLength={8} />
        </div>
      </div>

      <hr className="my-4" />

      {/* ── First school ── */}
      <h5 className="font-weight-bold text-primary mb-3">
        <i className="fas fa-school mr-2" /> Step 2 — First School
      </h5>
      <div className="row">
        <div className="col-md-6 mb-3">
          <label className={label}>School Name *</label>
          <input type="text" name="school_name" className={input} required minLength={3} />
        </div>
        <div className="col-md-3 mb-3">
          <label className={label}>EMIS Code *</label>
          <input type="text" name="emis_code" className={input} required pattern="\d{1,12}" title="Numeric EMIS code" />
        </div>
        <div className="col-md-3 mb-3">
          <label className={label}>School Password *</label>
          <input type="text" name="school_password" className={input} required minLength={6} />
        </div>
        <div className="col-md-3 mb-3">
          <label className={label}>Level *</label>
          <select name="level" className={input} required defaultValue="Middle">
            <option value="Primary">Primary</option>
            <option value="Middle">Middle</option>
            <option value="High">High</option>
          </select>
        </div>
        <div className="col-md-3 mb-3">
          <label className={label}>Zone *</label>
          <select name="zone" className={input} required defaultValue="Summer Zone">
            <option value="Summer Zone">Summer Zone</option>
            <option value="Winter Zone">Winter Zone</option>
          </select>
        </div>
        <div className="col-md-3 mb-3">
          <label className={label}>District *</label>
          <input type="text" name="district" className={input} required />
        </div>
        <div className="col-md-3 mb-3">
          <label className={label}>Tehsil *</label>
          <input type="text" name="tehsil" className={input} required />
        </div>
        <div className="col-md-4 mb-3">
          <label className={label}>Head Teacher *</label>
          <input type="text" name="head_teacher" className={input} required minLength={2} />
        </div>
        <div className="col-md-4 mb-3">
          <label className={label}>Phone</label>
          <input type="text" name="phone" className={input} />
        </div>
        <div className="col-md-4 mb-3">
          <label className={label}>School Email</label>
          <input type="email" name="school_email" className={input} />
        </div>
        <div className="col-md-4 mb-3">
          <label className={label}>Academic Year *</label>
          <input type="text" name="academic_year" className={input} required defaultValue="2026-27" pattern="\d{4}-\d{2}" title="Format: 2026-27" />
        </div>
      </div>

      {error ? <div className="alert alert-danger py-2">{error}</div> : null}

      <button type="submit" className="btn btn-login text-white px-4 py-2" disabled={busy}>
        <i className="fas fa-rocket mr-2" />
        {busy ? "Setting up…" : "Complete Setup & Open Admin Console"}
      </button>
    </form>
  );
}
