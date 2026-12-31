/**
 * SBA Portal
 * /admin/paper-formats/[id]/edit — "Edit Paper Format" (live edit modal).
 */
import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/db";
import PaperFormatForm from "@/components/admin/PaperFormatForm";

export const dynamic = "force-dynamic";

export default async function EditPaperFormatPage({ params }: { params: Promise<{ id: string }> }) {
  const id = Number((await params).id);
  if (!Number.isInteger(id) || id <= 0) notFound();
  const [format, grades, subjects] = await Promise.all([
    prisma.paperFormat.findUnique({ where: { id } }),
    prisma.grade.findMany({ orderBy: { order: "asc" }, select: { id: true, name: true } }),
    prisma.subject.findMany({ orderBy: { name: "asc" }, select: { id: true, name: true } }),
  ]);
  if (!format) notFound();

  return (
    <>
      <div className="admin-page-head">
        <div>
          <h4>Edit Paper Format</h4>
          <p className="admin-page-sub">{format.paperType} · version {format.version} — totals are recalculated when you save.</p>
        </div>
        <Link href="/admin/paper-formats" className="btn btn-sm btn-outline-secondary"><i className="fas fa-arrow-left mr-1" /> Back</Link>
      </div>
      <PaperFormatForm
        grades={grades}
        subjects={subjects}
        format={{
          id: format.id, gradeId: format.gradeId, subjectId: format.subjectId, paperType: format.paperType,
          perMonthQs: format.perMonthQs,
          mcqEasy: format.mcqEasy, mcqMedium: format.mcqMedium, mcqHard: format.mcqHard,
          mcqKnowledge: format.mcqKnowledge, mcqApplication: format.mcqApplication, mcqUnderstand: format.mcqUnderstand,
          rrqEasy: format.rrqEasy, rrqMedium: format.rrqMedium, rrqHard: format.rrqHard,
          rrqKnowledge: format.rrqKnowledge, rrqApplication: format.rrqApplication, rrqUnderstand: format.rrqUnderstand,
          erqEasy: format.erqEasy, erqMedium: format.erqMedium, erqHard: format.erqHard,
          erqKnowledge: format.erqKnowledge, erqApplication: format.erqApplication, erqUnderstand: format.erqUnderstand,
          totalMarks: format.totalMarks,
        }}
      />
    </>
  );
}
