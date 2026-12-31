"use client";

import { useState } from "react";
import AdminModal from "./AdminModal";
import { FormMessage, useAdminApi } from "./useAdminApi";

export interface SubjectRow {
  id: number;
  name: string;
  code: string | null;
  description: string | null;
  paperType: string;
  itemCount: number;
}

const input = "form-control form-control-sm";
const label = "admin-field-label";

function SubjectFields({ subject }: { subject?: SubjectRow | null }) {
  return (
    <>
      <div className="form-group mb-3">
        <label className={label} htmlFor="subject-name">Name *</label>
        <input id="subject-name" name="name" className={input} defaultValue={subject?.name ?? ""} required minLength={2} maxLength={120} autoFocus />
      </div>
      <div className="row">
        <div className="col-sm-4 mb-3">
          <label className={label} htmlFor="subject-code">Code</label>
          <input id="subject-code" name="code" className={input} defaultValue={subject?.code ?? ""} maxLength={30} />
        </div>
        <div className="col-sm-8 mb-3">
          <label className={label} htmlFor="subject-paper-type">Paper Type *</label>
          <select id="subject-paper-type" name="paperType" className={input} defaultValue={subject?.paperType ?? "system"}>
            <option value="system">System</option>
            <option value="manual">Manual</option>
          </select>
        </div>
      </div>
      <div className="form-group mb-3">
        <label className={label} htmlFor="subject-description">Description</label>
        <textarea id="subject-description" name="description" className={input} rows={2} defaultValue={subject?.description ?? ""} maxLength={1000} />
      </div>
    </>
  );
}

export default function SubjectsManager({ subjects }: { subjects: SubjectRow[] }) {
  const { busy, msg, setMsg, call } = useAdminApi();
  const [addOpen, setAddOpen] = useState(false);
  const [editing, setEditing] = useState<SubjectRow | null>(null);

  async function onCreate(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const ok = await call("/api/admin/subjects", "POST", {
      name: fd.get("name"), code: fd.get("code"), paperType: fd.get("paperType"), description: fd.get("description"),
    });
    if (ok) setAddOpen(false);
  }
  async function onEdit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!editing) return;
    const fd = new FormData(e.currentTarget);
    const ok = await call("/api/admin/subjects/" + editing.id, "PUT", {
      name: fd.get("name"), code: fd.get("code"), paperType: fd.get("paperType"), description: fd.get("description"),
    });
    if (ok) setEditing(null);
  }
  async function onDelete(row: SubjectRow) {
    if (!window.confirm("Delete subject \"" + row.name + "\"?")) return;
    await call("/api/admin/subjects/" + row.id, "DELETE");
  }

  return (
    <>
      <FormMessage msg={msg} />
      <div className="admin-card">
        <div className="card-header d-flex align-items-center justify-content-between flex-wrap gap-2">
          <h6 className="mb-0 font-weight-bold"><i className="fas fa-book-open mr-2 text-success" /> All Subjects ({subjects.length})</h6>
          <button type="button" className="btn btn-sm btn-primary" onClick={() => { setMsg(null); setAddOpen(true); }}>
            <i className="fas fa-plus mr-1" /> Add Subject
          </button>
        </div>
        <div className="table-responsive">
          <table className="table table-hover admin-table admin-table--stack mb-0">
            <thead><tr><th>#</th><th>Name</th><th>Code</th><th>Description</th><th>Paper Type</th><th>Items</th><th>Actions</th></tr></thead>
            <tbody>
              {subjects.length === 0 ? (
                <tr><td colSpan={7} className="text-center text-muted py-4">No subjects yet.</td></tr>
              ) : subjects.map((s, i) => (
                <tr key={s.id}>
                  <td data-label="#">{i + 1}</td>
                  <td data-label="Name" className="font-weight-semibold">{s.name}</td>
                  <td data-label="Code">{s.code || "—"}</td>
                  <td data-label="Description" className="small">{s.description || "—"}</td>
                  <td data-label="Paper Type"><span className="badge badge-light border text-dark">{s.paperType}</span></td>
                  <td data-label="Items">{s.itemCount}</td>
                  <td data-label="Actions">
                    <div className="admin-row-actions">
                      <button type="button" className="btn btn-sm btn-primary" onClick={() => { setMsg(null); setEditing(s); }}>Edit</button>
                      <button type="button" className="btn btn-sm btn-danger" disabled={busy} onClick={() => onDelete(s)}>Delete</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {addOpen ? (
        <AdminModal title="Add Subject" onClose={() => setAddOpen(false)}>
          <FormMessage msg={msg} />
          <form onSubmit={onCreate}>
            <SubjectFields />
            <div className="d-flex gap-2 flex-wrap">
              <button type="submit" className="btn btn-primary btn-sm" disabled={busy}>{busy ? "Saving…" : "Add"}</button>
              <button type="button" className="btn btn-light btn-sm border" onClick={() => setAddOpen(false)}>Cancel</button>
            </div>
          </form>
        </AdminModal>
      ) : null}

      {editing ? (
        <AdminModal title="Edit Subject" onClose={() => setEditing(null)}>
          <FormMessage msg={msg} />
          <form onSubmit={onEdit}>
            <SubjectFields subject={editing} />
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
