"use client";

import { createElement, useState } from "react";
import { useRouter } from "next/navigation";

export interface ApiMessage {
  ok: boolean;
  text: string;
}

/** Small helper for admin client screens: JSON fetch + busy flag + message + refresh. */
export function useAdminApi() {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<ApiMessage | null>(null);

  async function call(url: string, method: string, body?: unknown): Promise<boolean> {
    setBusy(true);
    setMsg(null);
    try {
      const res = await fetch(url, {
        method,
        headers: body !== undefined ? { "Content-Type": "application/json" } : undefined,
        body: body !== undefined ? JSON.stringify(body) : undefined,
      });
      const data = (await res.json().catch(() => ({}))) as { success?: boolean; message?: string };
      if (res.ok && data.success !== false) {
        setMsg({ ok: true, text: data.message ?? "Saved." });
        router.refresh();
        return true;
      }
      setMsg({ ok: false, text: data.message ?? "Request failed." });
      return false;
    } catch {
      setMsg({ ok: false, text: "Network error. Please try again." });
      return false;
    } finally {
      setBusy(false);
    }
  }

  return { busy, msg, setMsg, call, router };
}

export function FormMessage({ msg }: { msg: ApiMessage | null }) {
  if (!msg) return null;
  // createElement keeps this helper free of JSX so the hook file stays a .ts module
  return createElement("div", { className: "alert py-2 small mb-3 " + (msg.ok ? "alert-success" : "alert-danger"), role: "status" }, msg.text);
}
