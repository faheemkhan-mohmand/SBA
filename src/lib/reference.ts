/**
 * SBA Portal
 * Reference data: grades (Grade-1…8), the standard SBA subject taxonomy and
 * default paper-generation windows. This is taxonomy/config data — NOT user
 * data. It is created at first-run /setup (and by the optional demo seed) so
 * the platform starts empty of schools and students while still being fully
 * usable.
 *
 * Subject taxonomy + grade bands mirror the live SBA portal (a Middle school
 * sees: Computer Education, English, General Knowledge, Mathematics, Science,
 * Urdu for its grades).
 */
import { prisma } from "@/lib/db";

export const GRADE_NAMES = [
  "Grade-1", "Grade-2", "Grade-3", "Grade-4",
  "Grade-5", "Grade-6", "Grade-7", "Grade-8",
];

/**
 * Standard SBA subjects and the grades they run for (order values).
 * hasUrdu marks subjects whose papers print in Urdu (Nastaliq).
 */
export const STANDARD_SUBJECTS: { name: string; hasUrdu: boolean; grades: number[] }[] = [
  { name: "English", hasUrdu: false, grades: [1, 2, 3, 4, 5, 6, 7, 8] },
  { name: "Urdu", hasUrdu: true, grades: [1, 2, 3, 4, 5, 6, 7, 8] },
  { name: "Mathematics", hasUrdu: false, grades: [1, 2, 3, 4, 5, 6, 7, 8] },
  { name: "General Knowledge", hasUrdu: true, grades: [1, 2, 3, 4, 5, 6, 7, 8] },
  { name: "Islamiat", hasUrdu: true, grades: [1, 2, 3, 4, 5] },
  { name: "Science", hasUrdu: false, grades: [4, 5, 6, 7, 8] },
  { name: "Computer Education", hasUrdu: false, grades: [6, 7, 8] },
];

/**
 * Grade order ranges per school level — same scoping the live portal applies
 * (a "Middle" school like GMS … only ever sees Grade-6…8 on its pages).
 */
export const LEVEL_GRADE_RANGES: Record<string, [number, number]> = {
  Primary: [1, 5],
  Middle: [6, 8],
  High: [6, 8],
};

/** Grade orders a school of the given level may use. */
export function gradeOrdersForLevel(level: string): number[] {
  const [from, to] = LEVEL_GRADE_RANGES[level] ?? [1, 8];
  const out: number[] = [];
  for (let i = from; i <= to; i++) out.push(i);
  return out;
}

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

  // Admin reference data: academic year label + the two zone year settings
  await prisma.academicYear.upsert({
    where: { label: academicYear },
    update: {},
    create: { label: academicYear },
  });
  for (const zone of ["Summer Zone", "Winter Zone"]) {
    await prisma.zoneSetting.upsert({
      where: { zone },
      update: {},
      create: { zone, currentAcademicYear: academicYear },
    });
  }
}
