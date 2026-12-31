/**
 * SBA Portal
 * /admin/schools/create — "Add New School" + "Import Schools (Excel)"
 * (live Manage Schools → Add School).
 */
import Link from "next/link";
import { prisma } from "@/lib/db";
import SchoolCreateForm from "@/components/admin/SchoolCreateForm";
import SchoolImportForm from "@/components/admin/SchoolImportForm";
import { getAcademicYears, getDefaultAcademicYear } from "@/lib/refdata";

export const dynamic = "force-dynamic";

export default async function AdminSchoolCreatePage() {
  const fallback = await getDefaultAcademicYear();
  const [districts, tehsils, years] = await Promise.all([
    prisma.district.findMany({ orderBy: { name: "asc" }, select: { id: true, name: true } }),
    prisma.tehsil.findMany({ orderBy: { name: "asc" }, select: { id: true, name: true, districtId: true } }),
    getAcademicYears(fallback),
  ]);

  return (
    <>
      <div className="admin-page-head">
        <div>
          <h4>Add New School</h4>
          <p className="admin-page-sub">Register a school with its EMIS login, location and head teacher details.</p>
        </div>
        <Link href="/admin/schools" className="btn btn-sm btn-outline-secondary"><i className="fas fa-arrow-left mr-1" /> Manage Schools</Link>
      </div>

      {districts.length === 0 ? (
        <div className="alert alert-warning small">
          Add at least one district and tehsil first from <Link href="/admin/districts">Setup → Manage Districts</Link> and{" "}
          <Link href="/admin/tehsils">Manage Tehsils</Link>.
        </div>
      ) : null}

      <div className="admin-card mb-4">
        <div className="card-header">
          <h6 className="mb-0 font-weight-bold"><i className="fas fa-school mr-2 text-success" /> School Details</h6>
        </div>
        <div className="card-body">
          <SchoolCreateForm districts={districts} tehsils={tehsils} years={years} defaultYear={fallback} />
        </div>
      </div>

      <SchoolImportForm />
    </>
  );
}
