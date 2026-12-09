/**
 * SBA Portal — Community Project
 * Super-admin paper-controls manager: create/edit/toggle the paper
 * generation windows (type + grades + subjects + year) that drive the
 * Generate Papers screen and the login-page banner.
 */
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

interface Grade {
  id: number;
  name: string;
}
interface Subject {
  id: number;
  name: string;
}
interface ControlRow {
  id: number;
  paperType: string;
  semester: number | null;
  academicYear: string;
  gradeIds: number[];
  subjectIds: number[];
  zone: string | null;
  isActive: boolean;
}

export default function PaperControlsManager({
  grades,
  subjects,
  controls,
  defaultYear,
}: {
  grades: Grade[];
  subjects: Subject[];
  controls: ControlRow[];
  defaultYear: string;
}) {
  const router = useRouter();
  const [paperType, setPaperType] = useState("semester");
  const [semester, setSemester] = useState("");
  const [academicYear, setAcademicYear] = useState(defaultYear);
  const [zone, setZone] = useState("");
  const [pickedGrades, setPickedGrades] = useState<number[]>(grades.map((g) => g.id));
  const [pickedSubjects, setPickedSubjects] = useState<number[]>(subjects.map((s) => s.id));
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);

  function toggle(list: number[], setList: (v: number[]) => void, id: number) {
    setList(list.includes(id) ? list.filter((x) => x !== id) : [...list, id]);
  }

  async function create() {
    setBusy(true);
    setMsg(null);
    try {
      const res = await fetch("/api/admin/paper-controls", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          paperType,
          semester: paperType === "semester" && semester ? Number(semester) : null,
          academicYear,
          gradeIds: pickedGrades,
          subjectIds: pickedSubjects,
          zone,
        }),
      });
      const data = await res.json();
      setMsg({ ok: res.ok, text: data.message ?? (res.ok ? "Window created." : "Failed.") });
      if (res.ok) router.refresh();
    } catch {
      setMsg({ ok: false, text: "Network error." });
    } finally {
      setBusy(false);
    }
  }

  async function toggleActive(c: ControlRow) {
    const res = await fetch(`/api/admin/paper-controls/${c.id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isActive: !c.isActive }),
    });
    if (res.ok) {
      setMsg({ ok: true, text: `Window ${!c.isActive ? "enabled" : "disabled"}.` });
      router.refresh();
    } else {
      setMsg({ ok: false, text: "Update failed." });
    }
  }

  async function remove(c: ControlRow) {
    if (!confirm("Delete this generation window?")) return;
    const res = await fetch(`/api/admin/paper-controls/${c.id}`, { method: "DELETE" });
    if (res.ok) {
      setMsg({ ok: true, text: "Window deleted." });
      router.refresh();
    } else {
      setMsg({ ok: false, text: "Delete failed." });
    }
  }

  const chip = (on: boolean) =>
    `btn btn-sm m-1 ${on ? "btn-success" : "btn-outline-secondary"}`;

  return (
    <>
      <div className="admin-card mb-4">
        <div className="card-header">
          <h6 className="mb-0 font-weight-bold">
            <i className="fas fa-plus mr-2 text-success" /> New Generation Window
          </h6>
        </div>
        <div className="card-body">
          <div className="row mb-3">
            <div className="col-md-4 col-6 mb-2">
              <label className="small font-weight-bold">Paper Type</label>
              <select
                className="form-control form-control-sm"
                value={paperType}
                onChange={(e) => setPaperType(e.target.value)}
              >
                <option value="formative">Formative (monthly)</option>
                <option value="semester">Semester (S1/S2)</option>
              </select>
            </div>
            <div className="col-md-4 col-6 mb-2">
              <label className="small font-weight-bold">Semester</label>
              <select
                className="form-control form-control-sm"
                value={semester}
                onChange={(e) => setSemester(e.target.value)}
                disabled={paperType !== "semester"}
              >
                <option value="">Both (S1 &amp; S2)</option>
                <option value="1">Semester-1</option>
                <option value="2">Semester-2</option>
              </select>
            </div>
            <div className="col-md-4 col-6 mb-2">
              <label className="small font-weight-bold">Academic Year</label>
              <input
                type="text"
                className="form-control form-control-sm"
                value={academicYear}
                onChange={(e) => setAcademicYear(e.target.value)}
                pattern="\d{4}-\d{2}"
              />
            </div>
            <div className="col-md-4 col-6 mb-2">
              <label className="small font-weight-bold">Zone (optional)</label>
              <select
                className="form-control form-control-sm"
                value={zone}
                onChange={(e) => setZone(e.target.value)}
              >
                <option value="">All zones</option>
                <option value="Summer Zone">Summer Zone only</option>
                <option value="Winter Zone">Winter Zone only</option>
              </select>
            </div>
          </div>

          <div className="mb-2">
            <label className="small font-weight-bold">Grades ({pickedGrades.length} selected)</label>
            <div className="flex-wrap">
              {grades.map((g) => (
                <button
                  type="button"
                  key={g.id}
                  className={chip(pickedGrades.includes(g.id))}
                  onClick={() => toggle(pickedGrades, setPickedGrades, g.id)}
                >
                  {g.name}
                </button>
              ))}
              <button
                type="button"
                className="btn btn-sm btn-link"
                onClick={() =>
                  setPickedGrades(pickedGrades.length === grades.length ? [] : grades.map((g) => g.id))
                }
              >
                {pickedGrades.length === grades.length ? "Clear all" : "Select all"}
              </button>
            </div>
          </div>

          <div className="mb-3">
            <label className="small font-weight-bold">Subjects ({pickedSubjects.length} selected)</label>
            <div className="flex-wrap">
              {subjects.map((s) => (
                <button
                  type="button"
                  key={s.id}
                  className={chip(pickedSubjects.includes(s.id))}
                  onClick={() => toggle(pickedSubjects, setPickedSubjects, s.id)}
                >
                  {s.name}
                </button>
              ))}
              <button
                type="button"
                className="btn btn-sm btn-link"
                onClick={() =>
                  setPickedSubjects(
                    pickedSubjects.length === subjects.length ? [] : subjects.map((s) => s.id)
                  )
                }
              >
                {pickedSubjects.length === subjects.length ? "Clear all" : "Select all"}
              </button>
            </div>
          </div>

          <button
            className="btn btn-success btn-sm"
            onClick={create}
            disabled={busy || pickedGrades.length === 0 || pickedSubjects.length === 0}
          >
            <i className="fas fa-plus mr-1" /> {busy ? "Creating…" : "Create Window"}
          </button>
        </div>
      </div>

      {msg ? (
        <div className={`alert ${msg.ok ? "alert-success" : "alert-danger"} py-2 small`}>
          {msg.text}
        </div>
      ) : null}

      <div className="admin-card">
        <div className="card-header">
          <h6 className="mb-0 font-weight-bold">
            <i className="fas fa-list mr-2 text-success" /> Active Windows ({controls.length})
          </h6>
        </div>
        <div className="table-responsive">
          <table className="table table-hover admin-table mb-0">
            <thead>
              <tr>
                <th>#</th>
                <th>Type</th>
                <th>Semester</th>
                <th>Year</th>
                <th>Zone</th>
                <th>Grades</th>
                <th>Subjects</th>
                <th>Status</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {controls.length === 0 ? (
                <tr>
                  <td colSpan={9} className="text-center text-muted py-4">
                    No windows yet.
                  </td>
                </tr>
              ) : (
                controls.map((c) => (
                  <tr key={c.id}>
                    <td>{c.id}</td>
                    <td className="text-capitalize">{c.paperType}</td>
                    <td>
                      {c.paperType === "formative"
                        ? "—"
                        : c.semester === 1
                          ? "Semester-1"
                          : c.semester === 2
                            ? "Semester-2"
                            : "Both"}
                    </td>
                    <td>{c.academicYear}</td>
                    <td>{c.zone ?? "All"}</td>
                    <td>
                      {c.gradeIds
                        .map((id) => grades.find((g) => g.id === id)?.name)
                        .filter(Boolean)
                        .join(", ") || "—"}
                    </td>
                    <td>
                      {c.subjectIds
                        .map((id) => subjects.find((s) => s.id === id)?.name)
                        .filter(Boolean)
                        .join(", ") || "—"}
                    </td>
                    <td>
                      <span className={`badge ${c.isActive ? "badge-active" : "badge-suspended"}`}>
                        {c.isActive ? "Enabled" : "Disabled"}
                      </span>
                    </td>
                    <td>
                      <button
                        className="btn btn-sm btn-outline-success mr-1"
                        onClick={() => toggleActive(c)}
                      >
                        <i className={`fas ${c.isActive ? "fa-toggle-on" : "fa-toggle-off"}`} />
                      </button>
                      <button className="btn btn-sm btn-outline-danger" onClick={() => remove(c)}>
                        <i className="fas fa-trash" />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}
