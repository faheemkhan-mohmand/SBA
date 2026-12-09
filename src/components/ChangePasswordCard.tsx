/**
 * SBA Portal — Community Project
 * Change Password card (exact replica of the dashboard form).
 */
"use client";

import { useState } from "react";

function togglePassword(fieldId: string) {
  const field = document.getElementById(fieldId) as HTMLInputElement | null;
  if (!field) return;
  field.type = field.type === "password" ? "text" : "password";
}

export default function ChangePasswordCard() {
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    setBusy(true);
    setMessage(null);
    try {
      const res = await fetch("/api/auth/change-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          current_password: fd.get("current_password"),
          password: fd.get("password"),
          password_confirmation: fd.get("password_confirmation"),
        }),
      });
      const data = await res.json();
      setMessage({
        ok: res.ok && data.success,
        text: data.message ?? (res.ok ? "Password updated." : "Failed to update."),
      });
      if (res.ok) (e.target as HTMLFormElement).reset();
    } catch {
      setMessage({ ok: false, text: "Network error. Please try again." });
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="col-lg-6 mb-2 mb-md-4">
      <div className="dashboard-card h-100">
        <div className="card-header border-bottom pb-3 mb-3">
          <h5 className="fw-bold mb-0">
            <i className="fas fa-key text-primary mr-2" />
            Change Password
          </h5>
        </div>
        <div className="card-body">
          <form method="POST" onSubmit={onSubmit}>
            {/* Current Password */}
            <div className="mb-3">
              <label className="form-label small fw-bold">Current Password</label>
              <div className="input-group">
                <input
                  type="password"
                  name="current_password"
                  id="currentPasswordField"
                  className="form-control form-control-sm border-end-0"
                  placeholder="Enter current password"
                  required
                />
                <button
                  className="btn btn-sm btn-outline-secondary border border-start-0"
                  type="button"
                  onClick={() => togglePassword("currentPasswordField")}
                >
                  <i className="fas fa-eye" />
                </button>
              </div>
            </div>

            {/* New Password */}
            <div className="mb-3">
              <label className="form-label small fw-bold">New Password</label>
              <div className="input-group">
                <input
                  type="password"
                  name="password"
                  id="passwordField"
                  className="form-control form-control-sm border-end-0"
                  placeholder="Enter new password"
                  required
                />
                <button
                  className="btn btn-sm btn-outline-secondary border border-start-0"
                  type="button"
                  onClick={() => togglePassword("passwordField")}
                >
                  <i className="fas fa-eye" />
                </button>
              </div>
            </div>

            {/* Confirm Password */}
            <div className="mb-4">
              <label className="form-label small fw-bold">Confirm Password</label>
              <div className="input-group">
                <input
                  type="password"
                  name="password_confirmation"
                  id="confirmPasswordField"
                  className="form-control form-control-sm border-end-0"
                  placeholder="Confirm new password"
                  required
                />
                <button
                  className="btn btn-sm btn-outline-secondary border border-start-0"
                  type="button"
                  onClick={() => togglePassword("confirmPasswordField")}
                >
                  <i className="fas fa-eye" />
                </button>
              </div>
            </div>

            {message ? (
              <div className={`alert ${message.ok ? "alert-success" : "alert-danger"} py-2 small`}>
                {message.text}
              </div>
            ) : null}

            <div className="d-flex justify-content-center">
              <button type="submit" className="btn btn-primary w-50" disabled={busy}>
                <i className="fas fa-sync-alt mr-2" />
                {busy ? "Updating…" : "Update Password"}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
