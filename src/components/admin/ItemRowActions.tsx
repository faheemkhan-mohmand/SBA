/**
 * SBA Portal — Community Project
 * ItemRowActions — per-row delete for the item-bank list (edit is a
 * plain link to ?edit=<id> handled by the server page).
 */
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function ItemRowActions({ id }: { id: number }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);

  async function remove() {
    if (!confirm("Delete this question from the item bank?")) return;
    setBusy(true);
    try {
      const res = await fetch(`/api/admin/item-bank/${id}`, { method: "DELETE" });
      if (res.ok) router.refresh();
    } finally {
      setBusy(false);
    }
  }

  return (
    <button
      type="button"
      className="btn btn-sm btn-outline-danger"
      onClick={remove}
      disabled={busy}
      title="Delete question"
    >
      <i className="fas fa-trash" />
    </button>
  );
}
