/**
 * SBA Portal — Community Project
 * Per-row action buttons: View / History / Edit / Delete (exact replica
 * of the Manage Students actions column).
 */
"use client";

import { useRouter } from "next/navigation";

export default function StudentActions({ id }: { id: number }) {
  const router = useRouter();
  const base = `/school/students/${id}`;

  async function onDelete() {
    if (!confirm("Are you sure you want to delete this student?")) return;
    const res = await fetch(`/api/students/${id}`, { method: "DELETE" });
    if (res.ok) {
      router.refresh();
    } else {
      alert("Could not delete this student.");
    }
  }

  return (
    <td className="d-flex g-4 justify-content-center" style={{ gap: 2 }}>
      <a href={base} className="btn btn-sm btn-info" title="View">
        <i className="fa fa-eye" />
      </a>
      <a href={`${base}/history`} className="btn btn-sm btn-secondary" title="History">
        <i className="fa fa-history" />
      </a>
      <a href={`${base}/edit`} className="btn btn-sm btn-warning" title="Edit">
        <i className="fa fa-edit" />
      </a>
      <button
        type="button"
        className="btn btn-sm btn-danger"
        onClick={onDelete}
        title="Delete"
      >
        <i className="fa fa-trash" />
      </button>
    </td>
  );
}
