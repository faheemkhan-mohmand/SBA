/**
 * SBA Portal
 * /admin/enrollment-reports — "District Enrollment Report" (live Reports →
 * Enrollment Report): pick academic year, district and grade, then download
 * the CSV (school zone, school enrollment and district subtotals).
 */
import { prisma } from "@/lib/db";
import { getAcademicYears, getDefaultAcademicYear } from "@/lib/refdata";

export const dynamic = "force-dynamic";

export default async function AdminEnrollmentReportsPage({
  searchParams,
}: {
  searchParams: Promise<{ academic_year?: string; district_id?: string; grade_id?: string }>;
}) {
  const sp = await searchParams;
  const fallback = await getDefaultAcademicYear();
  const [years, districts, grades] = await Promise.all([
    getAcademicYears(fallback),
    prisma.district.findMany({ orderBy: { name: "asc" }, select: { id: true, name: true } }),
    prisma.grade.findMany({ orderBy: { order: "asc" }, select: { id: true, name: true } }),
  ]);
  const academicYear = years.includes(sp.academic_year ?? "") ? (sp.academic_year as string) : (years[0] ?? fallback);
  const districtId = Number(sp.district_id) || 0;
  const gradeId = Number(sp.grade_id) || 0;

  return (
    <>
      <div className="admin-page-head">
        <div>
          <h4>District Enrollment Report</h4>
          <p className="admin-page-sub">Customize your export — choose an academic year, district and grade.</p>
        </div>
      </div>

      <div className="row">
        <div className="col-lg-8 mb-4">
          <div className="admin-card">
            <div className="card-header">
              <h6 className="mb-0 font-weight-bold"><i className="fas fa-file-csv mr-2 text-success" /> Report filters</h6>
            </div>
            <div className="card-body">
              <form method="get" action="/api/admin/enrollment-reports/download" className="row">
                <div className="col-md-4 mb-3">
                  <label className="admin-field-label" htmlFor="er-year">Academic Year *</label>
                  <select id="er-year" name="academic_year" className="form-control form-control-sm" defaultValue={academicYear} required>
                    {years.map((y) => <option key={y} value={y}>{y}</option>)}
                  </select>
                  <small className="form-text text-muted">Count active enrollments for this academic year.</small>
                </div>
                <div className="col-md-4 mb-3">
                  <label className="admin-field-label" htmlFor="er-district">District</label>
                  <select id="er-district" name="district_id" className="form-control form-control-sm" defaultValue={districtId ? String(districtId) : ""}>
                    <option value="">All permitted districts</option>
                    {districts.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
                  </select>
                  <small className="form-text text-muted">Limit the report to a permitted district.</small>
                </div>
                <div className="col-md-4 mb-3">
                  <label className="admin-field-label" htmlFor="er-grade">Grade</label>
                  <select id="er-grade" name="grade_id" className="form-control form-control-sm" defaultValue={gradeId ? String(gradeId) : ""}>
                    <option value="">All grades</option>
                    {grades.map((g) => <option key={g.id} value={g.id}>{g.name}</option>)}
                  </select>
                  <small className="form-text text-muted">Choose one grade or include all grades.</small>
                </div>
                <div className="col-12 d-flex flex-wrap align-items-center gap-2">
                  <button type="submit" className="btn btn-success btn-sm">
                    <i className="fas fa-download mr-1" /> Download CSV
                  </button>
                  <small className="text-muted">The CSV includes the academic year, school zone, school enrollment and district subtotals.</small>
                </div>
              </form>
            </div>
          </div>
        </div>

        <div className="col-lg-4 mb-4">
          <div className="admin-card h-100">
            <div className="card-header">
              <h6 className="mb-0 font-weight-bold"><i className="fas fa-circle-info mr-2 text-success" /> Quick guide</h6>
            </div>
            <div className="card-body">
              <h6 className="font-weight-bold">Build a focused report</h6>
              <p className="small text-muted mb-3">
                Select the district and grade you need. Leave either filter on its "All" option to include all permitted data for that filter.
              </p>
              <dl className="admin-dl">
                <dt>Districts available</dt>
                <dd className="h5 mb-0">{districts.length}</dd>
                <dt>Grades available</dt>
                <dd className="h5 mb-0">{grades.length}</dd>
              </dl>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
