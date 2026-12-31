/**
 * SBA Portal
 * /admin/admin-paper-generator — "SBA – Paper Generator" (live Manage
 * Items → Create Paper).
 */
import { prisma } from "@/lib/db";
import AdminPaperGenerator from "@/components/admin/AdminPaperGenerator";

export const dynamic = "force-dynamic";

export default async function AdminPaperGeneratorPage() {
  const [grades, subjects, tehsils] = await Promise.all([
    prisma.grade.findMany({ orderBy: { order: "asc" }, select: { id: true, name: true } }),
    prisma.subject.findMany({ orderBy: { name: "asc" }, select: { id: true, name: true } }),
    prisma.tehsil.findMany({ orderBy: { name: "asc" }, include: { district: { select: { name: true } } } }),
  ]);

  return (
    <>
      <div className="admin-page-head">
        <div>
          <h4>SBA – Paper Generator</h4>
          <p className="admin-page-sub">Create Paper — generate a paper from the item bank for a tehsil, zone, grade and subject.</p>
        </div>
      </div>
      <AdminPaperGenerator
        grades={grades}
        subjects={subjects}
        tehsils={tehsils.map((t) => ({ id: t.id, name: t.name, districtName: t.district.name }))}
      />
    </>
  );
}
