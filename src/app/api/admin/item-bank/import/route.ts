/**
 * SBA Portal
 * POST /api/admin/item-bank/import — bulk-import questions.
 * Accepts either:
 *   - multipart/form-data with an .xlsx or .csv file ("file"), or
 *   - a JSON body { items: [...] } (legacy format).
 * Grade and subject are resolved by NAME so the payload is portable.
 * Every row is validated with the same zod schema as manual entry.
 */
import { NextRequest, NextResponse } from "next/server";
import ExcelJS from "exceljs";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { getAdminSession } from "@/lib/auth";
import { itemSchema, itemToDb } from "@/lib/itemSchema";

export const runtime = "nodejs";

const MAX_BYTES = 5 * 1024 * 1024;
const MAX_ROWS = 2000;

function normalizeHeader(h: string): string {
  return h.trim().toLowerCase().replace(/[^a-z0-9]+/g, "_").replace(/^_+|_+$/g, "");
}

function cellText(value: unknown): string {
  if (value === null || value === undefined) return "";
  if (typeof value === "number" || typeof value === "boolean") return String(value);
  if (typeof value === "object") {
    const v = value as { text?: string; result?: unknown; richText?: Array<{ text: string }> };
    if (typeof v.text === "string") return v.text.trim();
    if (Array.isArray(v.richText)) return v.richText.map((r) => r.text).join("").trim();
    if (v.result !== undefined) return cellText(v.result);
    return "";
  }
  return String(value).trim();
}

function pick(row: Record<string, string>, ...keys: string[]): string {
  for (const k of keys) {
    const v = row[k];
    if (v !== undefined && String(v).trim() !== "") return String(v).trim();
  }
  return "";
}

const jsonImportItem = z.object({
  grade: z.string().trim().min(1),
  subject: z.string().trim().min(1),
  type: z.enum(["MCQ", "RRQ", "ERQ"]),
  questionEn: z.string().trim().min(3),
  questionUr: z.string().trim().optional().or(z.literal("")),
  optionAEn: z.string().trim().optional().or(z.literal("")),
  optionBEn: z.string().trim().optional().or(z.literal("")),
  optionCEn: z.string().trim().optional().or(z.literal("")),
  optionDEn: z.string().trim().optional().or(z.literal("")),
  optionAUr: z.string().trim().optional().or(z.literal("")),
  optionBUr: z.string().trim().optional().or(z.literal("")),
  optionCUr: z.string().trim().optional().or(z.literal("")),
  optionDUr: z.string().trim().optional().or(z.literal("")),
  correctOption: z.enum(["A", "B", "C", "D"]).optional().or(z.literal("")),
  answerNotes: z.string().trim().optional().or(z.literal("")),
  marks: z.coerce.number().int().min(1).max(100).optional(),
  difficulty: z.enum(["easy", "medium", "hard"]).optional(),
  isActive: z.boolean().optional(),
}).passthrough();

function normKey(s: string): string {
  return s.trim().toLowerCase().replace(/\s+/g, "");
}

