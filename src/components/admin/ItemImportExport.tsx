"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

/** Live "Import / Export Items" card on the Add New Items page. */
export default function ItemImportExport() {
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
      const res = await fetch("/api/admin/item-bank/import", { method: "POST", body: fd });
      const data = (await res.json().catch(() => ({}))) as { success?: boolean; message?: string; errors?: { row: number; message: string }[] };
      setResult({ ok: Boolean(res.ok && data.success !== false), text: data.message ?? (res.ok ? "Import finished." : "Import failed."), errors: data.errors });
      if (res.ok && data.success !== false) { form.reset(); router.refresh(); }
    } catch {
      setResult({ ok: false, text: "Network error. Please try again." });
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="admin-card mb-4">
      <div className="card-header">
        <h6 className="mb-0 font-weight-bold"><i className="fas fa-file-import mr-2 text-success" /> Import / Export Items</h6>
      </div>
      <div className="card-body">
        <a href="/api/admin/item-bank/template" className="btn btn-sm btn-outline-success mb-2 mr-2">
          <i className="fas fa-download mr-1" /> Download Sample Template
        </a>
        <a href="/api/admin/item-bank/export" className="btn btn-sm btn-outline-success mb-2 mr-2">
          <i className="fas fa-file-excel mr-1" /> Export Existing Items
        </a>
        <small className="d-block text-muted mb-3">Exports every item in the bank as a CSV file you can edit and re-upload.</small>

        <form onSubmit={onSubmit}>
          <label className="admin-field-label" htmlFor="item-upload-file">Upload Excel File (.xlsx or .csv)</label>
          <div className="d-flex flex-wrap gap-2 align-items-end">
            <input id="item-upload-file" type="file" name="file" accept=".xlsx,.csv,text/csv,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" required className="form-control form-control-sm" style={{ maxWidth: 340 }} />
            <button type="submit" className="btn btn-sm btn-success" disabled={busy}>
              <i className="fas fa-upload mr-1" /> {busy ? "Uploading…" : "Upload Items"}
            </button>
          </div>
          <small className="d-block text-muted mt-2">
            Columns: subject, grade, type, question_en, slo, slo_no, semester, zone, month, difficulty, category, skill,
            option_a, option_b, option_c, option_d, correct_option, possible_answers, marking_hints, rubric, total_marks.
            Subject and grade are matched by name.
          </small>
        </form>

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
