/**
 * SBA Portal
 * POST /api/admin/schools/import — bulk-add schools from an Excel (.xlsx)
 * or CSV file (live "Import Schools (Excel)" flow). Runs synchronously
 * (single request) and reports created / skipped rows with reasons.
 *
 * Recognised header names (case-insensitive):
 *   emis_code, school_name, school_type, school_level, zone, district,
 *   tehsil, head_teacher_name, head_teacher_phone, email, password,
 *   number_of_teachers, school_gender, academic_year
 */
import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import ExcelJS from "exceljs";
import { prisma } from "@/lib/db";
import { getAdminSession } from "@/lib/auth";
import { SCHOOL_GENDERS, SCHOOL_LEVELS, SCHOOL_TYPES, ZONES } from "@/lib/constants";
import { logEvent } from "@/lib/log";

export const runtime = "nodejs";

const MAX_BYTES = 5 * 1024 * 1024;
const MAX_ROWS = 2000;

function normalizeHeader(h: string): string {
  return h.trim().toLowerCase().replace(/[^a-z0-9]+/g, "_").replace(/^_+|_+$/g, "");
}

function cellText(value: unknown): string {
  if (value === null || value === undefined) return "";
  if (value instanceof Date) return value.toISOString().slice(0, 10);
  if (typeof value === "object") {
    const v = value as { text?: string; result?: unknown; richText?: Array<{ text: string }> };
    if (typeof v.text === "string") return v.text.trim();
    if (Array.isArray(v.richText)) return v.richText.map((r) => r.text).join("").trim();
    if (v.result !== undefined) return cellText(v.result);
    return "";
  }
  return String(value).trim();
}

