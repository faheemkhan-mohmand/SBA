/**
 * SBA Portal — Community Project
 * /school/promotions — Promote Students page. Exact replica of the live
 * portal flow: the list shows students of the PREVIOUS academic year (the
 * promotion source), with per-row Promote / Archive actions and Undo for
 * already-processed batches.
 */
import { redirect } from "next/navigation";
import { prisma } from "@/lib/db";
import { getSession } from "@/lib/auth";
import PromotionsTable from "@/components/PromotionsTable";
import { gradeOrdersForLevel } from "@/lib/reference";
import { prevYear } from "@/lib/years";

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

  const sourceYear = prevYear(school.currentAcademicYear);
  const targetYear = school.currentAcademicYear;

  // All source-year students (any status) — active ones are still eligible,
  // promoted/archived ones show their state + undo.
  const students = await prisma.student.findMany({
    where: {
      schoolId: session.schoolId,
      academicYear: sourceYear,
      ...(gradeId ? { gradeId } : {}),
      ...(section ? { section } : {}),
    },
    include: { grade: true, results: { select: { id: true } } },
    orderBy: [{ gradeId: "asc" }, { id: "asc" }],
  });

  const filtered = students.filter((s) => {
    if (resultStatus === "with_results") return s.results.length > 0;
    if (resultStatus === "without_results") return s.results.length === 0;
    return true;
  });

  const [allGrades, batches] = await Promise.all([
    prisma.grade.findMany({ orderBy: { order: "asc" } }),
    prisma.promotionBatch.findMany({
      where: { schoolId: session.schoolId },
      orderBy: { createdAt: "desc" },
      take: 12,
    }),
  ]);

  const schoolOrders = new Set(gradeOrdersForLevel(school.level));
  const grades = allGrades.filter((g) => schoolOrders.has(g.order));

  const sections = [
    ...new Set(
      students.map((s) => s.section).filter((s): s is string => Boolean(s))
    ),
  ].sort();

  // Batch that processed each student (for per-row undo), newest first wins
  const batchByStudent = new Map<number, { id: number; fromGrade: string; toGrade: string; fromYear: string; toYear: string; createdAt: string }>();
  const batchRows = await Promise.all(
    batches.map(async (b) => {
      const [from, to] = await Promise.all([
        prisma.grade.findUnique({ where: { id: b.fromGradeId } }),
        prisma.grade.findUnique({ where: { id: b.toGradeId } }),
      ]);
      return {
        id: b.id,
        count: (JSON.parse(b.studentIds) as number[]).length,
        fromGrade: from?.name ?? "—",
        toGrade: to?.name ?? "—",
        fromYear: b.fromYear,
        toYear: b.toYear,
        createdAt: b.createdAt.toISOString(),
      };
    })
  );
  for (const b of batches) {
    const row = batchRows.find((r) => r.id === b.id);
    if (!row) continue;
    for (const sid of JSON.parse(b.studentIds) as number[]) {
      batchByStudent.set(sid, row);
    }
  }

  // Live-portal stat cards
  const total = students.length;
  const eligible = students.filter((s) => s.status === "active").length;
  const withoutResults = students.filter(
    (s) => s.status === "active" && s.results.length === 0
  ).length;
  const alreadyPromoted = students.filter((s) => s.status !== "active").length;

  return (
    <PromotionsTable
      students={filtered.map((s) => {
        const batch = batchByStudent.get(s.id);
        return {
          id: s.id,
          roll: s.studentCode.split("-").pop() ?? "—",
          studentCode: s.studentCode,
          studentName: s.studentName,
          fatherName: s.fatherName,
          gradeName: s.grade.name,
          gradeId: s.gradeId,
          nextGradeName:
            allGrades.find((g) => g.order === s.grade.order + 1)?.name ?? s.grade.name,
          section: s.section,
          status: s.status,
          resultsCount: s.results.length,
          batch: batch ?? null,
        };
      })}
      batches={batchRows}
      grades={grades.map((g) => ({ id: g.id, name: g.name }))}
      sourceYear={sourceYear}
      targetYear={targetYear}
      gradeId={sp.grade_id ?? ""}
      section={sp.section ?? ""}
      resultStatus={sp.result_status ?? ""}
      sections={sections}
      stats={{ total, eligible, withoutResults, alreadyPromoted }}
    />
  );
}
