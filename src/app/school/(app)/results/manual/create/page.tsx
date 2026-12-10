/**
 * SBA Portal — Community Project
 * /school/results/manual/create — Add Manual Results page.
 */
import { redirect } from "next/navigation";
import { prisma } from "@/lib/db";
import { getSession } from "@/lib/auth";
import ManualResultsForm from "@/components/ManualResultsForm";
import { gradeOrdersForLevel } from "@/lib/reference";

const MONTHS = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

export default async function ManualResultsCreatePage() {
  const session = await getSession();
  if (!session) redirect("/school/login");

  const [school, allGrades, subjects] = await Promise.all([
    prisma.school.findUnique({ where: { id: session.schoolId } }),
    prisma.grade.findMany({ orderBy: { order: "asc" } }),
    prisma.subject.findMany({ orderBy: { id: "asc" } }),
  ]);
  if (!school) redirect("/school/login");

  // Live-portal behaviour: a school only sees the grades of its level
  const schoolOrders = new Set(gradeOrdersForLevel(school.level));
  const grades = allGrades.filter((g) => schoolOrders.has(g.order));

  return (
    <ManualResultsForm
      grades={grades.map((g) => ({ id: g.id, name: g.name }))}
      subjects={subjects.map((s) => ({ id: s.id, name: s.name }))}
      months={MONTHS}
    />
  );
}
