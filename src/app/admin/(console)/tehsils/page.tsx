/**
 * SBA Portal
 * /admin/tehsils — "Tehsil Management" (live Setup → Manage Tehsils).
 */
import { prisma } from "@/lib/db";
import TehsilsManager from "@/components/admin/TehsilsManager";
import { formatDate } from "@/lib/format";

export const dynamic = "force-dynamic";

export default async function AdminTehsilsPage() {
  const [tehsils, districts] = await Promise.all([
    prisma.tehsil.findMany({ orderBy: [{ districtId: "asc" }, { name: "asc" }], include: { district: { select: { name: true } } } }),
    prisma.district.findMany({ orderBy: { name: "asc" }, select: { id: true, name: true } }),
  ]);

  return (
    <>
      <div className="admin-page-head">
        <div>
          <h4>Tehsil Management</h4>
          <p className="admin-page-sub">Each tehsil belongs to one district and is used when registering schools.</p>
        </div>
      </div>
      <TehsilsManager
        districts={districts}
        tehsils={tehsils.map((t) => ({
          id: t.id,
          name: t.name,
          districtId: t.districtId,
          districtName: t.district.name,
          createdAt: formatDate(t.createdAt),
        }))}
      />
    </>
  );
}
