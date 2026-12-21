/**
 * SBA Portal — Community Project
 * /admin/blueprints — paper blueprint management (professional paper
 * structures used by the school paper generator).
 */
import { prisma } from "@/lib/db";
import { yearOptions } from "@/lib/years";
import BlueprintManager from "@/components/admin/BlueprintManager";

export default async function AdminBlueprintsPage() {
  const blueprints = await prisma.paperBlueprint.findMany({
    orderBy: [{ academicYear: "desc" }, { id: "desc" }],
  });

  // Year options: current school years present on the platform + defaults
  const schoolYears = await prisma.school.findMany({
    distinct: ["currentAcademicYear"],
    select: { currentAcademicYear: true },
  });
  const yearSet = new Set<string>(["2026-27", "2027-28"]);
  for (const s of schoolYears) yearSet.add(s.currentAcademicYear);
  for (const b of blueprints) yearSet.add(b.academicYear);
  for (const y of yearOptions("2026-27")) yearSet.add(y);
  const years = Array.from(yearSet).sort().reverse();

  return (
    <BlueprintManager
      blueprints={blueprints.map((b) => ({
        id: b.id,
        name: b.name,
        paperType: b.paperType,
        mcqCount: b.mcqCount,
        rrqCount: b.rrqCount,
        erqCount: b.erqCount,
        timeMinutes: b.timeMinutes,
        instructions: b.instructions,
        academicYear: b.academicYear,
        isActive: b.isActive,
      }))}
      years={years}
    />
  );
}
