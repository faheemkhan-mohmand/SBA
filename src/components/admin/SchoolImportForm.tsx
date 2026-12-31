"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

/** Live "Import Schools (Excel)" card: uploads .xlsx/.csv to the import API. */
export default function SchoolImportForm() {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<{ ok: boolean; text: string; errors?: { row: number; message: string }[] } | null>(null);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const fd = new FormData(form);
    setBusy(true);
    setResult(null);
    try {
      const res = await fetch("/api/admin/schools/import", { method: "POST", body: fd });
      const data = (await res.json().catch(() => ({}))) as { success?: boolean; message?: string; errors?: { row: number; message: string }[] };
      setResult({ ok: Boolean(res.ok && data.success), text: data.message ?? (res.ok ? "Import finished." : "Import failed."), errors: data.errors });
      if (res.ok && data.success) { form.reset(); router.refresh(); }
    } catch {
      setResult({ ok: false, text: "Network error. Please try again." });
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="admin-card mb-4">
      <div className="card-header">
        <h6 className="mb-0 font-weight-bold"><i className="fas fa-file-import mr-2 text-success" /> Import Schools (Excel)</h6>
      </div>
      <div className="card-body">
        <form onSubmit={onSubmit} className="d-flex flex-wrap align-items-end gap-2">
          <div className="flex-grow-1" style={{ minWidth: 200 }}>
            <label className="admin-field-label" htmlFor="school-import-file">Excel (.xlsx) or CSV file *</label>
            <input id="school-import-file" type="file" name="file" className="form-control form-control-sm" accept=".xlsx,.csv,text/csv,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" required />
          </div>
          <button type="submit" className="btn btn-primary btn-sm" disabled={busy}>
            <i className="fas fa-upload mr-1" /> {busy ? "Importing…" : "Import Schools"}
          </button>
        </form>
        <p className="small text-muted mt-2 mb-0">
          Header row: <code>emis_code, school_name, school_type, school_level, zone, district, tehsil, head_teacher_name, head_teacher_phone, email, password, number_of_teachers, school_gender, academic_year</code>.
          District and tehsil must already exist under Manage Districts / Manage Tehsils.
        </p>
        {result ? (
          <div className={"alert small mt-3 mb-0 py-2 " + (result.ok ? "alert-success" : "alert-warning")} role="status">
            <div>{result.text}</div>
            {result.errors && result.errors.length > 0 ? (
              <ul className="mb-0 mt-1 pl-3">
                {result.errors.map((er, i) => <li key={i}>Row {er.row}: {er.message}</li>)}
              </ul>
            ) : null}
          </div>
        ) : null}
      </div>
    </div>
  );
}