export async function POST(request: NextRequest) {
  const admin = await getAdminSession();
  if (!admin) {
    return NextResponse.json({ success: false, message: "Admin access required." }, { status: 401 });
  }
  const form = await request.formData().catch(() => null);
  const file = form?.get("file");
  if (!(file instanceof File) || file.size === 0) {
    return NextResponse.json({ success: false, message: "Choose an Excel (.xlsx) or CSV file to import." }, { status: 422 });
  }
  if (file.size > MAX_BYTES) {
    return NextResponse.json({ success: false, message: "The file must be 5 MB or smaller." }, { status: 422 });
  }

  type RawRow = Record<string, string>;
  const rows: RawRow[] = [];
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
      if (lines.length < 2) {
        return NextResponse.json({ success: false, message: "The file has no data rows." }, { status: 422 });
      }
      const headers = splitLine(lines[0]).map(normalizeHeader);
      for (const line of lines.slice(1, MAX_ROWS + 1)) {
        const cells = splitLine(line);
        const row: RawRow = {};
        headers.forEach((h, i) => { row[h] = cells[i] ?? ""; });
        rows.push(row);
      }
    } else {
      const workbook = new ExcelJS.Workbook();
      await workbook.xlsx.load(buffer as unknown as ExcelJS.Buffer);
      const sheet = workbook.worksheets[0];
      if (!sheet) {
        return NextResponse.json({ success: false, message: "The workbook has no worksheet." }, { status: 422 });
      }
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

  if (rows.length === 0) {
    return NextResponse.json({ success: false, message: "The file has no data rows." }, { status: 422 });
  }
  if (rows.length > MAX_ROWS) {
    return NextResponse.json({ success: false, message: "Import at most " + MAX_ROWS + " rows per file." }, { status: 422 });
  }

  const [districts, tehsils, zones] = await Promise.all([
    prisma.district.findMany({ select: { id: true, name: true } }),
    prisma.tehsil.findMany({ select: { id: true, name: true, districtId: true } }),
    prisma.zoneSetting.findMany({ select: { zone: true, currentAcademicYear: true } }),
  ]);
  const districtByName = new Map(districts.map((d) => [d.name.toUpperCase(), d]));
  const tehsilByKey = new Map(tehsils.map((t) => [t.districtId + "|" + t.name.toUpperCase(), t]));
  const zoneYear = new Map(zones.map((z) => [z.zone, z.currentAcademicYear]));

  let created = 0;
  const errors: { row: number; message: string }[] = [];

  for (let i = 0; i < rows.length; i++) {
    const r = rows[i];
    const rowNo = i + 2;
    const emisCode = (r.emis_code || r.emis || "").replace(/\s+/g, "");
    const name = r.school_name || r.name || "";
    const schoolTypeRaw = r.school_type || "E&SED";
    const schoolType = (SCHOOL_TYPES as readonly string[]).find((t) => t.toLowerCase() === schoolTypeRaw.toLowerCase());
    const levelRaw = r.school_level || r.level || "";
    const level = (SCHOOL_LEVELS as readonly string[]).find((l) => l.toLowerCase() === levelRaw.toLowerCase());
    const zoneRaw = r.zone || "";
    const zone = (ZONES as readonly string[]).find((z) => z.toLowerCase() === zoneRaw.toLowerCase());
    const districtName = (r.district || "").toUpperCase();
    const tehsilName = (r.tehsil || "").toUpperCase();
    const headTeacher = r.head_teacher_name || r.head_teacher || "";
    const headTeacherPhone = r.head_teacher_phone || r.phone || "";
    const email = (r.email || "").toLowerCase();
    const password = r.password || "";
    const teachers = Number(r.number_of_teachers || r.teachers || 0);
    const genderRaw = r.school_gender || r.gender || "";
    const gender = (SCHOOL_GENDERS as readonly string[]).find((g) => g.toLowerCase() === genderRaw.toLowerCase());
    const year = r.academic_year || (zone ? zoneYear.get(zone) : "") || "2026-27";

    if (!/^\d{1,12}$/.test(emisCode)) { errors.push({ row: rowNo, message: "Invalid or missing EMIS code." }); continue; }
    if (name.length < 3) { errors.push({ row: rowNo, message: "School name is required." }); continue; }
    if (!schoolType) { errors.push({ row: rowNo, message: "Unknown school type: " + schoolTypeRaw }); continue; }
    if (!level) { errors.push({ row: rowNo, message: "Unknown school level: " + levelRaw }); continue; }
    if (!zone) { errors.push({ row: rowNo, message: "Unknown zone: " + zoneRaw }); continue; }
    const district = districtByName.get(districtName);
    if (!district) { errors.push({ row: rowNo, message: "District not found: " + (districtName || "(empty)") }); continue; }
    const tehsil = tehsilByKey.get(district.id + "|" + tehsilName);
    if (!tehsil) { errors.push({ row: rowNo, message: "Tehsil not found in " + district.name + ": " + (tehsilName || "(empty)") }); continue; }
    if (headTeacher.length < 2) { errors.push({ row: rowNo, message: "Head teacher name is required." }); continue; }
    if (password.length < 6) { errors.push({ row: rowNo, message: "Password must be at least 6 characters." }); continue; }
    if (!gender) { errors.push({ row: rowNo, message: "Unknown school gender: " + genderRaw }); continue; }
    if (!/^\d{4}-\d{2}$/.test(year)) { errors.push({ row: rowNo, message: "Invalid academic year: " + year }); continue; }
    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { errors.push({ row: rowNo, message: "Invalid email: " + email }); continue; }
    if (email && (await prisma.school.findFirst({ where: { email }, select: { id: true } }))) {
      errors.push({ row: rowNo, message: "Email already used by another school: " + email }); continue;
    }
    if (await prisma.school.findUnique({ where: { emisCode }, select: { id: true } })) {
      errors.push({ row: rowNo, message: "EMIS code " + emisCode + " is already registered." }); continue;
    }
    try {
      const school = await prisma.school.create({
        data: {
          emisCode,
          passwordHash: await bcrypt.hash(password, 12),
          name: name.slice(0, 190),
          schoolType,
          level: level as (typeof SCHOOL_LEVELS)[number],
          zone: zone as (typeof ZONES)[number],
          district: district.name,
          districtId: district.id,
          tehsil: tehsil.name,
          tehsilId: tehsil.id,
          headTeacher: headTeacher.slice(0, 190),
          headTeacherPhone: headTeacherPhone || null,
          phone: headTeacherPhone || null,
          email: email || null,
          numberOfTeachers: Number.isFinite(teachers) && teachers >= 0 ? Math.floor(teachers) : 0,
          gender: gender as (typeof SCHOOL_GENDERS)[number],
          currentAcademicYear: year,
        },
        select: { id: true, name: true, tehsil: true },
      });
      created += 1;
      await logEvent({ actionType: "school_registered", description: "New institution added to the system (bulk import)", schoolId: school.id, schoolName: school.name, tehsilName: school.tehsil });
    } catch {
      errors.push({ row: rowNo, message: "Database rejected this row." });
    }
  }

  const failed = errors.length;
  return NextResponse.json({
    success: created > 0 || failed === 0,
    message: created + " school" + (created === 1 ? "" : "s") + " imported" + (failed ? ", " + failed + " row" + (failed === 1 ? "" : "s") + " skipped." : "."),
    created,
    failed,
    errors: errors.slice(0, 50),
  });
}
