/**
 * SBA Portal — Community Project
 * /admin/item-bank — global item bank (all schools generate papers
 * from these questions).
 */
import { prisma } from "@/lib/db";
import ItemBankManager from "@/components/admin/ItemBankManager";

export default async function AdminItemBankPage() {
  const [grades, subjects, items] = await Promise.all([
    prisma.grade.findMany({ orderBy: { order: "asc" } }),
    prisma.subject.findMany({ orderBy: { name: "asc" } }),
    prisma.itemBankQuestion.findMany({
      orderBy: [{ gradeId: "asc" }, { subjectId: "asc" }, { type: "asc" }],
      take: 1000,
    }),
  ]);

  return (
    <>
      <div className="mb-4">
        <h4 className="mb-1 font-weight-bold">Item Bank</h4>
        <p className="text-muted small mb-0">
          The question pool every school generates papers from. English and Urdu (Nastaliq)
          variants are supported; MCQs need options + the correct answer.
        </p>
      </div>

      <ItemBankManager
        grades={grades.map((g) => ({ id: g.id, name: g.name }))}
        subjects={subjects.map((s) => ({ id: s.id, name: s.name, hasUrdu: s.hasUrdu }))}
        items={items.map((i) => ({
          id: i.id,
          gradeId: i.gradeId,
          subjectId: i.subjectId,
          type: i.type,
          questionEn: i.questionEn,
          questionUr: i.questionUr,
          optionAEn: i.optionAEn,
          optionBEn: i.optionBEn,
          optionCEn: i.optionCEn,
          optionDEn: i.optionDEn,
          optionAUr: i.optionAUr,
          optionBUr: i.optionBUr,
          optionCUr: i.optionCUr,
          optionDUr: i.optionDUr,
          correctOption: i.correctOption,
          answerNotes: i.answerNotes,
          marks: i.marks,
          difficulty: i.difficulty,
          isActive: i.isActive,
        }))}
      />
    </>
  );
}
