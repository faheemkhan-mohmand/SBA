/**
 * SBA Portal — Community Project
 * Super-admin: edit a school profile, suspend/activate, reset its
 * EMIS login password, or delete it entirely.
 */
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export interface SchoolRecord {
  id: number;
  name: string;
  emisCode: string;
  level: string;
  zone: string;
  district: string;
  tehsil: string;
  headTeacher: string;
  phone: string | null;
  email: string | null;
  currentAcademicYear: string;
  isActive: boolean;
}

export default function SchoolEditForm({ school }: { school: SchoolRecord }) {
  const router = useRouter();
  const [busy, setBusy] = useState<string>("");
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [pw, setPw] = useState("");
  const [confirmDelete, setConfirmDelete] = useState("");

  async function onSave(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    setBusy("save");
    setMsg(null);
    try {
      const res = await fetch(`/api/admin/schools/${school.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: fd.get("name"),
          level: fd.get("level"),
          zone: fd.get("zone"),
          district: fd.get("district"),
          tehsil: fd.get("tehsil"),
          headTeacher: fd.get("headTeacher"),
          phone: fd.get("phone"),
          email: fd.get("email"),
          currentAcademicYear: fd.get("currentAcademicYear"),
          isActive: fd.get("isActive") === "1",
        }),
      });
      const data = await res.json();
      setMsg({ ok: res.ok, text: data.message ?? (res.ok ? "Saved." : "Save failed.") });
      if (res.ok) router.refresh();
    } catch {
      setMsg({ ok: false, text: "Network error." });
    } finally {
      setBusy("");
    }
  }

  async function onResetPassword(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!pw) return;
    setBusy("pw");
    setMsg(null);
    try {
      const res = await fetch(`/api/admin/schools/${school.id}/reset-password`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password: pw }),
      });
      const data = await res.json();
      setMsg({ ok: res.ok, text: data.message ?? (res.ok ? "Password reset." : "Failed.") });
      if (res.ok) setPw("");
    } catch {
      setMsg({ ok: false, text: "Network error." });
    } finally {
      setBusy("");
    }
  }

  async function onDelete() {
    if (confirmDelete !== school.emisCode) return;
    setBusy("delete");
    try {
      const res = await fetch(`/api/admin/schools/${school.id}`, { method: "DELETE" });
      if (res.ok) {
        router.push("/admin/schools");
        router.refresh();
      } else {
        setMsg({ ok: false, text: "Delete failed." });
        setBusy("");
      }
    } catch {
      setMsg({ ok: false, text: "Network error." });
      setBusy("");
    }
  }

  const input = "form-control form-control-sm";
  const label = "small font-weight-bold";

  return (
    <>
      <form onSubmit={onSave} className="row">
        <div className="col-md-6 mb-3">
          <label className={label}>School Name</label>
          <input type="text" name="name" className={input} defaultValue={school.name} required minLength={3} />
        </div>
        <div className="col-md-3 col-6 mb-3">
          <label className={label}>Level</label>
          <select name="level" className={input} defaultValue={school.level}>
            <option>Primary</option>
            <option>Middle</option>
            <option>High</option>
          </select>
        </div>
        <div className="col-md-3 col-6 mb-3">
          <label className={label}>Zone</label>
          <select name="zone" className={input} defaultValue={school.zone}>
            <option>Summer Zone</option>
            <option>Winter Zone</option>
          </select>
        </div>
        <div className="col-md-4 mb-3">
          <label className={label}>District</label>
          <input type="text" name="district" className={input} defaultValue={school.district} required />
        </div>
        <div className="col-md-4 mb-3">
          <label className={label}>Tehsil</label>
          <input type="text" name="tehsil" className={input} defaultValue={school.tehsil} required />
        </div>
        <div className="col-md-4 mb-3">
          <label className={label}>Head Teacher</label>
          <input type="text" name="headTeacher" className={input} defaultValue={school.headTeacher} required />
        </div>
        <div className="col-md-4 mb-3">
          <label className={label}>Phone</label>
          <input type="text" name="phone" className={input} defaultValue={school.phone ?? ""} />
        </div>
        <div className="col-md-4 mb-3">
          <label className={label}>Email</label>
          <input type="email" name="email" className={input} defaultValue={school.email ?? ""} />
        </div>
        <div className="col-md-2 mb-3">
          <label className={label}>Year</label>
          <input type="text" name="currentAcademicYear" className={input} defaultValue={school.currentAcademicYear} required pattern="\d{4}-\d{2}" />
        </div>
        <div className="col-md-2 mb-3">
          <label className={label}>Status</label>
          <select name="isActive" className={input} defaultValue={school.isActive ? "1" : "0"}>
            <option value="1">Active</option>
            <option value="0">Suspended</option>
          </select>
        </div>
      </form>

      {msg ? (
        <div className={`alert ${msg.ok ? "alert-success" : "alert-danger"} py-2 small`}>
          {msg.text}
        </div>
      ) : null}

      <div className="d-flex flex-wrap align-items-center" style={{ gap: "0.6rem" }}>
        <button
          type="button"
          className="btn btn-success btn-sm"
          onClick={() => {
            const form = document.querySelector("form.row") as HTMLFormElement | null;
            form?.requestSubmit();
          }}
          disabled={busy === "save"}
        >
          <i className="fas fa-save mr-1" /> {busy === "save" ? "Saving…" : "Save Changes"}
        </button>

        <form onSubmit={onResetPassword} className="d-flex align-items-center" style={{ gap: "0.4rem" }}>
          <input
            type="text"
            className="form-control form-control-sm"
            style={{ width: 180 }}
            placeholder="New login password"
            value={pw}
            onChange={(e) => setPw(e.target.value)}
            minLength={6}
            required
          />
          <button type="submit" className="btn btn-warning btn-sm" disabled={busy === "pw" || pw.length < 6}>
            <i className="fas fa-key mr-1" /> {busy === "pw" ? "Resetting…" : "Reset Password"}
          </button>
        </form>
      </div>

      <hr className="my-4" />
      <details className="text-danger">
        <summary className="font-weight-bold" style={{ cursor: "pointer" }}>
          <i className="fas fa-triangle-exclamation mr-1" /> Danger zone — delete school
        </summary>
        <div className="alert alert-danger small mt-2">
          Deleting <strong>{school.name}</strong> permanently removes the school and ALL of its
          students, results, papers and promotions. This cannot be undone.
          <div className="d-flex align-items-center mt-2" style={{ gap: "0.5rem" }}>
            <input
              type="text"
              className="form-control form-control-sm"
              style={{ maxWidth: 200 }}
              placeholder={`Type ${school.emisCode} to confirm`}
              value={confirmDelete}
              onChange={(e) => setConfirmDelete(e.target.value)}
            />
            <button
              type="button"
              className="btn btn-danger btn-sm"
              disabled={confirmDelete !== school.emisCode || busy === "delete"}
              onClick={onDelete}
            >
              {busy === "delete" ? "Deleting…" : "Delete School"}
            </button>
          </div>
        </div>
      </details>
    </>
  );
}
