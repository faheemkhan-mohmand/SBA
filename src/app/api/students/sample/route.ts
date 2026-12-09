/**
 * SBA Portal — Community Project
 * GET /api/students/sample — download the Excel import sample
 * (same columns as the original: academic_year, grade, student_name,
 *  father_name, gender, section, roll_number, dob, b_form).
 */
import { NextResponse } from "next/server";
import ExcelJS from "exceljs";

export async function GET() {
  const wb = new ExcelJS.Workbook();
  const ws = wb.addWorksheet("Worksheet");

  ws.columns = [
    { header: "academic_year", key: "academic_year", width: 15 },
    { header: "grade", key: "grade", width: 10 },
    { header: "student_name", key: "student_name", width: 22 },
    { header: "father_name", key: "father_name", width: 22 },
    { header: "gender", key: "gender", width: 10 },
    { header: "section", key: "section", width: 10 },
    { header: "roll_number", key: "roll_number", width: 14 },
    { header: "dob", key: "dob", width: 14 },
    { header: "b_form", key: "b_form", width: 20 },
  ].map((c) => ({ ...c, style: { font: { bold: true } } }));

  ws.getRow(1).font = { bold: true };

  const buffer = await wb.xlsx.writeBuffer();
  return new NextResponse(buffer as ArrayBuffer, {
    headers: {
      "Content-Type":
        "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      "Content-Disposition": 'attachment; filename="student-import-sample.xlsx"',
    },
  });
}
