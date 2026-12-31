/**
 * SBA Portal
 * Deterministic date formatters shared by admin server pages
 * (UTC keeps server-rendered output stable across environments).
 */
function toDate(value: Date | string | null | undefined): Date | null {
  if (!value) return null;
  const d = typeof value === "string" ? new Date(value) : value;
  return Number.isNaN(d.getTime()) ? null : d;
}

/** "12 Apr 2026" */
export function formatDate(value: Date | string | null | undefined): string {
  const d = toDate(value);
  if (!d) return "—";
  return new Intl.DateTimeFormat("en-GB", { day: "2-digit", month: "short", year: "numeric", timeZone: "UTC" }).format(d);
}

/** "31 Dec 2026, 08:22 AM" */
export function formatDateTime(value: Date | string | null | undefined): string {
  const d = toDate(value);
  if (!d) return "—";
  const date = new Intl.DateTimeFormat("en-GB", { day: "2-digit", month: "short", year: "numeric", timeZone: "UTC" }).format(d);
  const time = new Intl.DateTimeFormat("en-US", { hour: "2-digit", minute: "2-digit", hour12: true, timeZone: "UTC" }).format(d);
  return date + ", " + time;
}

/** Value for <input type="datetime-local"> (UTC, minutes precision). */
export function toDateTimeLocal(value: Date | string | null | undefined): string {
  const d = toDate(value);
  if (!d) return "";
  return d.toISOString().slice(0, 16);
}
