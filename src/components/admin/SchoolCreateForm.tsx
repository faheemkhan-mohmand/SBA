/**
 * SBA Portal — Community Project
 * Super-admin: create a new school (tenant).
 */
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function SchoolCreateForm({ defaultYear }: { defaultYear: string }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [ok, setOk] = useState("");

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    setBusy(true);
    setError("");
    setOk("");
    try {
      const res = await fetch("/api/admin/schools", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          emisCode: fd.get("emisCode"),
          password: fd.get("password"),
          name: fd.get("name"),
          level: fd.get("level"),
          zone: fd.get("zone"),
          district: fd.get("district"),
          tehsil: fd.get("tehsil"),
          headTeacher: fd.get("headTeacher"),
          phone: fd.get("phone"),
          email: fd.get("email"),
          currentAcademicYear: fd.get("currentAcademicYear"),
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        setError(data.message ?? "Could not create the school.");
        return;
      }
      setOk(`School “${data.school.name}” (EMIS ${data.school.emisCode}) created.`);
      (e.target as HTMLFormElement).reset();
      setOpen(false);
      router.refresh();
    } catch {
      setError("Network error.");
    } finally {
      setBusy(false);
    }
  }

  const input = "form-control form-control-sm";
  const label = "small font-weight-bold";

  return (
    <div className="admin-card mb-4">
      <div className="card-header d-flex align-items-center justify-content-between">
        <h6 className="mb-0 font-weight-bold">
          <i className="fas fa-school mr-2 text-success" /> Schools ({open ? "new school form" : "list"})
        </h6>
        <button className="btn btn-sm btn-success" onClick={() => setOpen((v) => !v)}>
          <i className={`fas ${open ? "fa-xmark" : "fa-plus"} mr-1`} />
          {open ? "Close" : "Add School"}
        </button>
      </div>

      {open ? (
        <div className="card-body">
          <form onSubmit={onSubmit}>
            <div className="row">
              <div className="col-md-6 col-lg-4 mb-3">
                <label className={label}>School Name *</label>
                <input type="text" name="name" className={input} required minLength={3} />
              </div>
              <div className="col-md-3 col-lg-2 mb-3">
                <label className={label}>EMIS Code *</label>
                <input type="text" name="emisCode" className={input} required pattern="\d{1,12}" title="Numeric EMIS code" />
              </div>
              <div className="col-md-3 col-lg-2 mb-3">
                <label className={label}>Login Password *</label>
                <input type="text" name="password" className={input} required minLength={6} />
              </div>
              <div className="col-md-3 col-lg-2 mb-3">
                <label className={label}>Level *</label>
                <select name="level" className={input} required defaultValue="Middle">
                  <option>Primary</option>
                  <option>Middle</option>
                  <option>High</option>
                </select>
              </div>
              <div className="col-md-3 col-lg-2 mb-3">
                <label className={label}>Zone *</label>
                <select name="zone" className={input} required defaultValue="Summer Zone">
                  <option>Summer Zone</option>
                  <option>Winter Zone</option>
                </select>
              </div>
              <div className="col-md-4 col-lg-3 mb-3">
                <label className={label}>District *</label>
                <input type="text" name="district" className={input} required />
              </div>
              <div className="col-md-4 col-lg-3 mb-3">
                <label className={label}>Tehsil *</label>
                <input type="text" name="tehsil" className={input} required />
              </div>
              <div className="col-md-4 col-lg-3 mb-3">
                <label className={label}>Head Teacher *</label>
                <input type="text" name="headTeacher" className={input} required minLength={2} />
              </div>
              <div className="col-md-4 col-lg-3 mb-3">
                <label className={label}>Phone</label>
                <input type="text" name="phone" className={input} />
              </div>
              <div className="col-md-4 col-lg-3 mb-3">
                <label className={label}>Email</label>
                <input type="email" name="email" className={input} />
              </div>
              <div className="col-md-4 col-lg-3 mb-3">
                <label className={label}>Academic Year *</label>
                <input type="text" name="currentAcademicYear" className={input} required pattern="\d{4}-\d{2}" defaultValue={defaultYear} />
              </div>
            </div>
            {error ? <div className="alert alert-danger py-2 small">{error}</div> : null}
            <button type="submit" className="btn btn-success" disabled={busy}>
              <i className="fas fa-plus mr-1" /> {busy ? "Creating…" : "Create School"}
            </button>
          </form>
        </div>
      ) : ok ? (
        <div className="card-body py-2">
          <div className="alert alert-success py-2 small mb-0">
            <i className="fas fa-check mr-1" /> {ok}
          </div>
        </div>
      ) : null}
    </div>
  );
}
