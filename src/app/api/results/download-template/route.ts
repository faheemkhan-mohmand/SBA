/**
 * SBA Portal — Community Project
 * GET /api/results/download-template — Excel marks template for a paper:
 * student rows with one column per question (Q1..Qn) + obtained.
 */
import { NextRequest, NextResponse } from "next/server";
import ExcelJS from "exceljs";
import { prisma } from "@/lib/db";
import { getSession } from "@/lib/auth";

export async function GET(request: NextRequest) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ success: false, message: "Not authenticated." }, { status: 401 });
  }

  const paperId = Number(request.nextUrl.searchParams.get("paper_id"));
  if (!Number.isInteger(paperId) || paperId <= 0) {
    return NextResponse.json(
      { success: false, message: "paper_id is required." },
      { status: 422 }
    );
  }

  const paper = await prisma.paper.findFirst({
    where: { id: paperId, schoolId: session.schoolId },
    include: { grade: true, subject: true },
  });
  if (!paper) {
    return NextResponse.json({ success: false, message: "Paper not found." }, { status: 404 });
  }

  const itemIds = JSON.parse(paper.itemIds) as number[];
  const items = await prisma.itemBankQuestion.findMany({ where: { id: { in: itemIds } } });
  const order = { MCQ: 0, RRQ: 1, ERQ: 2 } as Record<string, number>;
  items.sort((a, b) => (order[a.type] ?? 9) - (order[b.type] ?? 9));

  const students = await prisma.student.findMany({
    where: {
      schoolId: session.schoolId,
      gradeId: paper.gradeId,
      academicYear: paper.academicYear,
      status: { in: ["active", "promoted"] },
    },
    orderBy: { id: "asc" },
  });

  const wb = new ExcelJS.Workbook();
  const ws = wb.addWorksheet("Marks");

  const headers = ["student_code", "student_name", ...items.map((_, i) => `Q${i + 1}`), "obtained", "total"];
  ws.addRow(headers).font = { bold: true };
  items.forEach((item, i) => {
    ws.getColumn(3 + i).header = `Q${i + 1}`;
  });

  for (const s of students) {
    ws.addRow([s.studentCode, s.studentName, ...items.map(() => ""), "", paper.totalMarks]);
  }

  const buffer = await wb.xlsx.writeBuffer();
  return new NextResponse(buffer as ArrayBuffer, {
    headers: {
      "Content-Type": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      "Content-Disposition": `attachment; filename="marks-${paper.grade.name}-${paper.subject.name}-${paper.id}.xlsx"`,
    },
  });
}
