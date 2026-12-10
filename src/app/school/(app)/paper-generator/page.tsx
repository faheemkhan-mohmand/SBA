/**
 * SBA Portal — Community Project
 * /school/paper-generator — SBA Paper Generator page. Grades are scoped to
 * the school's level exactly like the live portal (a Middle school only
 * sees Grade-6…8).
 */
import { redirect } from "next/navigation";
import { prisma } from "@/lib/db";
import { getSession } from "@/lib/auth";
import PaperGenerator, { type Control } from "@/components/PaperGenerator";
import { gradeOrdersForLevel } from "@/lib/reference";

const MONTHS = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

export default async function PaperGeneratorPage() {
  const session = await getSession();
  if (!session) redirect("/school/login");

  const [school, allGrades, subjects, subjectGrades, controlsRaw] = await Promise.all([
    prisma.school.findUnique({ where: { id: session.schoolId } }),
    prisma.grade.findMany({ orderBy: { order: "asc" } }),
    prisma.subject.findMany({ orderBy: { id: "asc" } }),
    prisma.subjectGrade.findMany(),
    prisma.paperControl.findMany({ where: { isActive: true } }),
  ]);
  if (!school) redirect("/school/login");

  // Level-based scoping (live-portal behaviour)
  const orders = new Set(gradeOrdersForLevel(school.level));
  const grades = allGrades.filter((g) => orders.has(g.order));

  // Subject → grades map so the client can filter subjects by the chosen
  // grade, exactly like the live portal (Grade-6 offers its subjects only).
  const gradeIdsBySubject = new Map<number, number[]>();
  for (const link of subjectGrades) {
    gradeIdsBySubject.set(
      link.subjectId,
      [...(gradeIdsBySubject.get(link.subjectId) ?? []), link.gradeId]
    );
  }

  const controls: Control[] = controlsRaw.map((c) => ({
    paper_type: c.paperType,
    semester: c.semester,
    grade_ids: JSON.parse(c.gradeIds) as number[],
    subject_ids: JSON.parse(c.subjectIds) as number[],
  }));

  return (
    <PaperGenerator
      grades={grades.map((g) => ({ id: g.id, name: g.name }))}
      subjects={subjects.map((s) => ({
        id: s.id,
        name: s.name,
        hasUrdu: s.hasUrdu,
        gradeIds: gradeIdsBySubject.get(s.id) ?? [],
      }))}
      controls={controls}
      tehsilName={school.tehsil}
      schoolName={school.name}
      months={MONTHS}
    />
  );
}
