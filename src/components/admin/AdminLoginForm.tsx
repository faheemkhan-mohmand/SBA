/**
 * SBA Portal — Community Project
 * Super-admin login form (email + password).
 */
"use client";

import { useState } from "react";

export default function AdminLoginForm() {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    setBusy(true);
    setError("");
    try {
      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: fd.get("email"), password: fd.get("password") }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        setError(data.message ?? "Login failed.");
        return;
      }
      window.location.href = data.redirect ?? "/admin";
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={onSubmit}>
      <div className="form-group mb-4">
        <label className="font-weight-medium text-dark">Email</label>
        <input
          type="email"
          name="email"
          className="form-control login-form-control"
          placeholder="admin@example.com"
          required
          autoFocus
        />
      </div>
      <div className="form-group mb-4">
        <label className="font-weight-medium text-dark">Password</label>
        <input
          type="password"
          name="password"
          className="form-control login-form-control"
          placeholder="••••••••"
          required
          minLength={6}
        />
      </div>
      {error ? (
        <div className="alert alert-danger py-2" role="alert">
          {error}
        </div>
      ) : null}
      <button type="submit" className="btn btn-login btn-block text-white py-2" disabled={busy}>
        {busy ? "Signing in…" : "Sign in to Console"}
      </button>
    </form>
  );
}
