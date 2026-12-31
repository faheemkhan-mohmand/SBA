"use client";

import { useState } from "react";
import AdminModal from "./AdminModal";
import { FormMessage, useAdminApi } from "./useAdminApi";

export interface GradeRow { id: number; name: string; order: number; studentCount: number; }

const input = "form-control form-control-sm";
const label = "admin-field-label";

export default function GradesManager({ grades }: { grades: GradeRow[] }) {
  const { busy, msg, setMsg, call } = useAdminApi();
  const [addOpen, setAddOpen] = useState(false);
  const [editing, setEditing] = useState<GradeRow | null>(null);

  async function onCreate(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const ok = await call("/api/admin/grades", "POST", { name: new FormData(e.currentTarget).get("name") });
    if (ok) { e.currentTarget.reset(); setAddOpen(false); }
  }
  async function onEdit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!editing) return;
    const ok = await call("/api/admin/grades/" + editing.id, "PUT", { name: new FormData(e.currentTarget).get("name") });
    if (ok) setEditing(null);
  }
  async function onDelete(row: GradeRow) {
    if (!window.confirm("Delete grade \"" + row.name + "\"?")) return;
    await call("/api/admin/grades/" + row.id, "DELETE");
  }

  return (
    <>
      <FormMessage msg={msg} />
      <div className="admin-card">
        <div className="card-header d-flex align-items-center justify-content-between flex-wrap gap-2">
          <h6 className="mb-0 font-weight-bold"><i className="fas fa-layer-group mr-2 text-success" /> All Grades ({grades.length})</h6>
          <button type="button" className="btn btn-sm btn-primary" onClick={() => { setMsg(null); setAddOpen(true); }}>
            <i className="fas fa-plus mr-1" /> Add Grade
          </button>
        </div>
        <div className="table-responsive">
          <table className="table table-hover admin-table admin-table--stack mb-0">
            <thead><tr><th>#</th><th>Name</th><th>Order</th><th>Students</th><th>Actions</th></tr></thead>
            <tbody>
              {grades.length === 0 ? (
                <tr><td colSpan={5} className="text-center text-muted py-4">No grades yet.</td></tr>
              ) : grades.map((g, i) => (
                <tr key={g.id}>
                  <td data-label="#">{i + 1}</td>
                  <td data-label="Name" className="font-weight-semibold">{g.name}</td>
                  <td data-label="Order">{g.order}</td>
                  <td data-label="Students">{g.studentCount}</td>
                  <td data-label="Actions">
                    <div className="admin-row-actions">
                      <button type="button" className="btn btn-sm btn-primary" onClick={() => { setMsg(null); setEditing(g); }}>Edit</button>
                      <button type="button" className="btn btn-sm btn-danger" disabled={busy} onClick={() => onDelete(g)}>Delete</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {addOpen ? (
        <AdminModal title="Add Grade" onClose={() => setAddOpen(false)}>
          <FormMessage msg={msg} />
          <form onSubmit={onCreate}>
            <div className="form-group mb-3">
              <label className={label} htmlFor="grade-name">Grade name *</label>
              <input id="grade-name" name="name" className={input} placeholder="e.g. Grade-9" required minLength={2} maxLength={60} autoFocus />
            </div>
            <div className="d-flex gap-2 flex-wrap">
              <button type="submit" className="btn btn-primary btn-sm" disabled={busy}>{busy ? "Saving…" : "Add"}</button>
              <button type="button" className="btn btn-light btn-sm border" onClick={() => setAddOpen(false)}>Cancel</button>
            </div>
          </form>
        </AdminModal>
      ) : null}

      {editing ? (
        <AdminModal title="Edit Grade" onClose={() => setEditing(null)}>
          <FormMessage msg={msg} />
          <form onSubmit={onEdit}>
            <div className="form-group mb-3">
              <label className={label} htmlFor="edit-grade-name">Grade name *</label>
              <input id="edit-grade-name" name="name" className={input} defaultValue={editing.name} required minLength={2} maxLength={60} autoFocus />
            </div>
            <div className="d-flex gap-2 flex-wrap">
              <button type="submit" className="btn btn-primary btn-sm" disabled={busy}>{busy ? "Saving…" : "Save Changes"}</button>
              <button type="button" className="btn btn-light btn-sm border" onClick={() => setEditing(null)}>Cancel</button>
            </div>
          </form>
        </AdminModal>
      ) : null}
    </>
  );
}
