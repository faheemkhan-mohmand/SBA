/**
 * SBA Portal
 * /admin/item-bank/[id]/edit — "Edit Item / Question" (live Submit button).
 */
import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/db";
import ItemForm from "@/components/admin/ItemForm";

export const dynamic = "force-dynamic";

export default async function AdminItemEditPage({ params }: { params: Promise<{ id: string }> }) {
  const id = Number((await params).id);
  if (!Number.isInteger(id) || id <= 0) notFound();
  const [item, subjects, grades] = await Promise.all([
    prisma.itemBankQuestion.findUnique({ where: { id } }),
    prisma.subject.findMany({ orderBy: { name: "asc" }, select: { id: true, name: true } }),
    prisma.grade.findMany({ orderBy: { order: "asc" }, select: { id: true, name: true } }),
  ]);
  if (!item) notFound();

  return (
    <>
      <div className="admin-page-head">
        <div>
          <h4>Edit Item / Question</h4>
          <p className="admin-page-sub">Item #{item.id} — update the question, its classification and marking guide.</p>
        </div>
        <Link href={"/admin/item-bank/" + item.id} className="btn btn-sm btn-outline-secondary"><i className="fas fa-arrow-left mr-1" /> Back</Link>
      </div>
      <ItemForm
        subjects={subjects}
        grades={grades}
        item={{
          id: item.id, slo: item.slo, sloNo: item.sloNo, subjectId: item.subjectId, gradeId: item.gradeId,
          semester: item.semester, zone: item.zone, month: item.month, difficulty: item.difficulty, category: item.category,
          type: item.type, skill: item.skill, itemImage: item.itemImage, questionEn: item.questionEn, answerNotes: item.answerNotes,
          optionType: item.optionType, optionAEn: item.optionAEn, optionBEn: item.optionBEn, optionCEn: item.optionCEn, optionDEn: item.optionDEn,
          optionAImage: item.optionAImage, optionBImage: item.optionBImage, optionCImage: item.optionCImage, optionDImage: item.optionDImage,
          correctOption: item.correctOption, possibleAnswers: item.possibleAnswers, markingHints: item.markingHints, rubric: item.rubric,
          totalMarks: item.totalMarks || item.marks,
        }}
      />
    </>
  );
}
