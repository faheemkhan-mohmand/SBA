/**
 * SBA Portal — Community Project
 * Forgot password form (exact replica: email + Send Reset Link +
 * back-to-login link). The community edition logs the reset request on
 * the server; wire a mail provider (see README) for real delivery.
 */
"use client";

import { useState } from "react";

export default function ForgotPasswordForm() {
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [ok, setOk] = useState(false);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    setBusy(true);
    setMessage("");
    try {
      const res = await fetch("/api/auth/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: fd.get("email") }),
      });
      const data = await res.json();
      setOk(res.ok);
      setMessage(data.message ?? "Request received.");
    } catch {
      setOk(false);
      setMessage("Network error. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={onSubmit}>
      <label>Email Address</label>
      <input
        type="email"
        name="email"
        className="form-control"
        placeholder="Enter registered school email"
        required
      />
      {message ? (
        <div className={`alert ${ok ? "alert-success" : "alert-danger"} py-2 mt-3 mb-0`}>
          {message}
        </div>
      ) : null}
      <button className="btn btn-login btn-block mt-3 text-white" disabled={busy}>
        {busy ? "Sending…" : "Send Reset Link"}
      </button>
      <div className="text-center mt-3">
        <a href="/school/login">Back to Login</a>
      </div>
    </form>
  );
}