/** Map a raw spreadsheet row onto the item form payload. */
function mapRow(row: Record<string, string>): Record<string, unknown> {
  const total = Number(pick(row, "total_marks", "totalmarks", "marks")) || 0;
  const diffRaw = pick(row, "difficulty", "level").toLowerCase();
  const difficulty = ["easy", "medium", "hard"].includes(diffRaw) ? diffRaw : "medium";
  const catRaw = pick(row, "category", "item_category", "itemcategory").toLowerCase();
  const category = catRaw === "knowledge" ? "Knowledge" : catRaw === "application" ? "application" : catRaw === "understand" ? "understand" : "";
  const semRaw = pick(row, "semester", "term").toLowerCase();
  const semester = semRaw === "fall" ? "Fall" : semRaw === "spring" ? "Spring" : "";
  const zoneRaw = pick(row, "zone").toLowerCase();
  const zone = zoneRaw.includes("summer") ? "Summer Zone" : zoneRaw.includes("winter") ? "Winter Zone" : "";
  const typeRaw = pick(row, "type", "item_type", "itemtype").toUpperCase();
  const monthRaw = pick(row, "month").toLowerCase();
  const month = monthRaw ? monthRaw.charAt(0).toUpperCase() + monthRaw.slice(1) : "";
  return {
    subjectName: pick(row, "subject", "subject_name"),
    gradeName: pick(row, "grade", "grade_name", "class"),
    type: typeRaw,
    questionEn: pick(row, "question_en", "item_description", "question", "question_text", "stem", "item_description_stem"),
    questionUr: pick(row, "question_ur"),
    optionAEn: pick(row, "option_a", "optiona", "a"),
    optionBEn: pick(row, "option_b", "optionb", "b"),
    optionCEn: pick(row, "option_c", "optionc", "c"),
    optionDEn: pick(row, "option_d", "optiond", "d"),
    correctOption: pick(row, "correct_option", "correct_answer", "correctoption").toUpperCase(),
    answerNotes: pick(row, "answer_notes", "possible_answers", "possibleanswers"),
    possibleAnswers: pick(row, "possible_answers", "possibleanswers"),
    markingHints: pick(row, "marking_hints", "markinghints"),
    rubric: pick(row, "rubric"),
    slo: pick(row, "slo"),
    sloNo: pick(row, "slo_no", "slono", "slo_number"),
    semester,
    zone,
    month,
    category,
    difficulty,
    skill: pick(row, "skill"),
    marks: total > 0 ? total : 1,
    totalMarks: total,
    isActive: true,
  };
}

