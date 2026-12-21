/**
 * SBA Portal — Community Project
 * School self-service profile form (client) — editable fields are name,
 * head teacher, phone, email, district and tehsil. Identity fields
 * (EMIS, level, zone, academic year) are shown read-only: they are
 * managed by the platform admin.
 */
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export interface SchoolProfile {
  emisCode: string;
  name: string;
  level: string;
  zone: string;
  district: string;
  tehsil: string;
  headTeacher: string;
  phone: string | null;
  email: string | null;
  currentAcademicYear: string;
  isActive: boolean;
}

export default function SchoolProfileForm({ school }: { school: SchoolProfile }) {
  const router = useRouter();
  const [name, setName] = useState(school.name);
  const [headTeacher, setHeadTeacher] = useState(school.headTeacher);
  const [phone, setPhone] = useState(school.phone ?? "");
  const [email, setEmail] = useState(school.email ?? "");
  const [district, setDistrict] = useState(school.district);
  const [tehsil, setTehsil] = useState(school.tehsil);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setMsg(null);
    try {
      const res = await fetch("/api/school/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, headTeacher, phone, email, district, tehsil }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        setMsg({ ok: false, text: data.message ?? "Update failed." });
        return;
      }
      setMsg({ ok: true, text: "School profile updated successfully." });
      router.refresh();
    } catch {
      setMsg({ ok: false, text: "Network error while saving." });
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={onSubmit}>
      {msg ? (
        <div className={`alert ${msg.ok ? "alert-success" : "alert-danger"} py-2`}>{msg.text}</div>
      ) : null}

      {/* Read-only identity block */}
      <div className="alert alert-light border mb-4">
        <p className="mb-1 small">
          <strong>EMIS Code:</strong> {school.emisCode} &nbsp;·&nbsp;
          <strong>Level:</strong> {school.level} &nbsp;·&nbsp;
          <strong>Zone:</strong> {school.zone}
        </p>
        <p className="mb-0 small">
          <strong>Academic Year:</strong> {school.currentAcademicYear} &nbsp;·&nbsp;
          <strong>Status:</strong>{" "}
          <span className={school.isActive ? "text-success" : "text-danger"}>
            {school.isActive ? "Active" : "Suspended"}
          </span>
          <br />
          <span className="text-muted">
            EMIS code, level, zone, academic year and suspension are managed by the
            platform administrator.
          </span>
        </p>
      </div>

      <div className="row">
        <div className="col-md-6 mb-3">
          <label className="font-weight-medium">School Name</label>
          <input
            className="form-control"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
            minLength={3}
            maxLength={190}
          />
        </div>
        <div className="col-md-6 mb-3">
          <label className="font-weight-medium">Head Teacher</label>
          <input
            className="form-control"
            value={headTeacher}
            onChange={(e) => setHeadTeacher(e.target.value)}
            required
            minLength={2}
            maxLength={190}
          />
        </div>
        <div className="col-md-6 mb-3">
          <label className="font-weight-medium">Phone</label>
          <input
            className="form-control"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="03xx-xxxxxxx"
            maxLength={40}
          />
        </div>
        <div className="col-md-6 mb-3">
          <label className="font-weight-medium">Email</label>
          <input
            type="email"
            className="form-control"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="school@example.pk"
          />
        </div>
        <div className="col-md-6 mb-3">
          <label className="font-weight-medium">District</label>
          <input
            className="form-control"
            value={district}
            onChange={(e) => setDistrict(e.target.value)}
            required
            minLength={2}
            maxLength={120}
          />
        </div>
        <div className="col-md-6 mb-3">
          <label className="font-weight-medium">Tehsil</label>
          <input
            className="form-control"
            value={tehsil}
            onChange={(e) => setTehsil(e.target.value)}
            required
            minLength={2}
            maxLength={120}
          />
        </div>
      </div>

      <button type="submit" className="btn btn-primary" disabled={busy}>
        <i className="fas fa-save mr-2" />
        {busy ? "Saving…" : "Save Changes"}
      </button>
    </form>
  );
}
