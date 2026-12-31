/**
 * SBA Portal
 * /admin/paper-control — "Paper Generation Control" / Paper Permissions
 * (live Manage Papers → Paper Permissions). Columns: grades, subjects,
 * zone, paper type, allowed periods, enabled, schedule window, actions.
 */
import Link from "next/link";
import { prisma } from "@/lib/db";
import DeleteButton from "@/components/admin/DeleteButton";
import { parseIdList } from "@/lib/refdata";
import { formatScheduleWindow } from "@/lib/paperControl";

export const dynamic = "force-dynamic";

function periodList(c: { paperType: string; allowedMonths: string; allowedSemesters: string }): string {
  const semesters = c.allowedSemesters.split(",").map((s) => s.trim()).filter(Boolean);
  const months = c.allowedMonths.split(",").map((s) => s.trim()).filter(Boolean);
  const parts = [...semesters, ...months];
  return parts.length ? parts.join(", ") : "—";
}

export default async function AdminPaperControlPage() {
  const [controls, grades, subjects] = await Promise.all([
    prisma.paperControl.findMany({ orderBy: { createdAt: "desc" } }),
    prisma.grade.findMany({ orderBy: { order: "asc" }, select: { id: true, name: true } }),
    prisma.subject.findMany({ orderBy: { name: "asc" }, select: { id: true, name: true } }),
  ]);
  const gradeName = new Map(grades.map((g) => [g.id, g.name]));
  const subjectName = new Map(subjects.map((s) => [s.id, s.name]));

  return (
    <>
      <div className="admin-page-head">
        <div>
          <h4>Paper Generation Control</h4>
          <p className="admin-page-sub">Who may generate which paper: grade, subject, zone, period and schedule window.</p>
        </div>
        <Link href="/admin/paper-control/create" className="btn btn-sm btn-primary">
          <i className="fas fa-plus mr-1" /> Add Control
        </Link>
      </div>

      <div className="admin-card">
        <div className="card-header">
          <h6 className="mb-0 font-weight-bold"><i className="fas fa-lock mr-2 text-success" /> All Controls ({controls.length})</h6>
        </div>
        <div className="table-responsive">
          <table className="table table-bordered table-hover admin-table admin-table--stack mb-0">
            <thead>
              <tr><th>#</th><th>Grades</th><th>Subjects</th><th>Zone</th><th>Paper Type</th><th>Allowed Periods</th><th>Enabled</th><th>Schedule Window</th><th>Actions</th></tr>
            </thead>
            <tbody>
              {controls.length === 0 ? (
                <tr><td colSpan={9} className="text-center text-muted py-4">No paper permissions yet. Add the first control.</td></tr>
              ) : controls.map((c, i) => {
                const gNames = parseIdList(c.gradeIds).map((id) => gradeName.get(id)).filter(Boolean) as string[];
                const sNames = parseIdList(c.subjectIds).map((id) => subjectName.get(id)).filter(Boolean) as string[];
                return (
                  <tr key={c.id}>
                    <td data-label="#">{i + 1}</td>
                    <td data-label="Grades">{gNames.join(", ") || "—"}</td>
                    <td data-label="Subjects">{sNames.join(", ") || "—"}</td>
                    <td data-label="Zone">{c.zone || "All zones"}</td>
                    <td data-label="Paper Type">{c.paperType}</td>
                    <td data-label="Allowed Periods">{periodList(c)}</td>
                    <td data-label="Enabled">
                      <span className={"badge " + (c.isActive ? "badge-active" : "badge-suspended")}>{c.isActive ? "Enabled" : "Disabled"}</span>
                    </td>
                    <td data-label="Schedule Window" className="small">{formatScheduleWindow(c.scheduleStart, c.scheduleEnd)}</td>
                    <td data-label="Actions">
                      <div className="admin-row-actions">
                        <Link href={"/admin/paper-control/" + c.id + "/edit"} className="btn btn-sm btn-primary">Edit</Link>
                        <DeleteButton url={"/api/admin/paper-controls/" + c.id} confirmText="Delete this paper permission?" />
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}
