/**
 * SBA Portal
 * /admin/paper-formats — "Paper Formats" (live Manage Papers → Paper Formats).
 * Lists every format's difficulty / category distribution + totals.
 */
import Link from "next/link";
import { prisma } from "@/lib/db";
import DeleteButton from "@/components/admin/DeleteButton";

export const dynamic = "force-dynamic";

export default async function AdminPaperFormatsPage() {
  const formats = await prisma.paperFormat.findMany({
    orderBy: [{ paperType: "asc" }, { gradeId: "asc" }, { subjectId: "asc" }, { version: "desc" }],
    include: { grade: { select: { name: true } }, subject: { select: { name: true } } },
  });

  const th = "text-center align-middle";
  return (
    <>
      <div className="admin-page-head">
        <div>
          <h4>Paper Formats</h4>
          <p className="admin-page-sub">Question distribution by difficulty and category for each grade, subject and paper type.</p>
        </div>
        <Link href="/admin/paper-formats/create" className="btn btn-sm btn-primary">
          <i className="fas fa-plus mr-1" /> Add New Format
        </Link>
      </div>

      <div className="admin-card">
        <div className="card-header d-flex align-items-center justify-content-between flex-wrap gap-2">
          <h6 className="mb-0 font-weight-bold"><i className="fas fa-table-list mr-2 text-success" /> All Paper Formats ({formats.length})</h6>
        </div>
        <div className="table-responsive">
          <table className="table table-bordered table-hover admin-table admin-table--dense mb-0" style={{ minWidth: 1080 }}>
            <thead>
              <tr>
                <th rowSpan={2} className={th}>#</th>
                <th rowSpan={2} className={th}>Grade</th>
                <th rowSpan={2} className={th}>Subject</th>
                <th rowSpan={2} className={th}>Type</th>
                <th rowSpan={2} className={th}>Version</th>
                <th rowSpan={2} className={th}>Per Month Qs</th>
                <th colSpan={3} className={th}>MCQs (Difficulty)</th>
                <th colSpan={3} className={th}>MCQs (Category)</th>
                <th colSpan={3} className={th}>RRQs (Difficulty)</th>
                <th colSpan={3} className={th}>RRQs (Category)</th>
                <th colSpan={3} className={th}>ERQs (Difficulty)</th>
                <th colSpan={3} className={th}>ERQs (Category)</th>
                <th rowSpan={2} className={th}>Total</th>
                <th rowSpan={2} className={th}>Action</th>
              </tr>
              <tr>
                {["Easy", "Med", "Hard", "K", "A", "U", "Easy", "Med", "Hard", "K", "A", "U", "Easy", "Med", "Hard", "K", "A", "U"].map((h, i) => (
                  <th key={i} className={th}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {formats.length === 0 ? (
                <tr><td colSpan={26} className="text-center text-muted py-4">No paper formats yet. Add the first format.</td></tr>
              ) : formats.map((f, i) => (
                <tr key={f.id}>
                  <td className="text-center">{i + 1}</td>
                  <td>{f.grade.name}</td>
                  <td>{f.subject.name}</td>
                  <td className="text-center">{f.paperType}</td>
                  <td className="text-center">v{f.version}</td>
                  <td className="text-center">{f.perMonthQs}</td>
                  <td className="text-center">{f.mcqEasy}</td><td className="text-center">{f.mcqMedium}</td><td className="text-center">{f.mcqHard}</td>
                  <td className="text-center">{f.mcqKnowledge}</td><td className="text-center">{f.mcqApplication}</td><td className="text-center">{f.mcqUnderstand}</td>
                  <td className="text-center">{f.rrqEasy}</td><td className="text-center">{f.rrqMedium}</td><td className="text-center">{f.rrqHard}</td>
                  <td className="text-center">{f.rrqKnowledge}</td><td className="text-center">{f.rrqApplication}</td><td className="text-center">{f.rrqUnderstand}</td>
                  <td className="text-center">{f.erqEasy}</td><td className="text-center">{f.erqMedium}</td><td className="text-center">{f.erqHard}</td>
                  <td className="text-center">{f.erqKnowledge}</td><td className="text-center">{f.erqApplication}</td><td className="text-center">{f.erqUnderstand}</td>
                  <td className="text-center font-weight-bold">{f.totalQuestions}</td>
                  <td className="text-center">
                    <div className="admin-row-actions justify-content-center">
                      <Link href={"/admin/paper-formats/" + f.id + "/edit"} className="btn btn-sm btn-primary">Edit</Link>
                      <DeleteButton url={"/api/admin/paper-formats/" + f.id} confirmText={"Delete this paper format (" + f.grade.name + " · " + f.subject.name + " · v" + f.version + ")?"} />
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}
