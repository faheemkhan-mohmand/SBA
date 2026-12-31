/**
 * SBA Portal
 * POST /api/admin/admin-paper-generator/generate — "Create Paper"
 * (live Manage Items → Create Paper). Admin-only: the paper is stored
 * without a school (createdBy = admin) with the chosen tehsil / zone.
 */
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { getAdminSession } from "@/lib/auth";
import { MONTHS, SEMESTER_NAMES, ZONES } from "@/lib/constants";
import { selectItemsForPaper } from "@/lib/paperSelect";
import { getDefaultAcademicYear } from "@/lib/refdata";
import { logEvent } from "@/lib/log";

const schema = z.object({
  paper_type: z.enum(["formative", "semester"]),
  month: z.string().trim().optional().or(z.literal("")).default(""),
  semester: z.string().trim().optional().or(z.literal("")).default(""),
  tehsil_id: z.coerce.number().int().positive("Select a tehsil"),
  zone: z.enum(ZONES),
  grade_id: z.coerce.number().int().positive("Select a grade"),
  subject_id: z.coerce.number().int().positive("Select a subject"),
});

export async function POST(request: NextRequest) {
  const admin = await getAdminSession();
  if (!admin) return NextResponse.json({ error: "Admin access required." }, { status: 401 });
  const parsed = schema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "Invalid selection." }, { status: 422 });
  }
  const d = parsed.data;
  if (d.paper_type === "formative" && !(MONTHS as readonly string[]).includes(d.month)) {
    return NextResponse.json({ error: "Please select a month for the formative paper." }, { status: 422 });
  }
  if (d.paper_type === "semester" && !(SEMESTER_NAMES as readonly string[]).includes(d.semester)) {
    return NextResponse.json({ error: "Please select a semester (Fall or Spring)." }, { status: 422 });
  }

  const [tehsil, grade, subject] = await Promise.all([
    prisma.tehsil.findUnique({ where: { id: d.tehsil_id }, include: { district: true } }),
    prisma.grade.findUnique({ where: { id: d.grade_id } }),
    prisma.subject.findUnique({ where: { id: d.subject_id } }),
  ]);
  if (!tehsil || !grade || !subject) {
    return NextResponse.json({ error: "Invalid tehsil, grade or subject." }, { status: 422 });
  }

  const semesterNo = d.paper_type === "semester" ? (d.semester === "Fall" ? 2 : 1) : 0;
  const { items, formatVersion } = await selectItemsForPaper({
    gradeId: grade.id, subjectId: subject.id, paperType: d.paper_type,
    month: d.paper_type === "formative" ? d.month : "",
    semesterNo: d.paper_type === "semester" ? semesterNo : undefined,
    zone: d.zone, hasUrdu: subject.hasUrdu,
  });
  if (items.length === 0) {
    return NextResponse.json({ error: "No questions found in the item bank for " + grade.name + " " + subject.name + ". Add items first." }, { status: 422 });
  }

  const totalMarks = items.reduce((sum, q) => sum + (q.total_marks || 0), 0);
  const academicYear = (await prisma.zoneSetting.findUnique({ where: { zone: d.zone } }))?.currentAcademicYear ?? (await getDefaultAcademicYear());
  const mcq = items.filter((i) => i.item_type === "MCQ").length;
  const rrq = items.filter((i) => i.item_type === "RRQ").length;
  const erq = items.filter((i) => i.item_type === "ERQ").length;

  const paperRow = await prisma.paper.create({
    data: {
      schoolId: null,
      tehsilName: tehsil.name,
      gradeId: grade.id,
      subjectId: subject.id,
      academicYear,
      paperType: d.paper_type,
      month: d.paper_type === "formative" ? d.month : "",
      semester: semesterNo || 1,
      medium: subject.hasUrdu ? "Urdu" : "English",
      formatVersion: formatVersion ?? 1,
      totalMarks,
      totalQuestions: items.length,
      mcqCount: mcq,
      rrqCount: rrq,
      erqCount: erq,
      crqCount: rrq + erq,
      itemIds: JSON.stringify(items.map((i) => i.id)),
      createdBy: "admin",
    },
  });
  await logEvent({
    actionType: "generate_paper",
    description: "Generated paper ID: " + paperRow.id,
    schoolName: "Admin Paper Generator",
    tehsilName: tehsil.name,
  });

  return NextResponse.json({
    grade: grade.name,
    subject: subject.name,
    paper_type: d.paper_type,
    month: d.paper_type === "formative" ? d.month : null,
    semester: d.paper_type === "semester" ? d.semester : null,
    academic_year: academicYear,
    tehsil: tehsil.name,
    district: tehsil.district.name,
    zone: d.zone,
    total_marks: totalMarks,
    format_version: formatVersion,
    paper_id: paperRow.id,
    items,
  });
}
