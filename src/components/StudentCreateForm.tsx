/**
 * SBA Portal — Community Project
 * Add Student form (exact replica): manual entry + Excel import card.
 */
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

interface Grade {
  id: number;
  name: string;
}

export default function StudentCreateForm({
  grades,
  years,
  defaultYear,
  emisCode,
}: {
  grades: Grade[];
  years: string[];
  defaultYear: string;
  emisCode: string;
}) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [importBusy, setImportBusy] = useState(false);
  const [importMsg, setImportMsg] = useState("");

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    setBusy(true);
    setError("");
    try {
      const res = await fetch("/api/students", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          student_name: fd.get("student_name"),
          father_name: fd.get("father_name"),
          academic_year: fd.get("academic_year"),
          grade_id: Number(fd.get("grade_id")),
          section: fd.get("section"),
          gender: fd.get("gender"),
          date_of_birth: fd.get("date_of_birth"),
          b_form: fd.get("b_form"),
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        setError(data.message ?? "Could not save this student.");
        return;
      }
      router.push(`/school/students?saved=1&academic_year=${fd.get("academic_year")}`);
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  async function onImport(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    setImportBusy(true);
    setImportMsg("");
    try {
      const res = await fetch("/api/students/import", { method: "POST", body: fd });
      const data = await res.json();
      if (!res.ok || !data.success) {
        setImportMsg(`❌ ${data.message ?? "Import failed."}`);
        return;
      }
      router.push(`/school/students?saved=1&academic_year=${fd.get("academic_year") ?? ""}`);
    } catch {
      setImportMsg("Network error during import.");
    } finally {
      setImportBusy(false);
    }
  }

  return (
    <div className="row">
      {/* Manual form (exact replica) */}
      <div className="col-lg-8 col-md-7 mb-4">
        <div
          className="card shadow-sm border-0 h-100"
          style={{
            background: "linear-gradient(135deg, #ffffff, #f8fafc)",
            borderRadius: 12,
          }}
        >
          <div className="card-body">
            <h5 className="font-weight-semibold text-center text-primary mb-3">
              Add Student Manually
            </h5>
            <hr className="pb-2" />

            <form onSubmit={onSubmit}>
              <div className="row">
                <div className="col-md-6">
                  <label>
                    Student Name <span className="text-danger">*</span>
                  </label>
                  <input
                    type="text"
                    name="student_name"
                    className="form-control"
                    required
                  />
                </div>

                <div className="col-md-6">
                  <label>Father Name</label>
                  <input type="text" name="father_name" className="form-control" />
                </div>

                <div className="col-md-6 mt-3">
                  <label>
                    Academic Year <span className="text-danger">*</span>
                  </label>
                  <select name="academic_year" className="form-control" required defaultValue={defaultYear}>
                    {years.map((y) => (
                      <option key={y} value={y}>
                        {y}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="col-md-6 mt-3">
                  <label>
                    Grade / Class <span className="text-danger">*</span>
                  </label>
                  <select name="grade_id" className="form-control" required defaultValue="">
                    <option value="">Select Grade</option>
                    {grades.map((g) => (
                      <option key={g.id} value={g.id}>
                        {g.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="col-md-6 mt-3">
                  <label>Section</label>
                  <input type="text" name="section" className="form-control" />
                </div>

                <div className="col-md-6 mt-3">
                  <label>Gender</label>
                  <select name="gender" className="form-control" defaultValue="">
                    <option value="">Select Gender</option>
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                    <option value="Other">Other</option>
                  </select>
                </div>

                <div className="col-md-6 mt-3">
                  <label>Date of Birth</label>
                  <input type="date" name="date_of_birth" className="form-control" />
                </div>

                <div className="col-md-6 mt-3">
                  <label>B-Form / CNIC</label>
                  <input type="text" name="b_form" className="form-control" />
                </div>
              </div>

              <div className="mt-3 p-3 bg-light rounded">
                <small className="text-muted">
                  <strong>Note:</strong> Student ID will be automatically generated. Example:{" "}
                  {emisCode}-C&#123;Grade&#125;-&#123;RollNo&#125; &rarr; {emisCode}-C5-1
                </small>
              </div>

              {error ? (
                <div className="alert alert-danger mt-3 py-2">{error}</div>
              ) : null}

              <div className="mt-4">
                <button type="submit" className="btn btn-primary" style={{ color: "white" }} disabled={busy}>
                  <i className="fa fa-save mr-1" /> {busy ? "Saving…" : "Save Student"}
                </button>
                <a href="/school/students" className="btn btn-secondary">
                  Cancel
                </a>
              </div>
            </form>
          </div>
        </div>
      </div>

      {/* Excel import (exact replica) */}
      <div className="col-lg-4 col-md-5 mb-4">
        <div
          className="card border-0 shadow-sm"
          style={{
            background: "linear-gradient(135deg, #f9fafb, #eef2f7)",
            borderRadius: 12,
          }}
        >
          <div className="card-body">
            <h5 className="font-weight-semibold text-primary mb-3">
              Import Students from Excel
            </h5>

            <div
              className="p-3 rounded"
              style={{
                backgroundColor: "#ffffff",
                border: "1px solid #428ddd",
                boxShadow: "0 2px 6px rgba(0,0,0,0.05)",
              }}
            >
              <a
                href="/api/students/sample"
                className="btn btn-sm w-100 mb-2"
                style={{ backgroundColor: "#c7cadd", color: "white", borderRadius: 6 }}
              >
                <i className="fa fa-download mr-1" /> Download Excel Sample
              </a>

              <form onSubmit={onImport} className="mt-3" encType="multipart/form-data">
                <input type="hidden" name="academic_year" value={defaultYear} />
                <div className="form-group mb-2">
                  <label htmlFor="file" className="font-weight-semibold text-muted">
                    Upload Excel File
                  </label>
                  <input
                    type="file"
                    name="file"
                    className="form-control"
                    accept=".xlsx,.xls"
                    required
                    style={{ borderRadius: 6 }}
                  />
                </div>

                {importMsg ? (
                  <div className="alert alert-info py-2 small mt-2">{importMsg}</div>
                ) : null}

                <button
                  type="submit"
                  className="btn btn-primary w-100 mt-2"
                  style={{ color: "white", borderRadius: 6 }}
                  disabled={importBusy}
                >
                  <i className="fa fa-upload mr-1" />{" "}
                  {importBusy ? "Uploading…" : "Upload Students"}
                </button>
              </form>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
