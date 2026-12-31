/**
 * SBA Portal
 * Shared schema + conversion for "Paper Permissions" (PaperControl).
 * Mirrors the live control form: enabled switch, zone, paper type,
 * allowed months, allowed semesters, grades, subjects and a schedule window.
 */
import { z } from "zod";
import { MONTHS, SEMESTER_NAMES, ZONES } from "@/lib/constants";

export const paperControlSchema = z.object({
  paperType: z.enum(["formative", "semester"]),
  zone: z.enum(ZONES),
  academicYear: z.string().trim().regex(/^\d{4}-\d{2}$/, "Use the YYYY-YY format"),
  gradeIds: z.array(z.coerce.number().int().positive()).min(1, "Select at least one grade"),
  subjectIds: z.array(z.coerce.number().int().positive()).min(1, "Select at least one subject"),
  allowedMonths: z.array(z.enum(MONTHS)).default([]),
  allowedSemesters: z.array(z.enum(SEMESTER_NAMES)).default([]),
  isActive: z.boolean().default(true),
  startDatetime: z.string().trim().optional().or(z.literal("")),
  endDatetime: z.string().trim().optional().or(z.literal("")),
});

export type PaperControlInput = z.infer<typeof paperControlSchema>;

export type PaperControlDb = {
  paperType: string;
  semester: number | null;
  gradeIds: string;
  subjectIds: string;
  zone: string;
  allowedMonths: string;
  allowedSemesters: string;
  scheduleStart: Date | null;
  scheduleEnd: Date | null;
  academicYear: string;
  isActive: boolean;
};

/** Convert validated input to DB columns; throws Error with a user-facing message. */
export function paperControlToDb(d: PaperControlInput): PaperControlDb {
  const hasStart = Boolean(d.startDatetime);
  const hasEnd = Boolean(d.endDatetime);
  if (hasStart !== hasEnd) throw new Error("Provide both the schedule start and end date/time (or leave both empty).");
  let scheduleStart: Date | null = null;
  let scheduleEnd: Date | null = null;
  if (hasStart && hasEnd) {
    scheduleStart = new Date(d.startDatetime as string);
    scheduleEnd = new Date(d.endDatetime as string);
    if (Number.isNaN(scheduleStart.getTime()) || Number.isNaN(scheduleEnd.getTime())) {
      throw new Error("Enter valid schedule start and end date/times.");
    }
    if (scheduleEnd.getTime() <= scheduleStart.getTime()) {
      throw new Error("The schedule end must be after the schedule start.");
    }
  }
  // Legacy semester column drives the school generator: Fall = Semester 2, Spring = Semester 1
  let semester: number | null = null;
  if (d.paperType === "semester" && d.allowedSemesters.length === 1) {
    semester = d.allowedSemesters[0] === "Fall" ? 2 : 1;
  }
  return {
    paperType: d.paperType,
    semester,
    gradeIds: JSON.stringify(d.gradeIds),
    subjectIds: JSON.stringify(d.subjectIds),
    zone: d.zone,
    allowedMonths: d.allowedMonths.join(","),
    allowedSemesters: d.allowedSemesters.join(","),
    scheduleStart,
    scheduleEnd,
    academicYear: d.academicYear,
    isActive: d.isActive,
  };
}

/** "27 Dec 2026 02:30 PM" (en-GB, UTC-stable for server rendering). */
export function formatScheduleDate(d: Date | null | undefined): string {
  if (!d) return "";
  return new Intl.DateTimeFormat("en-GB", {
    day: "2-digit", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit", hour12: true, timeZone: "UTC",
  }).format(d).replace(",", "");
}

/** Format the schedule window column exactly like the live table. */
export function formatScheduleWindow(start: Date | null, end: Date | null): string {
  if (!start && !end) return "—";
  if (start && end) return formatScheduleDate(start) + " to " + formatScheduleDate(end);
  return formatScheduleDate(start || end);
}
