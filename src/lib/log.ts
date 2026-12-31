/**
 * SBA Portal
 * System activity log used by the admin "System Reports" screen and the
 * dashboard "Recent Activity" feed. Logging never breaks the main action.
 */
import { prisma } from "@/lib/db";

export interface LogEventInput {
  actionType: string;
  description: string;
  schoolId?: number | null;
  schoolName?: string | null;
  tehsilName?: string | null;
}

export async function logEvent(input: LogEventInput): Promise<void> {
  try {
    await prisma.systemLog.create({
      data: {
        actionType: input.actionType,
        description: input.description.slice(0, 500),
        schoolId: input.schoolId ?? null,
        schoolName: input.schoolName ?? null,
        tehsilName: input.tehsilName ?? null,
      },
    });
  } catch (error) {
    console.error("[SBA] system log failed:", error);
  }
}
