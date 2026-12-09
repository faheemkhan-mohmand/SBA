/**
 * SBA Portal — Community Project
 * Edit Student form (exact replica of the create form, prefilled,
 * "Update Student" submit).
 */
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

interface Grade {
  id: number;
  name: string;
}

export interface StudentData {
  id: number;
  studentName: string;
  fatherName: string | null;
  academicYear: string;
  gradeId: number;
  section: string | null;
  gender: string | null;
  dateOfBirth: string | null;
  bForm: string | null;
}

export default function StudentEditForm({
  student,
  grades,
  years,
}: {
  student: StudentData;
  grades: Grade[];
  years: string[];
}) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    setBusy(true);
    setError("");
    try {
      const res = await fetch(`/api/students/${student.id}`, {
        method: "PUT",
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
        setError(data.message ?? "Could not update this student.");
        return;
      }
      router.push(`/school/students/${student.id}`);
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="card shadow-sm border-0">
      <div className="card-body" style={{ background: "linear-gradient(135deg, #ffffff, #f8fafc)" }}>
        <h5 className="font-weight-semibold text-center text-primary mb-3">
          Edit Student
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
                defaultValue={student.studentName}
                required
              />
            </div>

            <div className="col-md-6">
              <label>Father Name</label>
              <input
                type="text"
                name="father_name"
                className="form-control"
                defaultValue={student.fatherName ?? ""}
              />
            </div>

            <div className="col-md-6 mt-3">
              <label>
                Academic Year <span className="text-danger">*</span>
              </label>
              <select name="academic_year" className="form-control" required defaultValue={student.academicYear}>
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
              <select name="grade_id" className="form-control" required defaultValue={student.gradeId}>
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
              <input
                type="text"
                name="section"
                className="form-control"
                defaultValue={student.section ?? ""}
              />
            </div>

            <div className="col-md-6 mt-3">
              <label>Gender</label>
              <select name="gender" className="form-control" defaultValue={student.gender ?? ""}>
                <option value="">Select Gender</option>
                <option value="Male">Male</option>
                <option value="Female">Female</option>
                <option value="Other">Other</option>
              </select>
            </div>

            <div className="col-md-6 mt-3">
              <label>Date of Birth</label>
              <input
                type="date"
                name="date_of_birth"
                className="form-control"
                defaultValue={student.dateOfBirth ?? ""}
              />
            </div>

            <div className="col-md-6 mt-3">
              <label>B-Form / CNIC</label>
              <input
                type="text"
                name="b_form"
                className="form-control"
                defaultValue={student.bForm ?? ""}
              />
            </div>
          </div>

          {error ? <div className="alert alert-danger mt-3 py-2">{error}</div> : null}

          <div className="mt-4">
            <button type="submit" className="btn btn-primary" style={{ color: "white" }} disabled={busy}>
              <i className="fa fa-save mr-1" /> {busy ? "Updating…" : "Update Student"}
            </button>
            <a href={`/school/students/${student.id}`} className="btn btn-secondary">
              Cancel
            </a>
          </div>
        </form>
      </div>
    </div>
  );
}
