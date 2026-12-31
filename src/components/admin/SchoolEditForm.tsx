/**
 * SBA Portal
 * Super-admin: edit a school profile (live fields), reset its EMIS login
 * password, suspend/activate, or delete it entirely.
 */
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import SchoolFields, { type DistrictOpt, type TehsilOpt } from "./SchoolFields";

export interface SchoolRecord {
  id: number;
  name: string;
  emisCode: string;
  schoolType: string;
  level: string;
  zone: string;
  district: string;
  tehsil: string;
  districtId: number | null;
  tehsilId: number | null;
  headTeacher: string;
  headTeacherPhone: string | null;
  phone: string | null;
  email: string | null;
  numberOfTeachers: number;
  gender: string | null;
  currentAcademicYear: string;
  isActive: boolean;
}

export default function SchoolEditForm({
  school,
  districts,
  tehsils,
  years,
}: {
  school: SchoolRecord;
  districts: DistrictOpt[];
  tehsils: TehsilOpt[];
  years: string[];
}) {
  const router = useRouter();
  const [busy, setBusy] = useState<string>("");
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [pw, setPw] = useState("");
  const [confirmDelete, setConfirmDelete] = useState("");

  async function onSave(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    setBusy("save");
    setMsg(null);
    try {
      const res = await fetch("/api/admin/schools/" + school.id, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          emisCode: fd.get("emisCode"),
          name: fd.get("name"),
          schoolType: fd.get("schoolType"),
          level: fd.get("level"),
          zone: fd.get("zone"),
          districtId: fd.get("districtId"),
          tehsilId: fd.get("tehsilId"),
          headTeacher: fd.get("headTeacher"),
          headTeacherPhone: fd.get("headTeacherPhone"),
          email: fd.get("email"),
          numberOfTeachers: fd.get("numberOfTeachers"),
          gender: fd.get("gender"),
          currentAcademicYear: fd.get("currentAcademicYear"),
          isActive: fd.get("isActive") === "1",
          password: fd.get("password") ?? "",
        }),
      });
      const data = await res.json();
      setMsg({ ok: res.ok, text: data.message ?? (res.ok ? "Saved." : "Save failed.") });
      if (res.ok) router.refresh();
    } catch {
      setMsg({ ok: false, text: "Network error." });
    } finally {
      setBusy("");
    }
  }

  async function onResetPassword(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!pw) return;
    setBusy("pw");
    setMsg(null);
    try {
      const res = await fetch("/api/admin/schools/" + school.id + "/reset-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password: pw }),
      });
      const data = await res.json();
      setMsg({ ok: res.ok, text: data.message ?? (res.ok ? "Password reset." : "Failed.") });
      if (res.ok) setPw("");
    } catch {
      setMsg({ ok: false, text: "Network error." });
    } finally {
      setBusy("");
    }
  }

  async function onDelete() {
    if (confirmDelete !== school.emisCode) return;
    setBusy("delete");
    try {
      const res = await fetch("/api/admin/schools/" + school.id, { method: "DELETE" });
      if (res.ok) {
        router.push("/admin/schools");
        router.refresh();
      } else {
        const data = await res.json().catch(() => ({}));
        setMsg({ ok: false, text: data.message ?? "Delete failed." });
        setBusy("");
      }
    } catch {
      setMsg({ ok: false, text: "Network error." });
      setBusy("");
    }
  }

  return (
    <>
      {msg ? (
        <div className={"alert py-2 small " + (msg.ok ? "alert-success" : "alert-danger")} role="status">{msg.text}</div>
      ) : null}

      <form onSubmit={onSave}>
        <SchoolFields
          districts={districts}
          tehsils={tehsils}
          years={years}
          showActive
          school={{
            emisCode: school.emisCode,
            name: school.name,
            schoolType: school.schoolType,
            level: school.level,
            zone: school.zone,
            districtId: school.districtId,
            tehsilId: school.tehsilId,
            headTeacher: school.headTeacher,
            headTeacherPhone: school.headTeacherPhone ?? school.phone ?? "",
            email: school.email,
            numberOfTeachers: school.numberOfTeachers,
            gender: school.gender,
            currentAcademicYear: school.currentAcademicYear,
            isActive: school.isActive,
          }}
        />
        <div className="d-flex gap-2 flex-wrap mt-2">
          <button type="submit" className="btn btn-success" disabled={busy === "save"}>
            <i className="fas fa-save mr-1" /> {busy === "save" ? "Saving…" : "Save Changes"}
          </button>
          <button type="button" className="btn btn-light border" onClick={() => router.refresh()}>Reset</button>
        </div>
      </form>

      <hr className="my-4" />

      <div className="row">
        <div className="col-md-6 mb-3">
          <h6 className="font-weight-bold mb-2"><i className="fas fa-key mr-2 text-success" /> Reset EMIS Login Password</h6>
          <form onSubmit={onResetPassword} className="d-flex gap-2 flex-wrap">
            <input
              type="password"
              className="form-control form-control-sm"
              style={{ maxWidth: 220 }}
              placeholder="New password (min 6)"
              value={pw}
              onChange={(e) => setPw(e.target.value)}
              minLength={6}
              required
              autoComplete="new-password"
              aria-label="New password"
            />
            <button type="submit" className="btn btn-sm btn-outline-success" disabled={!pw || busy === "pw"}>Reset</button>
          </form>
        </div>
        <div className="col-md-6 mb-3">
          <h6 className="font-weight-bold mb-2 text-danger"><i className="fas fa-triangle-exclamation mr-2" /> Delete School</h6>
          <div className="d-flex gap-2 flex-wrap">
            <input
              type="text"
              className="form-control form-control-sm"
              style={{ maxWidth: 220 }}
              placeholder={"Type EMIS " + school.emisCode + " to confirm"}
              value={confirmDelete}
              onChange={(e) => setConfirmDelete(e.target.value)}
              aria-label="Confirm EMIS code"
            />
            <button type="button" className="btn btn-sm btn-danger" disabled={confirmDelete !== school.emisCode || busy === "delete"} onClick={onDelete}>
              Delete School
            </button>
          </div>
          <small className="form-text text-muted">This removes the school with its students, results and papers.</small>
        </div>
      </div>
    </>
  );
}
