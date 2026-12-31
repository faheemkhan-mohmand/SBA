/**
 * SBA Portal
 * /admin/subjects — "Subject Management" (live Setup → Manage Subjects).
 */
import { prisma } from "@/lib/db";
import SubjectsManager from "@/components/admin/SubjectsManager";

export const dynamic = "force-dynamic";

export default async function AdminSubjectsPage() {
  const subjects = await prisma.subject.findMany({
    orderBy: { name: "asc" },
    include: { _count: { select: { items: true } } },
  });

  return (
    <>
      <div className="admin-page-head">
        <div>
          <h4>Subject Management</h4>
          <p className="admin-page-sub">Subjects and their paper type (system-generated or manual).</p>
        </div>
      </div>
      <SubjectsManager
        subjects={subjects.map((s) => ({
          id: s.id,
          name: s.name,
          code: s.code,
          description: s.description,
          paperType: s.paperType,
          itemCount: s._count.items,
        }))}
      />
    </>
  );
}
