/**
 * SBA Portal
 * Super-admin: "Add New School" form (live School Type / Gender / District
 * & Tehsil lists / Head Teacher phone / Number of teachers fields).
 */
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import SchoolFields, { type DistrictOpt, type TehsilOpt } from "./SchoolFields";

export default function SchoolCreateForm({
  districts,
  tehsils,
  years,
  defaultYear,
}: {
  districts: DistrictOpt[];
  tehsils: TehsilOpt[];
  years: string[];
  defaultYear: string;
}) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [ok, setOk] = useState("");

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const fd = new FormData(form);
    setBusy(true);
    setError("");
    setOk("");
    try {
      const res = await fetch("/api/admin/schools", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          emisCode: fd.get("emisCode"),
          password: fd.get("password"),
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
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        setError(data.message ?? "Could not create the school.");
        return;
      }
      setOk("School \"" + data.school.name + "\" (EMIS " + data.school.emisCode + ") created.");
      form.reset();
      router.refresh();
    } catch {
      setError("Network error.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={onSubmit}>
      {error ? <div className="alert alert-danger py-2 small" role="alert">{error}</div> : null}
      {ok ? <div className="alert alert-success py-2 small" role="status">{ok}</div> : null}
      <SchoolFields districts={districts} tehsils={tehsils} years={Array.from(new Set([defaultYear, ...years]))} passwordRequired />
      <div className="d-flex gap-2 flex-wrap mt-2">
        <button type="submit" className="btn btn-success" disabled={busy}>
          <i className={busy ? "fas fa-spinner fa-spin mr-1" : "fas fa-save mr-1"} /> {busy ? "Saving…" : "Save School"}
        </button>
        <button type="reset" className="btn btn-light border">Clear</button>
      </div>
    </form>
  );
}
