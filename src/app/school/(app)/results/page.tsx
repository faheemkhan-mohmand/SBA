/**
 * SBA Portal — Community Project
 * /school/results — Add Student Result page.
 */
import { redirect } from "next/navigation";
import { prisma } from "@/lib/db";
import { getSession } from "@/lib/auth";
import ResultsEntry from "@/components/ResultsEntry";

const MONTHS = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

export default async function ResultsPage() {
  const session = await getSession();
  if (!session) redirect("/school/login");

  const [grades, subjects] = await Promise.all([
    prisma.grade.findMany({ orderBy: { order: "asc" } }),
    prisma.subject.findMany({ orderBy: { id: "asc" } }),
  ]);

  return (
    <ResultsEntry
      grades={grades.map((g) => ({ id: g.id, name: g.name }))}
      subjects={subjects.map((s) => ({ id: s.id, name: s.name }))}
      months={MONTHS}
    />
  );
}
