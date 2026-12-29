/**
 * SBA Portal — Community Project
 * SchoolQuickActions — row-level admin actions for the Schools list:
 * instant suspend/activate toggle and password reset (inline form).
 */
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function SchoolQuickActions({
  schoolId,
  active,
}: {
  schoolId: number;
  active: boolean;
}) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState("");
  const [pwOpen, setPwOpen] = useState(false);
  const [pw, setPw] = useState("");

  async function toggle() {
    setBusy(true);
    setMsg("");
    try {
      const res = await fetch(`/api/admin/schools/${schoolId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ toggleActive: !active }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        setMsg(data.message ?? "Action failed.");
        return;
      }
      router.refresh();
    } catch {
      setMsg("Network error.");
    } finally {
      setBusy(false);
    }
  }

  async function resetPassword(e: React.FormEvent) {
    e.preventDefault();
    if (pw.length < 6) return;
    setBusy(true);
    setMsg("");
    try {
      const res = await fetch(`/api/admin/schools/${schoolId}/reset-password`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password: pw }),
      });
      const data = await res.json();
      setMsg(data.message ?? (res.ok ? "Password reset." : "Failed."));
      if (res.ok) {
        setPw("");
        setPwOpen(false);
      }
    } catch {
      setMsg("Network error.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="admin-row-actions">
      <button
        type="button"
        className={`btn btn-sm ${active ? "btn-outline-warning" : "btn-outline-success"}`}
        onClick={toggle}
        disabled={busy}
        title={active ? "Suspend school" : "Activate school"}
      >
        <i className={`fas ${active ? "fa-pause" : "fa-play"}`} />
        <span className="d-none d-xl-inline ml-1">{active ? "Suspend" : "Activate"}</span>
      </button>

      {!pwOpen ? (
        <button
          type="button"
          className="btn btn-sm btn-outline-secondary"
          onClick={() => setPwOpen(true)}
          title="Reset login password"
        >
          <i className="fas fa-key" />
          <span className="d-none d-xl-inline ml-1">Reset PW</span>
        </button>
      ) : (
        <form className="admin-pw-inline" onSubmit={resetPassword}>
          <input
            type="text"
            className="form-control form-control-sm"
            placeholder="New password (min 6)"
            value={pw}
            onChange={(e) => setPw(e.target.value)}
            minLength={6}
            required
            aria-label="New school password"
          />
          <button type="submit" className="btn btn-sm btn-success" disabled={busy || pw.length < 6}>
            Save
          </button>
          <button type="button" className="btn btn-sm btn-outline-secondary" onClick={() => setPwOpen(false)}>
            ×
          </button>
        </form>
      )}

      {msg ? <div className="small text-danger mt-1 w-100">{msg}</div> : null}
    </div>
  );
}
