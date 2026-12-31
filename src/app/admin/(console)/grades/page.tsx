/**
 * SBA Portal
 * /admin/grades — "Grade Management" (live Setup → Manage Grades).
 */
import { prisma } from "@/lib/db";
import GradesManager from "@/components/admin/GradesManager";

export const dynamic = "force-dynamic";

export default async function AdminGradesPage() {
  const grades = await prisma.grade.findMany({
    orderBy: { order: "asc" },
    include: { _count: { select: { students: true } } },
  });

  return (
    <>
      <div className="admin-page-head">
        <div>
          <h4>Grade Management</h4>
          <p className="admin-page-sub">Grade levels available across the portal, in display order.</p>
        </div>
      </div>
      <GradesManager
        grades={grades.map((g) => ({
          id: g.id,
          name: g.name,
          order: g.order,
          studentCount: g._count.students,
        }))}
      />
    </>
  );
}
