/**
 * SBA Portal
 * /admin/admin/results — "Filter Student Results" / Export Student Results
 * (live System Reports → Export Student Results).
 */
import { prisma } from "@/lib/db";
import ResultsExportForm from "@/components/admin/ResultsExportForm";
import { getAcademicYears, getDefaultAcademicYear } from "@/lib/refdata";

export const dynamic = "force-dynamic";

export default async function AdminResultsExportPage() {
  const fallback = await getDefaultAcademicYear();
  const [districts, tehsils, schools, years, grades] = await Promise.all([
    prisma.district.findMany({ orderBy: { name: "asc" }, select: { id: true, name: true } }),
    prisma.tehsil.findMany({ orderBy: { name: "asc" }, select: { id: true, name: true, districtId: true } }),
    prisma.school.findMany({ orderBy: { name: "asc" }, select: { id: true, name: true, districtId: true, tehsilId: true } }),
    getAcademicYears(fallback),
    prisma.grade.findMany({ orderBy: { order: "asc" }, select: { id: true, name: true } }),
  ]);

  return (
    <>
      <div className="admin-page-head">
        <div>
          <h4>Filter Student Results</h4>
          <p className="admin-page-sub">Choose the district, tehsil, school, year, grade, paper type, month or semester, then download the CSV.</p>
        </div>
      </div>
      <div className="admin-card">
        <div className="card-header">
          <h6 className="mb-0 font-weight-bold"><i className="fas fa-file-export mr-2 text-success" /> Export Student Results</h6>
        </div>
        <div className="card-body">
          <ResultsExportForm districts={districts} tehsils={tehsils} schools={schools} years={years} grades={grades} />
          <p className="small text-muted mt-3 mb-0">
            Leave any filter on its "All" option to include every value. The CSV includes academic year, district, tehsil, zone, EMIS,
            school, student code &amp; name, grade, subject, paper type, semester, month, obtained/total marks and percentage.
          </p>
        </div>
      </div>
    </>
  );
}
