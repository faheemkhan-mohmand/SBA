/**
 * SBA Portal — Community Project
 * /school/promotions — Promote Students page.
 */
import { redirect } from "next/navigation";
import { prisma } from "@/lib/db";
import { getSession } from "@/lib/auth";
import PromotionsTable from "@/components/PromotionsTable";

export default async function PromotionsPage({
  searchParams,
}: {
  searchParams: Promise<{ grade_id?: string; section?: string; result_status?: string }>;
}) {
  const session = await getSession();
  if (!session) redirect("/school/login");

  const sp = await searchParams;
  const gradeId = sp.grade_id ? Number(sp.grade_id) : undefined;
  const section = sp.section || undefined;
  const resultStatus = sp.result_status || undefined;

  const school = await prisma.school.findUnique({ where: { id: session.schoolId } });
  if (!school) redirect("/school/login");
  const year = school.currentAcademicYear;

  const students = await prisma.student.findMany({
    where: {
      schoolId: session.schoolId,
      academicYear: year,
      status: "active",
      ...(gradeId ? { gradeId } : {}),
      ...(section ? { section } : {}),
    },
    include: { grade: true, results: { select: { id: true } } },
    orderBy: [{ gradeId: "asc" }, { id: "asc" }],
  });

  const filtered = students.filter((s) => {
    if (resultStatus === "with") return s.results.length > 0;
    if (resultStatus === "without") return s.results.length === 0;
    return true;
  });

  const [grades, batches] = await Promise.all([
    prisma.grade.findMany({ orderBy: { order: "asc" } }),
    prisma.promotionBatch.findMany({
      where: { schoolId: session.schoolId },
      orderBy: { createdAt: "desc" },
      take: 12,
    }),
  ]);

  const sections = [
    ...new Set(
      students.map((s) => s.section).filter((s): s is string => Boolean(s))
    ),
  ].sort();

  const batchRows = await Promise.all(
    batches.map(async (b) => {
      const ids = JSON.parse(b.studentIds) as number[];
      const [from, to] = await Promise.all([
        prisma.grade.findUnique({ where: { id: b.fromGradeId } }),
        prisma.grade.findUnique({ where: { id: b.toGradeId } }),
      ]);
      return {
        id: b.id,
        count: ids.length,
        fromGrade: from?.name ?? "—",
        toGrade: to?.name ?? "—",
        fromYear: b.fromYear,
        toYear: b.toYear,
        createdAt: b.createdAt.toISOString(),
      };
    })
  );

  return (
    <PromotionsTable
      students={filtered.map((s) => ({
        id: s.id,
        roll: s.studentCode.split("-").pop() ?? "—",
        studentName: s.studentName,
        fatherName: s.fatherName,
        gradeName: s.grade.name,
        gradeId: s.gradeId,
        section: s.section,
        status: s.status,
        resultsCount: s.results.length,
      }))}
      batches={batchRows}
      grades={grades.map((g) => ({ id: g.id, name: g.name }))}
      year={year}
      gradeId={sp.grade_id ?? ""}
      section={sp.section ?? ""}
      resultStatus={sp.result_status ?? ""}
      sections={sections}
    />
  );
}
