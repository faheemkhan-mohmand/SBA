"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

/** Confirm-then-DELETE button; refreshes the server page on success. */
export default function DeleteButton({
  url,
  confirmText,
  label = "Delete",
  className = "btn btn-sm btn-danger",
  title,
}: {
  url: string;
  confirmText: string;
  label?: string;
  className?: string;
  title?: string;
}) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);

  async function onClick() {
    if (!window.confirm(confirmText)) return;
    setBusy(true);
    try {
      const res = await fetch(url, { method: "DELETE" });
      const data = (await res.json().catch(() => ({}))) as { success?: boolean; message?: string };
      if (res.ok && data.success !== false) router.refresh();
      else window.alert(data.message ?? "Delete failed.");
    } catch {
      window.alert("Network error. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <button type="button" className={className} disabled={busy} onClick={onClick} title={title ?? label}>
      {busy ? "…" : label}
    </button>
  );
}
