/**
 * SBA Portal — Community Project
 * POST /api/students/import — bulk import students from an Excel file.
 * Expected columns (same as the original sample):
 * academic_year, grade, student_name, father_name, gender, section,
 * roll_number, dob, b_form
 */
import { NextRequest, NextResponse } from "next/server";
import ExcelJS from "exceljs";
import { prisma } from "@/lib/db";
import { getSession } from "@/lib/auth";

const GENDER = new Set(["Male", "Female", "Other"]);

export async function POST(request: NextRequest) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ success: false, message: "Not authenticated." }, { status: 401 });
  }

  const form = await request.formData().catch(() => null);
  const file = form?.get("file");
  const academicYear = (form?.get("academic_year") as string) || "2026-27";
  if (!(file instanceof File)) {
    return NextResponse.json(
      { success: false, message: "Please attach an Excel file." },
      { status: 422 }
    );
  }
  if (file.size > 5 * 1024 * 1024) {
    return NextResponse.json(
      { success: false, message: "File too large (max 5 MB)." },
      { status: 422 }
    );
  }

  try {
    const wb = new ExcelJS.Workbook();
    await wb.xlsx.load(await file.arrayBuffer());
    const ws = wb.worksheets[0];
    if (!ws) {
      return NextResponse.json(
        { success: false, message: "Empty workbook." },
        { status: 422 }
      );
    }

    // header row -> column index map
    const headers: Record<string, number> = {};
    const headerRow = ws.getRow(1);
    headerRow.eachCell((cell, colNumber) => {
      headers[String(cell.value ?? "").trim().toLowerCase()] = colNumber;
    });
    for (const need of ["student_name", "grade"]) {
      if (!headers[need]) {
        return NextResponse.json(
          {
            success: false,
            message: `Missing required column "${need}". Please use the sample template.`,
          },
          { status: 422 }
        );
      }
    }

    const grades = await prisma.grade.findMany();
    const gradeByName = new Map(grades.map((g) => [g.name.toLowerCase(), g]));

    let imported = 0;
    const errors: string[] = [];

    for (let r = 2; r <= ws.rowCount; r++) {
      const row = ws.getRow(r);
      const get = (key: string) => {
        const col = headers[key];
        if (!col) return "";
        const v = row.getCell(col).value;
        if (v == null) return "";
        if (typeof v === "object" && "text" in (v as object)) {
          return String((v as { text?: string }).text ?? "").trim();
        }
        if (v instanceof Date) return v.toISOString().slice(0, 10);
        return String(v).trim();
      };

      const studentName = get("student_name");
      if (!studentName) continue; // skip blank rows

      const gradeName = get("grade");
      const grade =
        gradeByName.get(gradeName.toLowerCase()) ??
        gradeByName.get(gradeName.toLowerCase().replace("grade", "grade-")) ??
        gradeByName.get(`grade-${gradeName.replace(/^grade-?/i, "")}`);
      if (!grade) {
        errors.push(`Row ${r}: unknown grade "${gradeName}"`);
        continue;
      }

      const year = get("academic_year") || academicYear;
      const gender = get("gender");
      const dobRaw = get("dob");
      const bForm = get("b_form");
      const section = get("section");
      const rollGiven = Number(get("roll_number")) || null;

      const baseRoll =
        rollGiven ??
        (await prisma.student.count({
          where: {
            schoolId: session.schoolId,
            gradeId: grade.id,
            academicYear: year,
          },
        })) + 1;

      await prisma.student.create({
        data: {
          studentCode: `${session.emisCode}-C${grade.order}-${baseRoll}`,
          studentName,
          fatherName: get("father_name") || null,
          academicYear: year,
          gradeId: grade.id,
          section: section || null,
          gender: GENDER.has(gender) ? gender : null,
          dateOfBirth: /^\d{4}-\d{2}-\d{2}$/.test(dobRaw) ? new Date(dobRaw) : null,
          bForm: bForm || null,
          schoolId: session.schoolId,
        },
      });
      imported++;
    }

    return NextResponse.json({
      success: true,
      imported,
      message: `Imported ${imported} student(s).${
        errors.length ? ` Skipped ${errors.length} row(s): ${errors.slice(0, 3).join("; ")}` : ""
      }`,
    });
  } catch (error) {
    console.error("import students", error);
    return NextResponse.json(
      { success: false, message: "Could not read the Excel file. Please use the sample template." },
      { status: 422 }
    );
  }
}
