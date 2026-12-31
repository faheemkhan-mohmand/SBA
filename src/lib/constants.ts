/**
 * SBA Portal
 * Shared option lists for the admin console (mirroring the live portal).
 */
export const ZONES = ["Summer Zone", "Winter Zone"] as const;

export const MONTHS = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
] as const;

export const SCHOOL_TYPES = ["E&SED", "MAEF", "ESEF", "Double Shift", "Outsourced"] as const;
export const SCHOOL_LEVELS = ["Primary", "Middle", "High", "Higher Secondary"] as const;
export const SCHOOL_GENDERS = ["Male", "Female"] as const;

export const PAPER_TYPES = ["formative", "semester"] as const;
export const SEMESTER_NAMES = ["Fall", "Spring"] as const;

export const ITEM_TYPES = ["MCQ", "RRQ", "ERQ"] as const;
export const DIFFICULTIES = ["easy", "medium", "hard"] as const;
export const CATEGORIES = ["Knowledge", "application", "understand"] as const;

export const ALERT_TYPES = [
  { value: "success", label: "Access open (Success)" },
  { value: "info", label: "Information (Info)" },
  { value: "warning", label: "Attention (Warning)" },
  { value: "danger", label: "Login restricted (Danger)" },
] as const;

export const ALERT_STATUSES = ["active", "inactive"] as const;

/** Roles available to district / department managers (exact live list + labels). */
export const MANAGER_ROLES = [
  { value: "district_manager", label: "District Manager" },
  { value: "maef_district_manager", label: "MAEF District Manager" },
  { value: "esef_district_manager", label: "ESEF District Manager" },
  { value: "outsource_district_manager", label: "Outsourced District Manager" },
  { value: "esef_admin", label: "ESEF Admin" },
  { value: "maef_admin", label: "MAEF Admin" },
  { value: "outsource_admin", label: "Outsourced Admin" },
  { value: "dcte", label: "DCTE" },
  { value: "directorate", label: "Directorate" },
] as const;

/** Roles that are tied to a district (district is required for these). */
export const DISTRICT_SCOPED_ROLES = [
  "district_manager",
  "maef_district_manager",
  "esef_district_manager",
  "outsource_district_manager",
] as const;

export function roleLabel(value: string): string {
  return MANAGER_ROLES.find((r) => r.value === value)?.label ?? value;
}

export function alertTypeLabel(value: string): string {
  return ALERT_TYPES.find((t) => t.value === value)?.label ?? value;
}

export const LOG_ACTIONS = [
  { value: "login", label: "Login" },
  { value: "generate_paper", label: "Generated Paper" },
  { value: "student_promotion", label: "Student promotion" },
  { value: "promotion_undo", label: "Promotion undone" },
  { value: "school_registered", label: "School registered" },
  { value: "results_recorded", label: "Results recorded" },
] as const;

export function logActionLabel(value: string): string {
  return LOG_ACTIONS.find((a) => a.value === value)?.label ?? value;
}

export function paperTypeLabel(value: string): string {
  return value === "formative" ? "Formative" : "Semester";
}

export function semesterName(no: number): string {
  return no === 2 ? "Fall" : "Spring";
}
