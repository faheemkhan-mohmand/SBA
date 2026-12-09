/**
 * SBA Portal — Community Project
 * School login page — exact replica of the original:
 * green gradient background, white login card, EMIS code + password with
 * emoji icons, password toggle, info alerts, forgot-password link.
 */
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function LoginForm() {
  const router = useRouter();
  const [emis, setEmis] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ emis_code: emis, password }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        setError(data.message ?? "These credentials do not match our records.");
        return;
      }
      router.replace(data.redirect ?? "/school/dashboard");
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={onSubmit}>
      {/* EMIS Code */}
      <div className="form-group mb-4">
        <label htmlFor="emis_code" className="font-weight-medium text-dark">
          EMIS Code
        </label>
        <div className="position-relative">
          <span className="input-icon">🏫</span>
          <input
            type="text"
            name="emis_code"
            id="emis_code"
            className="form-control form-control-lg login-form-control"
            placeholder="Enter your EMIS code"
            value={emis}
            onChange={(e) => setEmis(e.target.value)}
            required
            autoFocus
          />
        </div>
      </div>

      {/* Password */}
      <div className="form-group mb-4">
        <label htmlFor="password" className="font-weight-medium text-dark">
          Password
        </label>
        <div className="position-relative">
          <span className="input-icon">🔒</span>
          <input
            type={showPassword ? "text" : "password"}
            name="password"
            id="password"
            className="form-control form-control-lg login-form-control"
            placeholder="Enter your password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
          {/* Password toggle button */}
          <button
            type="button"
            id="togglePassword"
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
            aria-label="Toggle password visibility"
          >
            {showPassword ? "🙈" : "👁️"}
          </button>
        </div>
      </div>

      {/* Error messages */}
      {error ? (
        <div className="alert alert-danger py-2" role="alert">
          {error}
        </div>
      ) : null}

      {/* Submit button */}
      <div className="form-group mt-4">
        <button
          type="submit"
          className="btn btn-login btn-lg btn-block text-white py-3"
          disabled={busy}
        >
          {busy ? "Signing in…" : "Login to Portal"}
        </button>
      </div>

      {/* Forgot password */}
      <div className="text-center mt-3">
        <a href="/school/forgot-password" className="forgot-link text-decoration-none">
          Forgot Password?
        </a>
      </div>
    </form>
  );
}
