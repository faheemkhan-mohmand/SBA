/**
 * SBA Portal — Community Project
 * Toast notification (exact replica of the portal toast: slides in,
 * auto-dismisses, success/danger/info/warning variants).
 */
"use client";

import { useEffect, useState } from "react";

const BG: Record<string, string> = {
  success: "bg-success",
  danger: "bg-danger",
  info: "bg-info",
  warning: "bg-warning",
};

export default function Toast({
  message,
  type = "success",
}: {
  message: string;
  type?: "success" | "danger" | "info" | "warning";
}) {
  const [showing, setShowing] = useState(false);

  useEffect(() => {
    const raf = requestAnimationFrame(() => setShowing(true));
    const t = setTimeout(() => setShowing(false), 3500);
    return () => {
      cancelAnimationFrame(raf);
      clearTimeout(t);
    };
  }, [message]);

  return (
    <div className="toast-container">
      <div
        className={`toast ${showing ? "show" : ""}`}
        role="alert"
        aria-live="assertive"
        aria-atomic="true"
      >
        <div className={`toast-header ${BG[type]} text-white`}>
          <strong className="mr-auto">
            {type.charAt(0).toUpperCase() + type.slice(1)}
          </strong>
          <small>Now</small>
        </div>
        <div className="toast-body bg-white text-dark">{message}</div>
      </div>
    </div>
  );
}
