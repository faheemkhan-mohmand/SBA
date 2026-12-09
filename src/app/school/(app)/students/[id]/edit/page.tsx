/**
 * SBA Portal — Community Project
 * /school/students/[id]/edit — Edit Student page.
 */
import { notFound, redirect } from "next/navigation";
import { prisma } from "@/lib/db";
import { getSession } from "@/lib/auth";
import StudentEditForm from "@/components/StudentEditForm";

export default async function StudentEditPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const session = await getSession();
  if (!session) redirect("/school/login");

  const { id } = await params;
  const studentId = Number(id);
  if (!Number.isInteger(studentId)) notFound();

  const [student, grades] = await Promise.all([
    prisma.student.findFirst({
      where: { id: studentId, schoolId: session.schoolId },
    }),
    prisma.grade.findMany({ orderBy: { order: "asc" } }),
  ]);
  if (!student) notFound();

  return (
    <section className="section">
      <div className="page-header p-2">
        <h4 className="page-title font-weight-bold">Edit Student</h4>
      </div>

      <div className="row">
        <div className="col-lg-8">
          <StudentEditForm
            student={{
              id: student.id,
              studentName: student.studentName,
              fatherName: student.fatherName,
              academicYear: student.academicYear,
              gradeId: student.gradeId,
              section: student.section,
              gender: student.gender,
              dateOfBirth: student.dateOfBirth
                ? student.dateOfBirth.toISOString().slice(0, 10)
                : null,
              bForm: student.bForm,
            }}
            grades={grades.map((g) => ({ id: g.id, name: g.name }))}
            years={["2025-26", "2026-27"]}
          />
        </div>
      </div>
    </section>
  );
}
