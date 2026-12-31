"use client";

import { useState } from "react";
import AdminModal from "./AdminModal";
import { FormMessage, useAdminApi } from "./useAdminApi";

export interface TehsilRow {
  id: number;
  name: string;
  districtId: number;
  districtName: string;
  createdAt: string;
}
export interface DistrictOption { id: number; name: string; }

const input = "form-control form-control-sm";
const label = "admin-field-label";

export default function TehsilsManager({ tehsils, districts }: { tehsils: TehsilRow[]; districts: DistrictOption[] }) {
  const { busy, msg, setMsg, call } = useAdminApi();
  const [addOpen, setAddOpen] = useState(false);
  const [editing, setEditing] = useState<TehsilRow | null>(null);

  async function onCreate(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const ok = await call("/api/admin/tehsils", "POST", { name: fd.get("name"), districtId: fd.get("districtId") });
    if (ok) { e.currentTarget.reset(); setAddOpen(false); }
  }

  async function onEdit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!editing) return;
    const fd = new FormData(e.currentTarget);
    const ok = await call("/api/admin/tehsils/" + editing.id, "PUT", { name: fd.get("name"), districtId: fd.get("districtId") });
    if (ok) setEditing(null);
  }

  async function onDelete(row: TehsilRow) {
    if (!window.confirm("Delete tehsil \"" + row.name + "\"?")) return;
    await call("/api/admin/tehsils/" + row.id, "DELETE");
  }

  const districtSelect = (defaultValue?: number) => (
    <select name="districtId" className={input} required defaultValue={defaultValue ?? ""}>
      <option value="">-- Select District --</option>
      {districts.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
    </select>
  );

  return (
    <>
      <FormMessage msg={msg} />
      <div className="admin-card">
        <div className="card-header d-flex align-items-center justify-content-between flex-wrap gap-2">
          <h6 className="mb-0 font-weight-bold"><i className="fas fa-location-dot mr-2 text-success" /> All Tehsils ({tehsils.length})</h6>
          <button type="button" className="btn btn-sm btn-primary" onClick={() => { setMsg(null); setAddOpen(true); }}>
            <i className="fas fa-plus mr-1" /> Add Tehsil
          </button>
        </div>
        <div className="table-responsive">
          <table className="table table-hover admin-table admin-table--stack mb-0">
            <thead><tr><th>#</th><th>Tehsil Name</th><th>District</th><th>Created At</th><th>Actions</th></tr></thead>
            <tbody>
              {tehsils.length === 0 ? (
                <tr><td colSpan={5} className="text-center text-muted py-4">No tehsils yet. Add the first tehsil.</td></tr>
              ) : tehsils.map((t, i) => (
                <tr key={t.id}>
                  <td data-label="#">{i + 1}</td>
                  <td data-label="Tehsil Name" className="font-weight-semibold">{t.name}</td>
                  <td data-label="District">{t.districtName}</td>
                  <td data-label="Created At" className="small text-muted">{t.createdAt}</td>
                  <td data-label="Actions">
                    <div className="admin-row-actions">
                      <button type="button" className="btn btn-sm btn-primary" onClick={() => { setMsg(null); setEditing(t); }}>Edit</button>
                      <button type="button" className="btn btn-sm btn-danger" disabled={busy} onClick={() => onDelete(t)}>Delete</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {addOpen ? (
        <AdminModal title="Add Tehsil" onClose={() => setAddOpen(false)}>
          <FormMessage msg={msg} />
          <form onSubmit={onCreate}>
            <div className="form-group mb-3">
              <label className={label} htmlFor="tehsil-name">Tehsil name *</label>
              <input id="tehsil-name" name="name" className={input} required minLength={2} maxLength={120} autoFocus />
            </div>
            <div className="form-group mb-3">
              <label className={label} htmlFor="tehsil-district">District *</label>
              {districtSelect()}
            </div>
            <div className="d-flex gap-2 flex-wrap">
              <button type="submit" className="btn btn-primary btn-sm" disabled={busy}>{busy ? "Saving…" : "Add"}</button>
              <button type="button" className="btn btn-light btn-sm border" onClick={() => setAddOpen(false)}>Cancel</button>
            </div>
          </form>
        </AdminModal>
      ) : null}

      {editing ? (
        <AdminModal title="Edit Tehsil" onClose={() => setEditing(null)}>
          <FormMessage msg={msg} />
          <form onSubmit={onEdit}>
            <div className="form-group mb-3">
              <label className={label} htmlFor="edit-tehsil-name">Tehsil name *</label>
              <input id="edit-tehsil-name" name="name" className={input} defaultValue={editing.name} required minLength={2} maxLength={120} autoFocus />
            </div>
            <div className="form-group mb-3">
              <label className={label} htmlFor="edit-tehsil-district">District *</label>
              {districtSelect(editing.districtId)}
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
