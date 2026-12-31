/**
 * SBA Portal
 * Admin reference-data helpers: academic years, zone year settings and
 * validation for the YYYY-YY year labels used across the portal.
 */
import { prisma } from "@/lib/db";
import { ZONES } from "@/lib/constants";

export const YEAR_RE = /^\d{4}-\d{2}$/;

/** True when label matches YYYY-YY and the two-digit suffix is consecutive (2026-27). */
export function isValidYearLabel(label: string): boolean {
  if (!YEAR_RE.test(label)) return false;
  const start = Number(label.slice(0, 4));
  const end = Number(label.slice(5));
  return end === (start + 1) % 100;
}

/** 2026-27 → 2025-26 */
export function previousYearLabel(label: string): string | null {
  if (!YEAR_RE.test(label)) return null;
  const start = Number(label.slice(0, 4));
  return start + "-" + String(start % 100).padStart(2, "0");
}

/** 2026-27 → 2027-28 */
export function nextYearLabel(label: string): string | null {
  if (!YEAR_RE.test(label)) return null;
  const start = Number(label.slice(0, 4));
  return (start + 1) + "-" + String((start + 2) % 100).padStart(2, "0");
}

/** Make sure the two zone rows and the fallback academic year exist. */
export async function ensureZoneSettings(fallbackYear: string): Promise<void> {
  for (const zone of ZONES) {
    await prisma.zoneSetting.upsert({
      where: { zone },
      update: {},
      create: { zone, currentAcademicYear: fallbackYear },
    });
  }
  await prisma.academicYear.upsert({
    where: { label: fallbackYear },
    update: {},
    create: { label: fallbackYear },
  });
}

/** Academic years newest-first (always includes the fallback year if given). */
export async function getAcademicYears(fallbackYear?: string | null): Promise<string[]> {
  const [rows, zones] = await Promise.all([
    prisma.academicYear.findMany({ orderBy: { label: "desc" }, select: { label: true } }),
    prisma.zoneSetting.findMany({ select: { currentAcademicYear: true, promotionYear: true } }),
  ]);
  const set = new Set<string>(rows.map((r) => r.label));
  if (fallbackYear) set.add(fallbackYear);
  for (const z of zones) {
    if (z.currentAcademicYear) set.add(z.currentAcademicYear);
    if (z.promotionYear) set.add(z.promotionYear);
  }
  if (set.size === 0) {
    set.add("2026-27");
    set.add("2025-26");
  }
  return Array.from(set).sort().reverse();
}

/** Academic year that should be pre-selected on admin screens. */
export async function getDefaultAcademicYear(): Promise<string> {
  const [setting, year, school] = await Promise.all([
    prisma.zoneSetting.findFirst({ orderBy: { updatedAt: "desc" } }),
    prisma.academicYear.findFirst({ orderBy: { label: "desc" } }),
    prisma.school.findFirst({ orderBy: { updatedAt: "desc" }, select: { currentAcademicYear: true } }),
  ]);
  return setting?.currentAcademicYear ?? school?.currentAcademicYear ?? year?.label ?? "2026-27";
}

/** Safe JSON number-array parser (legacy rows may be plain ids). */
export function parseIdList(raw: string | null | undefined): number[] {
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) return parsed.map(Number).filter((n) => Number.isInteger(n) && n > 0);
  } catch {
    /* fall through */
  }
  return raw.split(",").map((s) => Number(s.trim())).filter((n) => Number.isInteger(n) && n > 0);
}
