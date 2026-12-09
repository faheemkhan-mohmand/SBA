/**
 * SBA Portal — Community Project
 * School-scoped helpers: resolve the current school record from the
 * session (tenancy anchor for every school-side query).
 */
import { prisma } from "@/lib/db";
import { getSession } from "@/lib/auth";
import type { School } from "@prisma/client";

/** Returns the signed-in school, or null (no session / school gone). */
export async function getSessionSchool(): Promise<School | null> {
  const session = await getSession();
  if (!session) return null;
  return prisma.school.findUnique({ where: { id: session.schoolId } });
}
