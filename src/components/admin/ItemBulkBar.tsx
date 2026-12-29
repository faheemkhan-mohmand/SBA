/**
 * SBA Portal — Community Project
 * ItemBulkBar — bulk actions for the item-bank list: select-all,
 * activate / deactivate / delete the checked questions.
 * Reads the server-rendered checkboxes from the DOM (name="item-ids").
 */
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

function checkedIds(): number[] {
  const boxes = document.querySelectorAll<HTMLInputElement>('input[name="item-ids"]:checked');
  return Array.from(boxes)
    .map((b) => Number(b.value))
    .filter((n) => Number.isInteger(n) && n > 0);
}

export default function ItemBulkBar() {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState("");

  async function run(action: "activate" | "deactivate" | "delete") {
    const ids = checkedIds();
    if (ids.length === 0) {
      setMsg("Select at least one question first.");
      return;
    }
    if (action === "delete" && !confirm(`Delete ${ids.length} selected question(s)? This cannot be undone.`)) {
      return;
    }
    setBusy(true);
    setMsg("");
    try {
      const res = await fetch("/api/admin/item-bank/bulk", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ids, action }),
      });
      const data = await res.json();
      setMsg(data.message ?? (res.ok ? "Done." : "Action failed."));
      if (res.ok) router.refresh();
    } catch {
      setMsg("Network error.");
    } finally {
      setBusy(false);
    }
  }

  function selectAll() {
    const boxes = document.querySelectorAll<HTMLInputElement>('input[name="item-ids"]');
    const anyUnchecked = Array.from(boxes).some((b) => !b.checked);
    boxes.forEach((b) => {
      b.checked = anyUnchecked;
    });
  }

  return (
    <div className="admin-bulkbar">
      <button type="button" className="btn btn-sm btn-outline-secondary" onClick={selectAll}>
        <i className="fas fa-check-double mr-1" /> Select all / none
      </button>
      <button
        type="button"
        className="btn btn-sm btn-outline-success"
        onClick={() => run("activate")}
        disabled={busy}
      >
        <i className="fas fa-toggle-on mr-1" /> Activate
      </button>
      <button
        type="button"
        className="btn btn-sm btn-outline-warning"
        onClick={() => run("deactivate")}
        disabled={busy}
      >
        <i className="fas fa-toggle-off mr-1" /> Deactivate
      </button>
      <button
        type="button"
        className="btn btn-sm btn-outline-danger"
        onClick={() => run("delete")}
        disabled={busy}
      >
        <i className="fas fa-trash mr-1" /> Delete
      </button>
      {msg ? <span className="small text-muted ml-2">{msg}</span> : null}
    </div>
  );
}
