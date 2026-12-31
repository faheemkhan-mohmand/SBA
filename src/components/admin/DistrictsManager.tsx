"use client";

import { useState } from "react";
import AdminModal from "./AdminModal";
import { FormMessage, useAdminApi } from "./useAdminApi";

export interface DistrictRow {
  id: number;
  name: string;
  createdAt: string;
  tehsilCount: number;
  schoolCount: number;
}

const input = "form-control form-control-sm";
const label = "admin-field-label";

export default function DistrictsManager({ districts }: { districts: DistrictRow[] }) {
  const { busy, msg, setMsg, call } = useAdminApi();
  const [addOpen, setAddOpen] = useState(false);
  const [editing, setEditing] = useState<DistrictRow | null>(null);

  async function onCreate(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const ok = await call("/api/admin/districts", "POST", { name: new FormData(form).get("name") });
    if (ok) { form.reset(); setAddOpen(false); }
  }

  async function onEdit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!editing) return;
    const ok = await call("/api/admin/districts/" + editing.id, "PUT", { name: new FormData(e.currentTarget).get("name") });
    if (ok) setEditing(null);
  }

  async function onDelete(row: DistrictRow) {
    if (row.tehsilCount > 0 || row.schoolCount > 0) {
      setMsg({ ok: false, text: "This district has tehsils or schools assigned. Move or delete them first." });
      return;
    }
    if (!window.confirm("Delete district \"" + row.name + "\"?")) return;
    await call("/api/admin/districts/" + row.id, "DELETE");
  }

  return (
    <>
      <FormMessage msg={msg} />
      <div className="admin-card">
        <div className="card-header d-flex align-items-center justify-content-between flex-wrap gap-2">
          <h6 className="mb-0 font-weight-bold">
            <i className="fas fa-map mr-2 text-success" /> All Districts ({districts.length})
          </h6>
          <button type="button" className="btn btn-sm btn-primary" onClick={() => { setMsg(null); setAddOpen(true); }}>
            <i className="fas fa-plus mr-1" /> Add District
          </button>
        </div>
        <div className="table-responsive">
          <table className="table table-hover admin-table admin-table--stack mb-0">
            <thead>
              <tr><th>#</th><th>Name</th><th>Tehsils</th><th>Schools</th><th>Created At</th><th>Actions</th></tr>
            </thead>
            <tbody>
              {districts.length === 0 ? (
                <tr><td colSpan={6} className="text-center text-muted py-4">No districts yet. Add the first district.</td></tr>
              ) : districts.map((d, i) => (
                <tr key={d.id}>
                  <td data-label="#">{i + 1}</td>
                  <td data-label="Name" className="font-weight-semibold">{d.name}</td>
                  <td data-label="Tehsils">{d.tehsilCount}</td>
                  <td data-label="Schools">{d.schoolCount}</td>
                  <td data-label="Created At" className="small text-muted">{d.createdAt}</td>
                  <td data-label="Actions">
                    <div className="admin-row-actions">
                      <button type="button" className="btn btn-sm btn-primary" onClick={() => { setMsg(null); setEditing(d); }}>Edit</button>
                      <button type="button" className="btn btn-sm btn-danger" disabled={busy} onClick={() => onDelete(d)}>Delete</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {addOpen ? (
        <AdminModal title="Add District" onClose={() => setAddOpen(false)}>
          <FormMessage msg={msg} />
          <form onSubmit={onCreate}>
            <div className="form-group mb-3">
              <label className={label} htmlFor="district-name">District name *</label>
              <input id="district-name" name="name" className={input} required minLength={2} maxLength={120} autoFocus />
            </div>
            <div className="d-flex gap-2 flex-wrap">
              <button type="submit" className="btn btn-primary btn-sm" disabled={busy}>{busy ? "Saving…" : "Add"}</button>
              <button type="button" className="btn btn-light btn-sm border" onClick={() => setAddOpen(false)}>Cancel</button>
            </div>
          </form>
        </AdminModal>
      ) : null}

      {editing ? (
        <AdminModal title="Edit District" onClose={() => setEditing(null)}>
          <FormMessage msg={msg} />
          <form onSubmit={onEdit}>
            <div className="form-group mb-3">
              <label className={label} htmlFor="edit-district-name">District name *</label>
              <input id="edit-district-name" name="name" className={input} defaultValue={editing.name} required minLength={2} maxLength={120} autoFocus />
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
