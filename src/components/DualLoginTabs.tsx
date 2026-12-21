/**
 * SBA Portal — Community Project
 * Dual login tabs — ONE entry page for both portal roles:
 *  - 🏫 School: EMIS code + password (existing flow)
 *  - 🛡 Admin:  platform email + password (super-admin console)
 * Both forms stay mounted (toggled with CSS) so in-progress input is
 * never lost when switching tabs.
 */
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import LoginForm from "@/components/LoginForm";

function AdminInlineLoginForm() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        setError(data.message ?? "These credentials do not match our records.");
        return;
      }
      router.replace(data.redirect ?? "/admin");
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={onSubmit} id="adminLoginForm">
      {/* Email */}
      <div className="form-group mb-4">
        <label htmlFor="admin_email" className="font-weight-medium text-dark">
          Admin Email
        </label>
        <div className="position-relative">
          <span className="input-icon">📧</span>
          <input
            type="email"
            name="email"
            id="admin_email"
            className="form-control form-control-lg login-form-control"
            placeholder="admin@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            autoFocus
          />
        </div>
      </div>

      {/* Password */}
      <div className="form-group mb-4">
        <label htmlFor="admin_password" className="font-weight-medium text-dark">
          Password
        </label>
        <div className="position-relative">
          <span className="input-icon">🔒</span>
          <input
            type={showPassword ? "text" : "password"}
            name="password"
            id="admin_password"
            className="form-control form-control-lg login-form-control"
            placeholder="Enter admin password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            minLength={6}
          />
          <button
            type="button"
            aria-label="Toggle password visibility"
            style={{
              position: "absolute",
              right: 10,
              top: "50%",
              transform: "translateY(-50%)",
              border: "none",
              background: "none",
              cursor: "pointer",
            }}
            onClick={() => setShowPassword((v) => !v)}
          >
            {showPassword ? "🙈" : "👁️"}
          </button>
        </div>
      </div>

      {error ? (
        <div className="alert alert-danger py-2" role="alert">
          {error}
        </div>
      ) : null}

      <div className="form-group mt-4">
        <button
          type="submit"
          className="btn btn-login btn-lg btn-block text-white py-3"
          disabled={busy}
        >
          {busy ? "Signing in…" : "Sign in to Admin Console"}
        </button>
      </div>

      <p className="text-center text-muted small mb-0 mt-3">
        <i className="fas fa-user-shield mr-1" /> Platform super-admin — manages schools,
        item bank, paper blueprints and controls.
      </p>
    </form>
  );
}

export default function DualLoginTabs() {
  const [tab, setTab] = useState<"school" | "admin">("school");

  return (
    <div className="dual-login">
      {/* Role tabs */}
      <ul className="nav nav-pills login-tabs mb-4" role="tablist">
        <li className="nav-item flex-fill" role="presentation">
          <button
            type="button"
            id="tab-school"
            className={`nav-link${tab === "school" ? " active" : ""}`}
            role="tab"
            aria-selected={tab === "school"}
            onClick={() => setTab("school")}
          >
            🏫 School Login
          </button>
        </li>
        <li className="nav-item flex-fill" role="presentation">
          <button
            type="button"
            id="tab-admin"
            className={`nav-link${tab === "admin" ? " active" : ""}`}
            role="tab"
            aria-selected={tab === "admin"}
            onClick={() => setTab("admin")}
          >
            🛡️ Admin Login
          </button>
        </li>
      </ul>

      {/* Both forms stay mounted — CSS toggling keeps typed input */}
      <div role="tabpanel" aria-labelledby="tab-school" style={{ display: tab === "school" ? "block" : "none" }}>
        <LoginForm />
      </div>
      <div role="tabpanel" aria-labelledby="tab-admin" style={{ display: tab === "admin" ? "block" : "none" }}>
        <AdminInlineLoginForm />
      </div>
    </div>
  );
}
