/**
 * SBA Portal
 * /admin/paper-formats/create — "Add New Format" (live Add New Format).
 */
import Link from "next/link";
import { prisma } from "@/lib/db";
import PaperFormatForm from "@/components/admin/PaperFormatForm";

export const dynamic = "force-dynamic";

export default async function CreatePaperFormatPage() {
  const [grades, subjects] = await Promise.all([
    prisma.grade.findMany({ orderBy: { order: "asc" }, select: { id: true, name: true } }),
    prisma.subject.findMany({ orderBy: { name: "asc" }, select: { id: true, name: true } }),
  ]);

  return (
    <>
      <div className="admin-page-head">
        <div>
          <h4>Add New Paper Format</h4>
          <p className="admin-page-sub">A new version is assigned automatically for the chosen grade, subject and type.</p>
        </div>
        <Link href="/admin/paper-formats" className="btn btn-sm btn-outline-secondary"><i className="fas fa-arrow-left mr-1" /> Back</Link>
      </div>
      <PaperFormatForm grades={grades} subjects={subjects} />
    </>
  );
}
