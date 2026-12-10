/**
 * SBA Portal — Community Project
 * /school/students/create — Add New Student page (exact replica).
 */
import { redirect } from "next/navigation";
import { gradeOrdersForLevel } from "@/lib/reference";
import { prisma } from "@/lib/db";
import { getSession } from "@/lib/auth";
import StudentCreateForm from "@/components/StudentCreateForm";
import { yearOptions } from "@/lib/years";

export default async function StudentsCreatePage() {
  const session = await getSession();
  if (!session) redirect("/school/login");

  const school = await prisma.school.findUnique({ where: { id: session.schoolId } });
  if (!school) redirect("/school/login");
  const schoolOrders = new Set(gradeOrdersForLevel(school.level));
  const grades = (
    await prisma.grade.findMany({ orderBy: { order: "asc" } })
  ).filter((g) => schoolOrders.has(g.order));
  const years = yearOptions(school.currentAcademicYear);

  return (
    <section className="section">
      <div className="page-header p-2">
        <h4 className="page-title font-weight-bold">Add New Student</h4>
      </div>

      <StudentCreateForm
        grades={grades.map((g) => ({ id: g.id, name: g.name }))}
        years={years}
        defaultYear={school.currentAcademicYear}
        emisCode={session.emisCode}
      />
    </section>
  );
}
