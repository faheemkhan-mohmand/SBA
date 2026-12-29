/**
 * SBA Portal — Community Project
 * AdminSettingsForm — super-admin self-service password change and
 * account overview (session identity).
 */
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function AdminSettingsForm({
  adminName,
  adminEmail,
}: {
  adminName: string;
  adminEmail: string;
}) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [showPw, setShowPw] = useState(false);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    setBusy(true);
    setMsg(null);
    try {
      const res = await fetch("/api/admin/change-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          current_password: fd.get("current_password"),
          password: fd.get("password"),
          password_confirmation: fd.get("password_confirmation"),
        }),
      });
      const data = await res.json();
      setMsg({ ok: res.ok && data.success, text: data.message ?? (res.ok ? "Updated." : "Failed.") });
      if (res.ok && data.success) {
        (e.target as HTMLFormElement).reset();
        router.refresh();
      }
    } catch {
      setMsg({ ok: false, text: "Network error." });
    } finally {
      setBusy(false);
    }
  }

  const input = "form-control form-control-sm";
  const label = "small font-weight-bold";

  return (
    <>
      <div className="admin-card mb-4">
        <div className="card-header">
          <h6 className="mb-0 font-weight-bold">
            <i className="fas fa-user-shield mr-2 text-success" /> Admin Account
          </h6>
        </div>
        <div className="card-body">
          <dl className="admin-dl mb-0">
            <dt>Name</dt>
            <dd>{adminName}</dd>
            <dt>Email</dt>
            <dd>{adminEmail}</dd>
            <dt>Role</dt>
            <dd>
              <span className="badge badge-active">Super Admin</span>
            </dd>
          </dl>
        </div>
      </div>

      <div className="admin-card">
        <div className="card-header">
          <h6 className="mb-0 font-weight-bold">
            <i className="fas fa-key mr-2 text-success" /> Change Password
          </h6>
        </div>
        <div className="card-body">
          <form onSubmit={onSubmit}>
            <div className="row">
              <div className="col-md-4 mb-3">
                <label className={label}>Current Password</label>
                <input
                  type={showPw ? "text" : "password"}
                  name="current_password"
                  className={input}
                  required
                  minLength={6}
                />
              </div>
              <div className="col-md-4 mb-3">
                <label className={label}>New Password</label>
                <input
                  type={showPw ? "text" : "password"}
                  name="password"
                  className={input}
                  required
                  minLength={8}
                  pattern="(?=.*[A-Za-z])(?=.*\d).{8,}"
                  title="At least 8 characters with a letter and a number"
                />
                <small className="text-muted">Min 8 chars, at least one letter and one number.</small>
              </div>
              <div className="col-md-4 mb-3">
                <label className={label}>Confirm New Password</label>
                <input
                  type={showPw ? "text" : "password"}
                  name="password_confirmation"
                  className={input}
                  required
                  minLength={8}
                />
              </div>
            </div>

            <label className="d-flex align-items-center mb-3" style={{ gap: "0.5rem", cursor: "pointer" }}>
              <input
                type="checkbox"
                checked={showPw}
                onChange={(e) => setShowPw(e.target.checked)}
              />
              <span className="small mb-0">Show passwords</span>
            </label>

            {msg ? (
              <div className={`alert ${msg.ok ? "alert-success" : "alert-danger"} py-2 small`}>
                {msg.text}
              </div>
            ) : null}

            <button type="submit" className="btn btn-success btn-sm" disabled={busy}>
              <i className="fas fa-save mr-1" /> {busy ? "Updating…" : "Update Password"}
            </button>
          </form>
        </div>
      </div>
    </>
  );
}
