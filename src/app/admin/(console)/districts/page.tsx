/**
 * SBA Portal
 * /admin/districts — "District Management" (live Setup → Manage Districts).
 */
import { prisma } from "@/lib/db";
import DistrictsManager from "@/components/admin/DistrictsManager";
import { formatDate } from "@/lib/format";

export const dynamic = "force-dynamic";

export default async function AdminDistrictsPage() {
  const districts = await prisma.district.findMany({
    orderBy: { name: "asc" },
    include: { _count: { select: { tehsils: true, schools: true } } },
  });

  return (
    <>
      <div className="admin-page-head">
        <div>
          <h4>District Management</h4>
          <p className="admin-page-sub">Districts are used by schools, tehsils, roles and reports.</p>
        </div>
      </div>
      <DistrictsManager
        districts={districts.map((d) => ({
          id: d.id,
          name: d.name,
          createdAt: formatDate(d.createdAt),
          tehsilCount: d._count.tehsils,
          schoolCount: d._count.schools,
        }))}
      />
    </>
  );
}
