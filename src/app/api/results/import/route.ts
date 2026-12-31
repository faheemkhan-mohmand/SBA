/**
 * SBA Portal
 * POST /api/results/import — import marks from the Excel template
 * (student_code, student_name, Q1..Qn).
 */
import { NextRequest, NextResponse } from "next/server";
import ExcelJS from "exceljs";
import { prisma } from "@/lib/db";
import { getSession } from "@/lib/auth";
import { logEvent } from "@/lib/log";

export async function POST(request: NextRequest) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ success: false, message: "Not authenticated." }, { status: 401 });
  }

  const form = await request.formData().catch(() => null);
  const file = form?.get("excel_file");
  const paperId = Number(form?.get("paper_id"));
  if (!(file instanceof File) || !Number.isInteger(paperId) || paperId <= 0) {
    return NextResponse.json(
      { success: false, message: "Attach the Excel file (after loading a paper)." },
      { status: 422 }
    );
  }

  const paper = await prisma.paper.findFirst({
    where: { id: paperId, schoolId: session.schoolId },
  });
  if (!paper) {
    return NextResponse.json({ success: false, message: "Paper not found." }, { status: 404 });
  }

  const itemIds = JSON.parse(paper.itemIds) as number[];
  const items = await prisma.itemBankQuestion.findMany({ where: { id: { in: itemIds } } });
  const order = { MCQ: 0, RRQ: 1, ERQ: 2 } as Record<string, number>;
  items.sort((a, b) => (order[a.type] ?? 9) - (order[b.type] ?? 9));
  const maxById = new Map(items.map((i) => [i.id, i.marks]));

  try {
    const wb = new ExcelJS.Workbook();
    await wb.xlsx.load(await file.arrayBuffer());
    const ws = wb.worksheets[0];
    if (!ws) {
      return NextResponse.json({ success: false, message: "Empty workbook." }, { status: 422 });
    }

    // header map: Qn column index
    const headerRow = ws.getRow(1);
    const qCol: Record<string, number> = {}; // "1" -> col index
    headerRow.eachCell((cell, colNumber) => {
      const v = String(cell.value ?? "").trim();
      const m = /^Q(\d+)$/.exec(v);
      if (m) qCol[m[1]] = colNumber;
    });

    let imported = 0;
    const skipped: string[] = [];

    for (let r = 2; r <= ws.rowCount; r++) {
      const row = ws.getRow(r);
      const code = String(row.getCell(1).value ?? "").trim();
      const name = String(row.getCell(2).value ?? "").trim();
      if (!code && !name) continue;

      const student = code
        ? await prisma.student.findFirst({
            where: { schoolId: session.schoolId, studentCode: code },
          })
        : await prisma.student.findFirst({
            where: { schoolId: session.schoolId, studentName: name },
          });
      if (!student) {
        skipped.push(`Row ${r}: student not found`);
        continue;
      }

      let obtained = 0;
      const valid: { itemId: number; marks: number }[] = [];
      items.forEach((item, i) => {
        const col = qCol[String(i + 1)];
        if (!col) return;
        const raw = Number(row.getCell(col).value);
        if (Number.isNaN(raw)) return;
        const max = maxById.get(item.id) ?? 0;
        const marks = Math.max(0, Math.min(raw, max));
        obtained += marks;
        valid.push({ itemId: item.id, marks });
      });

      await prisma.result.upsert({
        where: {
          studentId_subjectId_semester_paperType_month_academicYear: {
            studentId: student.id,
            subjectId: paper.subjectId,
            semester: paper.semester,
            paperType: paper.paperType,
            month: paper.month ?? "",
            academicYear: paper.academicYear,
          },
        },
        update: {
          totalMarks: paper.totalMarks,
          obtainedMarks: obtained,
          paperId: paper.id,
        },
        create: {
          studentId: student.id,
          gradeId: paper.gradeId,
          subjectId: paper.subjectId,
          schoolId: session.schoolId,
          academicYear: paper.academicYear,
          semester: paper.semester,
          paperType: paper.paperType,
          month: paper.month ?? "",
          paperId: paper.id,
          totalMarks: paper.totalMarks,
          obtainedMarks: obtained,
          resultType: "auto",
        },
      });

      const resultRow = await prisma.result.findFirst({
        where: { studentId: student.id, paperId: paper.id },
      });
      if (resultRow) {
        await prisma.resultItem.deleteMany({ where: { resultId: resultRow.id } });
        await prisma.resultItem.createMany({
          data: valid.map((v) => ({ resultId: resultRow.id, itemId: v.itemId, marks: v.marks })),
        });
      }
      imported++;
    }

    const school = await prisma.school.findUnique({ where: { id: session.schoolId }, select: { name: true, tehsil: true } });
    if (imported > 0) {
      await logEvent({
        actionType: "results_recorded",
        description: "Results recorded from paper #" + paper.id + " for " + imported + " student(s).",
        schoolId: session.schoolId,
        schoolName: school?.name ?? session.schoolName,
        tehsilName: school?.tehsil ?? null,
      });
    }

    return NextResponse.json({
      success: true,
      message: `Imported marks for ${imported} student(s).${
        skipped.length ? ` Skipped ${skipped.length} row(s).` : ""
      }`,
    });
  } catch (error) {
    console.error("results import", error);
    return NextResponse.json(
      { success: false, message: "Could not read the Excel file." },
      { status: 422 }
    );
  }
}
