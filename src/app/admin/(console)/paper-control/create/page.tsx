/**
 * SBA Portal
 * /admin/paper-control/create — "Create Paper Generation Control".
 */
import Link from "next/link";
import { prisma } from "@/lib/db";
import PaperControlForm from "@/components/admin/PaperControlForm";
import { getAcademicYears, getDefaultAcademicYear } from "@/lib/refdata";

export const dynamic = "force-dynamic";

export default async function CreatePaperControlPage() {
  const fallback = await getDefaultAcademicYear();
  const [grades, subjects, years] = await Promise.all([
    prisma.grade.findMany({ orderBy: { order: "asc" }, select: { id: true, name: true } }),
    prisma.subject.findMany({ orderBy: { name: "asc" }, select: { id: true, name: true } }),
    getAcademicYears(fallback),
  ]);
  return (
    <>
      <div className="admin-page-head">
        <div>
          <h4>Create Paper Generation Control</h4>
          <p className="admin-page-sub">Define who can generate which paper and when.</p>
        </div>
        <Link href="/admin/paper-control" className="btn btn-sm btn-outline-secondary"><i className="fas fa-arrow-left mr-1" /> Back</Link>
      </div>
      <PaperControlForm grades={grades} subjects={subjects} years={years} />
    </>
  );
}