export async function POST(request: NextRequest) {
  const admin = await getAdminSession();
  if (!admin) {
    return NextResponse.json({ success: false, message: "Admin access required." }, { status: 401 });
  }
  const contentType = request.headers.get("content-type") ?? "";
  type RawRow = Record<string, string>;
  const rows: RawRow[] = [];

  if (contentType.includes("multipart/form-data")) {
    const fd = await request.formData().catch(() => null);
    const file = fd?.get("file");
    if (!(file instanceof File) || file.size === 0) {
      return NextResponse.json({ success: false, message: "Choose an Excel (.xlsx) or CSV file to upload." }, { status: 422 });
    }
    if (file.size > MAX_BYTES) {
      return NextResponse.json({ success: false, message: "The file must be 5 MB or smaller." }, { status: 422 });
    }
    try {
      const buffer = Buffer.from(await file.arrayBuffer());
      if (/\.csv$/i.test(file.name) || file.type === "text/csv") {
        const text = buffer.toString("utf8").replace(/^\uFEFF/, "");
        const lines = text.split(/\r?\n/).filter((l) => l.trim().length > 0);
        const splitLine = (line: string) => {
          const out: string[] = [];
          let cur = "";
          let quoted = false;
          for (let i = 0; i < line.length; i++) {
            const ch = line[i];
            if (quoted) {
              if (ch === '"' && line[i + 1] === '"') { cur += '"'; i++; }
              else if (ch === '"') quoted = false;
              else cur += ch;
            } else if (ch === '"') quoted = true;
            else if (ch === ",") { out.push(cur); cur = ""; }
            else cur += ch;
          }
          out.push(cur);
          return out.map((c) => c.trim());
        };
        if (lines.length < 2) return NextResponse.json({ success: false, message: "The file has no data rows." }, { status: 422 });
        const headers = splitLine(lines[0]).map(normalizeHeader);
        for (const line of lines.slice(1, MAX_ROWS + 1)) {
          const cells = splitLine(line);
          const row: RawRow = {};
          headers.forEach((h, i) => { row[h] = cells[i] ?? ""; });
          if (Object.values(row).some((v) => v !== "")) rows.push(row);
        }
      } else {
        const workbook = new ExcelJS.Workbook();
        await workbook.xlsx.load(buffer as unknown as ExcelJS.Buffer);
        const sheet = workbook.worksheets[0];
        if (!sheet) return NextResponse.json({ success: false, message: "The workbook has no worksheet." }, { status: 422 });
        const headers: string[] = [];
        sheet.getRow(1).eachCell({ includeEmpty: true }, (cell, col) => { headers[col] = normalizeHeader(cellText(cell.value)); });
        sheet.eachRow({ includeEmpty: false }, (row, rowNumber) => {
          if (rowNumber === 1 || rows.length >= MAX_ROWS) return;
          const item: RawRow = {};
          row.eachCell({ includeEmpty: true }, (cell, col) => { item[headers[col] ?? ("col_" + col)] = cellText(cell.value); });
          if (Object.values(item).some((v) => v !== "")) rows.push(item);
        });
      }
    } catch {
      return NextResponse.json({ success: false, message: "Could not read the file. Upload a valid .xlsx or .csv file." }, { status: 422 });
    }
    if (rows.length === 0) return NextResponse.json({ success: false, message: "The file has no data rows." }, { status: 422 });
  } else {
    // Legacy JSON payload { items: [...] } — grade/subject names carried on each item
    const body = await request.json().catch(() => null);
    const parsedJson = z.object({ items: z.array(jsonImportItem).min(1).max(MAX_ROWS) }).safeParse(body);
    if (!parsedJson.success) {
      return NextResponse.json({ success: false, message: parsedJson.error.issues[0]?.message ?? "Invalid payload." }, { status: 422 });
    }
    for (const it of parsedJson.data.items) {
      rows.push({
        subject: it.subject, grade: it.grade, type: it.type, question_en: it.questionEn, question_ur: it.questionUr ?? "",
        option_a: it.optionAEn ?? "", option_b: it.optionBEn ?? "", option_c: it.optionCEn ?? "", option_d: it.optionDEn ?? "",
        correct_option: it.correctOption ?? "", possible_answers: it.answerNotes ?? "", total_marks: String(it.marks ?? 1),
        difficulty: it.difficulty ?? "medium", slo: "", slo_no: "", semester: "", zone: "", month: "", category: "", skill: "", rubric: "",
      });
    }
  }
  if (rows.length > MAX_ROWS) {
    return NextResponse.json({ success: false, message: "Import at most " + MAX_ROWS + " rows per file." }, { status: 422 });
  }

  const [grades, subjects] = await Promise.all([prisma.grade.findMany(), prisma.subject.findMany()]);
  const gradeByKey = new Map<string, (typeof grades)[number]>();
  for (const g of grades) {
    gradeByKey.set(normKey(g.name), g);
    gradeByKey.set(normKey(g.name.replace(/^grade-?/i, "")), g);
    gradeByKey.set(normKey("grade-" + g.name.replace(/^grade-?/i, "")), g);
  }
  const subjectByName = new Map(subjects.map((s) => [normKey(s.name), s]));

  let created = 0;
  const errors: { row: number; message: string }[] = [];

  for (let i = 0; i < rows.length; i++) {
    const mapped = mapRow(rows[i]);
    const rowNo = i + 2;
    const gradeName = String(mapped.gradeName || "");
    const subjectName = String(mapped.subjectName || "");
    const grade = gradeByKey.get(normKey(gradeName));
    const subject = subjectByName.get(normKey(subjectName));
    if (!grade) { errors.push({ row: rowNo, message: "Unknown grade: " + (gradeName || "(empty)") }); continue; }
    if (!subject) { errors.push({ row: rowNo, message: "Unknown subject: " + (subjectName || "(empty)") }); continue; }

    const parsed = itemSchema.safeParse({
      ...mapped,
      gradeId: grade.id,
      subjectId: subject.id,
    });
    if (!parsed.success) {
      errors.push({ row: rowNo, message: parsed.error.issues[0]?.message ?? "Invalid row." });
      continue;
    }
    const d = itemToDb(parsed.data);
    if (d.type === "MCQ" && (!d.optionAEn || !d.optionBEn || !d.correctOption)) {
      errors.push({ row: rowNo, message: "MCQ needs options A, B and the correct answer." });
      continue;
    }
    if (d.type === "MCQ" && !["A", "B", "C", "D"].includes(d.correctOption ?? "")) {
      errors.push({ row: rowNo, message: "Correct answer must be A, B, C or D." });
      continue;
    }
    try {
      await prisma.itemBankQuestion.create({ data: d });
      created += 1;
    } catch {
      errors.push({ row: rowNo, message: "Database rejected this row." });
    }
  }

  const failed = errors.length;
  return NextResponse.json({
    success: created > 0 || failed === 0,
    message: created + " item" + (created === 1 ? "" : "s") + " imported" + (failed ? ", " + failed + " row" + (failed === 1 ? "" : "s") + " skipped." : "."),
    created,
    failed,
    errors: errors.slice(0, 50),
  });
}
