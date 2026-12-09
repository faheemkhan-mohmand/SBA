/**
 * SBA Portal — Community Project
 * /school/paper-generator — SBA Paper Generator page.
 */
import { redirect } from "next/navigation";
import { prisma } from "@/lib/db";
import { getSession } from "@/lib/auth";
import PaperGenerator, { type Control } from "@/components/PaperGenerator";

const MONTHS = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

export default async function PaperGeneratorPage() {
  const session = await getSession();
  if (!session) redirect("/school/login");

  const [school, grades, subjects, controlsRaw] = await Promise.all([
    prisma.school.findUnique({ where: { id: session.schoolId } }),
    prisma.grade.findMany({ orderBy: { order: "asc" } }),
    prisma.subject.findMany({ orderBy: { id: "asc" } }),
    prisma.paperControl.findMany({ where: { isActive: true } }),
  ]);

  const controls: Control[] = controlsRaw.map((c) => ({
    paper_type: c.paperType,
    semester: c.semester,
    grade_ids: JSON.parse(c.gradeIds) as number[],
    subject_ids: JSON.parse(c.subjectIds) as number[],
  }));

  return (
    <PaperGenerator
      grades={grades.map((g) => ({ id: g.id, name: g.name }))}
      subjects={subjects.map((s) => ({ id: s.id, name: s.name, hasUrdu: s.hasUrdu }))}
      controls={controls}
      tehsilName={school?.tehsil ?? "—"}
      schoolName={school?.name ?? "School"}
      months={MONTHS}
    />
  );
}
