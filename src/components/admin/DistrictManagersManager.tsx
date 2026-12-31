"use client";

import { useState } from "react";
import AdminModal from "./AdminModal";
import { FormMessage, useAdminApi } from "./useAdminApi";
import { MANAGER_ROLES, DISTRICT_SCOPED_ROLES, roleLabel } from "@/lib/constants";

export interface ManagerRow {
  id: number;
  name: string;
  email: string;
  phone: string | null;
  role: string;
  districtId: number | null;
  districtName: string | null;
  gender: string | null;
  createdAt: string;
}
export interface DistrictOption { id: number; name: string; }

const input = "form-control form-control-sm";
const label = "admin-field-label";

function ManagerFields({ manager, districts, requirePassword }: { manager?: ManagerRow | null; districts: DistrictOption[]; requirePassword: boolean }) {
  return (
    <>
      <div className="row">
        <div className="col-md-6 mb-3">
          <label className={label} htmlFor="manager-name">Name *</label>
          <input id="manager-name" name="name" className={input} defaultValue={manager?.name ?? ""} required minLength={2} maxLength={120} autoFocus />
        </div>
        <div className="col-md-6 mb-3">
          <label className={label} htmlFor="manager-email">Email *</label>
          <input id="manager-email" name="email" type="email" className={input} defaultValue={manager?.email ?? ""} required maxLength={190} />
        </div>
        <div className="col-md-6 mb-3">
          <label className={label} htmlFor="manager-phone">Phone</label>
          <input id="manager-phone" name="phone" className={input} defaultValue={manager?.phone ?? ""} maxLength={40} />
        </div>
        <div className="col-md-6 mb-3">
          <label className={label} htmlFor="manager-password">{requirePassword ? "Password *" : "Password"}</label>
          <input id="manager-password" name="password" type="password" className={input} required={requirePassword} minLength={6} autoComplete="new-password" placeholder={requirePassword ? "" : "Enter new password"} />
        </div>
        <div className="col-md-6 mb-3">
          <label className={label} htmlFor="manager-role">Role *</label>
          <select id="manager-role" name="role" className={input} required defaultValue={manager?.role ?? ""}>
            <option value="">Select Role</option>
            {MANAGER_ROLES.map((r) => <option key={r.value} value={r.value}>{r.label}</option>)}
          </select>
        </div>
        <div className="col-md-6 mb-3">
          <label className={label} htmlFor="manager-district">District (required for district roles)</label>
          <select id="manager-district" name="districtId" className={input} defaultValue={manager?.districtId ?? ""}>
            <option value="">Select District</option>
            {districts.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
          </select>
        </div>
        <div className="col-md-6 mb-3">
          <label className={label} htmlFor="manager-gender">Gender</label>
          <select id="manager-gender" name="gender" className={input} defaultValue={manager?.gender ?? ""}>
            <option value="">Select</option>
            <option value="Male">Male Schools</option>
            <option value="Female">Female Schools</option>
          </select>
        </div>
      </div>
      <p className="small text-muted mb-3">
        District is required for District Manager, MAEF/ESEF/Outsourced District Manager roles.
      </p>
    </>
  );
}

export default function DistrictManagersManager({ managers, districts }: { managers: ManagerRow[]; districts: DistrictOption[] }) {
  const { busy, msg, setMsg, call } = useAdminApi();
  const [addOpen, setAddOpen] = useState(false);
  const [editing, setEditing] = useState<ManagerRow | null>(null);

  function payload(fd: FormData) {
    const districtRaw = String(fd.get("districtId") || "");
    return {
      name: fd.get("name"),
      email: fd.get("email"),
      phone: fd.get("phone"),
      role: fd.get("role"),
      districtId: districtRaw ? Number(districtRaw) : null,
      gender: fd.get("gender"),
      password: fd.get("password"),
    };
  }

  async function onCreate(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const ok = await call("/api/admin/district-managers", "POST", payload(new FormData(e.currentTarget)));
    if (ok) setAddOpen(false);
  }
  async function onEdit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!editing) return;
    const ok = await call("/api/admin/district-managers/" + editing.id, "PUT", payload(new FormData(e.currentTarget)));
    if (ok) setEditing(null);
  }
  async function onDelete(row: ManagerRow) {
    if (!window.confirm("Delete role \"" + row.name + "\" (" + row.email + ")?")) return;
    await call("/api/admin/district-managers/" + row.id, "DELETE");
  }

  return (
    <>
      <FormMessage msg={msg} />
      <div className="admin-card">
        <div className="card-header d-flex align-items-center justify-content-between flex-wrap gap-2">
          <h6 className="mb-0 font-weight-bold"><i className="fas fa-user-shield mr-2 text-success" /> All Roles</h6>
          <button type="button" className="btn btn-sm btn-primary" onClick={() => { setMsg(null); setAddOpen(true); }}>
            <i className="fas fa-plus mr-1" /> Add New Role
          </button>
        </div>
        <div className="table-responsive">
          <table className="table table-hover admin-table admin-table--stack mb-0">
            <thead>
              <tr><th>#</th><th>Name</th><th>Role</th><th>District</th><th>Gender</th><th>Email</th><th>Phone</th><th>Created At</th><th>Actions</th></tr>
            </thead>
            <tbody>
              {managers.length === 0 ? (
                <tr><td colSpan={9} className="text-center text-muted py-4">No roles found.</td></tr>
              ) : managers.map((m, i) => (
                <tr key={m.id}>
                  <td data-label="#">{i + 1}</td>
                  <td data-label="Name" className="font-weight-semibold">{m.name}</td>
                  <td data-label="Role">{roleLabel(m.role)}</td>
                  <td data-label="District">{m.districtName || "N/A"}</td>
                  <td data-label="Gender">{m.gender || "N/A"}</td>
                  <td data-label="Email" className="small">{m.email}</td>
                  <td data-label="Phone" className="small">{m.phone || "—"}</td>
                  <td data-label="Created At" className="small text-muted">{m.createdAt}</td>
                  <td data-label="Actions">
                    <div className="admin-row-actions">
                      <button type="button" className="btn btn-sm btn-primary" onClick={() => { setMsg(null); setEditing(m); }}>Edit</button>
                      <button type="button" className="btn btn-sm btn-danger" disabled={busy} onClick={() => onDelete(m)}>Delete</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {addOpen ? (
        <AdminModal title="Add New Role" onClose={() => setAddOpen(false)} wide>
          <FormMessage msg={msg} />
          <form onSubmit={onCreate}>
            <ManagerFields districts={districts} requirePassword />
            <div className="d-flex gap-2 flex-wrap">
              <button type="submit" className="btn btn-primary btn-sm" disabled={busy}>{busy ? "Saving…" : "Add Manager"}</button>
              <button type="button" className="btn btn-light btn-sm border" onClick={() => setAddOpen(false)}>Cancel</button>
            </div>
          </form>
        </AdminModal>
      ) : null}

      {editing ? (
        <AdminModal title="Edit District Manager" onClose={() => setEditing(null)} wide>
          <FormMessage msg={msg} />
          <form onSubmit={onEdit}>
            <ManagerFields manager={editing} districts={districts} requirePassword={false} />
            <div className="d-flex gap-2 flex-wrap">
              <button type="submit" className="btn btn-primary btn-sm" disabled={busy}>{busy ? "Saving…" : "Update"}</button>
              <button type="button" className="btn btn-light btn-sm border" onClick={() => setEditing(null)}>Cancel</button>
            </div>
          </form>
        </AdminModal>
      ) : null}
    </>
  );
}
