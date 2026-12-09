/**
 * SBA Portal — Community Project
 * Reference data: grades (Grade-1…8), standard SBA subjects and default
 * paper-generation windows. This is taxonomy/config data — NOT user data.
 * It is created at first-run /setup (and by the optional demo seed) so the
 * platform starts empty of schools, students and item-bank content while
 * still being fully usable.
 */
import { prisma } from "@/lib/db";

export const GRADE_NAMES = [
  "Grade-1", "Grade-2", "Grade-3", "Grade-4",
  "Grade-5", "Grade-6", "Grade-7", "Grade-8",
];

/** name, hasUrdu, grade orders */
export const STANDARD_SUBJECTS: { name: string; hasUrdu: boolean; grades: number[] }[] = [
  { name: "English", hasUrdu: false, grades: [1, 2, 3, 4, 5, 6, 7, 8] },
  { name: "Urdu", hasUrdu: true, grades: [1, 2, 3, 4, 5, 6, 7, 8] },
  { name: "Mathematics", hasUrdu: false, grades: [1, 2, 3, 4, 5, 6, 7, 8] },
  { name: "Islamiat", hasUrdu: true, grades: [1, 2, 3, 4, 5, 6, 7, 8] },
  { name: "G-Science", hasUrdu: false, grades: [4, 5, 6, 7, 8] },
  { name: "Social Studies", hasUrdu: false, grades: [4, 5, 6, 7, 8] },
];

/**
 * Idempotently create grades, subjects and default paper controls.
 * Safe to call repeatedly (used by /setup and the optional demo seed).
 */
export async function ensureReferenceData(academicYear: string): Promise<void> {
  // Grades
  for (let i = 0; i < GRADE_NAMES.length; i++) {
    await prisma.grade.upsert({
      where: { name: GRADE_NAMES[i] },
      update: { order: i + 1 },
      create: { name: GRADE_NAMES[i], order: i + 1 },
    });
  }
  const grades = await prisma.grade.findMany();
  const gradeIdByOrder = new Map(grades.map((g) => [g.order, g.id]));

  // Subjects + grade links
  for (const s of STANDARD_SUBJECTS) {
    const subject = await prisma.subject.upsert({
      where: { name: s.name },
      update: { hasUrdu: s.hasUrdu },
      create: { name: s.name, hasUrdu: s.hasUrdu },
    });
    for (const order of s.grades) {
      const gid = gradeIdByOrder.get(order);
      if (!gid) continue;
      const exists = await prisma.subjectGrade.findFirst({
        where: { subjectId: subject.id, gradeId: gid },
      });
      if (!exists) {
        await prisma.subjectGrade.create({ data: { subjectId: subject.id, gradeId: gid } });
      }
    }
  }

  // Default paper-generation windows: formative + semester for all
  // grades/subjects (admin can narrow these later in the console).
  const allGradeIds = grades.map((g) => g.id);
  const allSubjectIds = (await prisma.subject.findMany()).map((s) => s.id);
  for (const paperType of ["formative", "semester"]) {
    const existing = await prisma.paperControl.findFirst({
      where: { paperType, academicYear },
    });
    if (existing) {
      await prisma.paperControl.update({
        where: { id: existing.id },
        data: {
          gradeIds: JSON.stringify(allGradeIds),
          subjectIds: JSON.stringify(allSubjectIds),
        },
      });
    } else {
      await prisma.paperControl.create({
        data: {
          paperType,
          gradeIds: JSON.stringify(allGradeIds),
          subjectIds: JSON.stringify(allSubjectIds),
          academicYear,
        },
      });
    }
  }
}
