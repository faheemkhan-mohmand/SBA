"use client";

import { useState } from "react";
import AdminModal from "./AdminModal";
import { FormMessage, useAdminApi } from "./useAdminApi";
import { ALERT_STATUSES, ALERT_TYPES, alertTypeLabel } from "@/lib/constants";

export interface LoginAlertRow {
  id: number;
  title: string | null;
  message: string;
  type: string;
  status: string;
  sortOrder: number;
  updatedAt: string;
}

const input = "form-control form-control-sm";
const label = "admin-field-label";
const TYPE_BADGE: Record<string, string> = { success: "badge-active", info: "badge-info", warning: "badge-warning", danger: "badge-danger" };

function AlertFields({ alert }: { alert?: LoginAlertRow | null }) {
  return (
    <>
      <div className="row">
        <div className="col-md-6 mb-3">
          <label className={label} htmlFor="alert-title">Title (optional)</label>
          <input id="alert-title" name="title" className={input} placeholder="For example: Login is open" defaultValue={alert?.title ?? ""} maxLength={190} />
        </div>
        <div className="col-md-3 col-6 mb-3">
          <label className={label} htmlFor="alert-type">Type *</label>
          <select id="alert-type" name="type" className={input} defaultValue={alert?.type ?? "info"} required>
            {ALERT_TYPES.map((t) => <option key={t.value} value={t.value}>{t.label}</option>)}
          </select>
        </div>
        <div className="col-md-3 col-6 mb-3">
          <label className={label} htmlFor="alert-status">Status *</label>
          <select id="alert-status" name="status" className={input} defaultValue={alert?.status ?? "active"} required>
            {ALERT_STATUSES.map((s) => <option key={s} value={s}>{s === "active" ? "Active" : "Inactive"}</option>)}
          </select>
        </div>
      </div>
      <div className="row">
        <div className="col-md-4 mb-3">
          <label className={label} htmlFor="alert-order">Order</label>
          <input id="alert-order" name="sortOrder" type="number" min={0} max={9999} className={input} defaultValue={alert?.sortOrder ?? 0} />
          <small className="form-text text-muted">Lower numbers are shown first on the login page.</small>
        </div>
        <div className="col-md-8 mb-3">
          <label className={label} htmlFor="alert-message">Message *</label>
          <textarea id="alert-message" name="message" className={input} rows={3} required maxLength={3000} defaultValue={alert?.message ?? ""} placeholder="Enter the notice that schools should see on the login page." />
          <small className="form-text text-muted">Line breaks are preserved on the login page.</small>
        </div>
      </div>
    </>
  );
}

export default function LoginAlertsManager({ alerts }: { alerts: LoginAlertRow[] }) {
  const { busy, msg, setMsg, call } = useAdminApi();
  const [editing, setEditing] = useState<LoginAlertRow | null>(null);

  function payload(fd: FormData) {
    return {
      title: fd.get("title"),
      message: fd.get("message"),
      type: fd.get("type"),
      status: fd.get("status"),
      sortOrder: fd.get("sortOrder"),
    };
  }

  async function onCreate(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const ok = await call("/api/admin/login-alerts", "POST", payload(new FormData(form)));
    if (ok) form.reset();
  }
  async function onEdit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!editing) return;
    const ok = await call("/api/admin/login-alerts/" + editing.id, "PUT", payload(new FormData(e.currentTarget)));
    if (ok) setEditing(null);
  }
  async function onDelete(row: LoginAlertRow) {
    if (!window.confirm("Delete this login alert?")) return;
    await call("/api/admin/login-alerts/" + row.id, "DELETE");
  }

  return (
    <>
      <FormMessage msg={msg} />

      <div className="admin-card mb-4">
        <div className="card-header">
          <h6 className="mb-0 font-weight-bold"><i className="fas fa-plus mr-2 text-success" /> Add Login Alert</h6>
        </div>
        <div className="card-body">
          <form onSubmit={onCreate}>
            <AlertFields />
            <button type="submit" className="btn btn-primary btn-sm" disabled={busy}>{busy ? "Saving…" : "Save Alert"}</button>
          </form>
        </div>
      </div>

      <div className="admin-card">
        <div className="card-header d-flex align-items-center justify-content-between flex-wrap gap-2">
          <h6 className="mb-0 font-weight-bold"><i className="fas fa-bullhorn mr-2 text-success" /> All Login Alerts</h6>
          <span className="text-muted small">{alerts.length} total</span>
        </div>
        <div className="table-responsive">
          <table className="table table-hover admin-table admin-table--stack mb-0">
            <thead><tr><th>Title</th><th>Message</th><th>Type</th><th>Status</th><th>Order</th><th>Updated</th><th>Actions</th></tr></thead>
            <tbody>
              {alerts.length === 0 ? (
                <tr><td colSpan={7} className="text-center text-muted py-4">No login alerts yet. Add the first notice above.</td></tr>
              ) : alerts.map((a) => (
                <tr key={a.id}>
                  <td data-label="Title" className="font-weight-semibold">{a.title || "—"}</td>
                  <td data-label="Message" style={{ whiteSpace: "pre-line", maxWidth: 360 }}>{a.message}</td>
                  <td data-label="Type"><span className={"badge text-white " + (TYPE_BADGE[a.type] ?? "badge-secondary")}>{alertTypeLabel(a.type)}</span></td>
                  <td data-label="Status">
                    <span className={"badge " + (a.status === "active" ? "badge-active" : "badge-suspended")}>{a.status === "active" ? "Active" : "Inactive"}</span>
                  </td>
                  <td data-label="Order">{a.sortOrder}</td>
                  <td data-label="Updated" className="small text-muted">{a.updatedAt}</td>
                  <td data-label="Actions">
                    <div className="admin-row-actions">
                      <button type="button" className="btn btn-sm btn-primary" onClick={() => { setMsg(null); setEditing(a); }}>Edit</button>
                      <button type="button" className="btn btn-sm btn-danger" disabled={busy} onClick={() => onDelete(a)}>Delete</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {editing ? (
        <AdminModal title="Edit Login Alert" onClose={() => setEditing(null)}>
          <FormMessage msg={msg} />
          <form onSubmit={onEdit}>
            <AlertFields alert={editing} />
            <div className="d-flex gap-2 flex-wrap">
              <button type="submit" className="btn btn-primary btn-sm" disabled={busy}>{busy ? "Saving…" : "Update Alert"}</button>
              <button type="button" className="btn btn-light btn-sm border" onClick={() => setEditing(null)}>Cancel</button>
            </div>
          </form>
        </AdminModal>
      ) : null}
    </>
  );
}
