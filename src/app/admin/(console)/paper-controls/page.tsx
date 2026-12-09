/**
 * SBA Portal — Community Project
 * /admin/paper-controls — manage which paper types / grades / subjects
 * are enabled for generation.
 */
import { prisma } from "@/lib/db";
import PaperControlsManager from "@/components/admin/PaperControlsManager";

export default async function AdminPaperControlsPage() {
  const [grades, subjects, controls, anySchool] = await Promise.all([
    prisma.grade.findMany({ orderBy: { order: "asc" } }),
    prisma.subject.findMany({ orderBy: { name: "asc" } }),
    prisma.paperControl.findMany({ orderBy: { createdAt: "desc" } }),
    prisma.school.findFirst({ orderBy: { updatedAt: "desc" }, select: { currentAcademicYear: true } }),
  ]);

  return (
    <>
      <div className="mb-4">
        <h4 className="mb-1 font-weight-bold">Paper Generation Controls</h4>
        <p className="text-muted small mb-0">
          Enabled windows appear in every school's Generate Papers screen (and the login banner).
          Disable a window to pause generation — exactly like the original portal's admin-managed
          availability.
        </p>
      </div>

      <PaperControlsManager
        grades={grades.map((g) => ({ id: g.id, name: g.name }))}
        subjects={subjects.map((s) => ({ id: s.id, name: s.name }))}
        controls={controls.map((c) => ({
          id: c.id,
          paperType: c.paperType,
          semester: c.semester,
          academicYear: c.academicYear,
          gradeIds: JSON.parse(c.gradeIds) as number[],
          subjectIds: JSON.parse(c.subjectIds) as number[],
          zone: c.zone,
          isActive: c.isActive,
        }))}
        defaultYear={anySchool?.currentAcademicYear ?? "2026-27"}
      />
    </>
  );
}
