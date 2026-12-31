/**
 * SBA Portal
 * /admin/paper-control/[id]/edit — "Edit Paper Generation Control".
 */
import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/db";
import PaperControlForm from "@/components/admin/PaperControlForm";
import { getAcademicYears, getDefaultAcademicYear, parseIdList } from "@/lib/refdata";
import { toDateTimeLocal } from "@/lib/format";

export const dynamic = "force-dynamic";

export default async function EditPaperControlPage({ params }: { params: Promise<{ id: string }> }) {
  const id = Number((await params).id);
  if (!Number.isInteger(id) || id <= 0) notFound();
  const fallback = await getDefaultAcademicYear();
  const [control, grades, subjects, years] = await Promise.all([
    prisma.paperControl.findUnique({ where: { id } }),
    prisma.grade.findMany({ orderBy: { order: "asc" }, select: { id: true, name: true } }),
    prisma.subject.findMany({ orderBy: { name: "asc" }, select: { id: true, name: true } }),
    getAcademicYears(fallback),
  ]);
  if (!control) notFound();

  return (
    <>
      <div className="admin-page-head">
        <div>
          <h4>Edit Paper Generation Control</h4>
          <p className="admin-page-sub">Changes apply to schools immediately.</p>
        </div>
        <Link href="/admin/paper-control" className="btn btn-sm btn-outline-secondary"><i className="fas fa-arrow-left mr-1" /> Back</Link>
      </div>
      <PaperControlForm
        grades={grades}
        subjects={subjects}
        years={years}
        control={{
          id: control.id,
          paperType: control.paperType,
          zone: control.zone,
          academicYear: control.academicYear,
          gradeIds: parseIdList(control.gradeIds),
          subjectIds: parseIdList(control.subjectIds),
          allowedMonths: control.allowedMonths ? control.allowedMonths.split(",").map((s) => s.trim()).filter(Boolean) : [],
          allowedSemesters: control.allowedSemesters ? control.allowedSemesters.split(",").map((s) => s.trim()).filter(Boolean) : [],
          isActive: control.isActive,
          startDatetime: toDateTimeLocal(control.scheduleStart),
          endDatetime: toDateTimeLocal(control.scheduleEnd),
        }}
      />
    </>
  );
}
