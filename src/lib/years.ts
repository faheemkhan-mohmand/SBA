/**
 * SBA Portal — Community Project
 * Academic-year helpers. The working year is per-school
 * (School.currentAcademicYear, admin-controlled) — never hardcoded.
 */

export function yearParts(year: string): [number, number] {
  const [a, b] = year.split("-").map(Number);
  if (!a || !b) throw new Error(`Invalid academic year: ${year}`);
  return [a, b];
}

export function nextYear(year: string): string {
  const [a, b] = yearParts(year);
  return `${a + 1}-${String(b + 1).padStart(2, "0")}`;
}

export function prevYear(year: string): string {
  const [a, b] = yearParts(year);
  return `${a - 1}-${String(b - 1).padStart(2, "0")}`;
}

/** Selectable options: previous, current and next academic year. */
export function yearOptions(current: string): string[] {
  return [prevYear(current), current, nextYear(current)];
}
