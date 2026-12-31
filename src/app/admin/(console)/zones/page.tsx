/**
 * SBA Portal
 * /admin/zones — "Academic Years & Zones" (live Setup → Academic Years & Zones).
 */
import { prisma } from "@/lib/db";
import ZonesManager from "@/components/admin/ZonesManager";
import { ZONES } from "@/lib/constants";
import { ensureZoneSettings, getAcademicYears, getDefaultAcademicYear, previousYearLabel } from "@/lib/refdata";
import { formatDateTime } from "@/lib/format";

export const dynamic = "force-dynamic";

export default async function AdminZonesPage() {
  const fallback = await getDefaultAcademicYear();
  await ensureZoneSettings(fallback);
  const [settings, years] = await Promise.all([
    prisma.zoneSetting.findMany(),
    getAcademicYears(fallback),
  ]);
  const byZone = new Map(settings.map((s) => [s.zone, s]));
  const yearSet = new Set(years);

  return (
    <>
      <div className="admin-page-head">
        <div>
          <h4>Academic Years &amp; Zones</h4>
          <p className="admin-page-sub">Each zone advances independently; promotion opens for the preceding year.</p>
        </div>
      </div>
      <ZonesManager
        years={years}
        zones={ZONES.map((zone) => {
          const s = byZone.get(zone);
          const current = s?.currentAcademicYear ?? fallback;
          const prev = previousYearLabel(current);
          return {
            zone,
            currentAcademicYear: current,
            promotionYear: s ? s.promotionYear : prev && yearSet.has(prev) ? prev : null,
            updatedBy: s?.updatedBy ?? null,
            updatedAt: s ? formatDateTime(s.updatedAt) : "—",
          };
        })}
      />
    </>
  );
}
