/**
 * SBA Portal
 * POST /api/paper-generator/generate — generate an SBA paper from the
 * item bank (replica of the original AJAX endpoint response shape).
 */
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { getSession } from "@/lib/auth";
import { logEvent } from "@/lib/log";

const schema = z.object({
  paper_type: z.enum(["formative", "semester"]),
  month: z.string().optional().or(z.literal("")),
  semester: z.string().optional().or(z.literal("")),
  grade_id: z.coerce.number().int().positive(),
  subject_id: z.coerce.number().int().positive(),
});

// Paper blueprint: how many items of each type per paper kind
const BLUEPRINT: Record<string, { MCQ: number; RRQ: number; ERQ: number }> = {
  formative: { MCQ: 5, RRQ: 2, ERQ: 0 }, // short monthly assessment
  semester: { MCQ: 10, RRQ: 4, ERQ: 1 }, // full semester exam
};

export async function POST(request: NextRequest) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "Not authenticated." }, { status: 401 });
  }

  const body = await request.json().catch(() => null);
  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid selection." },
      { status: 422 }
    );
  }
  const { paper_type, month, semester, grade_id, subject_id } = parsed.data;

  if (paper_type === "formative" && !month) {
    return NextResponse.json({ error: "Please select a month for the formative paper." }, { status: 422 });
  }
  if (paper_type === "semester" && !semester) {
    return NextResponse.json({ error: "Please select a semester." }, { status: 422 });
  }

  // Verify this combination is enabled (grade + subject, and the window's
  // semester + zone restrictions — e.g. "Semester-2 … Winter Zone (Only)")
  const [schoolForWindow, controls] = await Promise.all([
    prisma.school.findUnique({ where: { id: session.schoolId } }),
    prisma.paperControl.findMany({ where: { isActive: true, paperType: paper_type } }),
  ]);
  const semesterNo = semester === "Fall" ? 2 : semester === "Spring" ? 1 : 0;
  const allowed = controls.some((c) => {
    const gradeOk = (JSON.parse(c.gradeIds) as number[]).includes(grade_id);
    const subjectOk = (JSON.parse(c.subjectIds) as number[]).includes(subject_id);
    if (!gradeOk || !subjectOk) return false;
    // A window opened for one semester only closes the other
    if (paper_type === "semester" && (c.semester === 1 || c.semester === 2) && c.semester !== semesterNo) {
      return false;
    }
    // A zone-restricted window only opens for schools in that zone
    if (c.zone && schoolForWindow?.zone !== c.zone) return false;
    // Allowed periods configured in the admin Paper Permissions screen
    const months = (c.allowedMonths || "").split(",").map((s) => s.trim()).filter(Boolean);
    if (paper_type === "formative" && months.length > 0 && !months.includes(month || "")) return false;
    const sems = (c.allowedSemesters || "").split(",").map((s) => s.trim()).filter(Boolean);
    if (paper_type === "semester" && sems.length > 0 && !sems.includes(semester || "")) return false;
    // Schedule window: when both start and end are set, generation must fall inside it
    const nowMs = Date.now();
    if (c.scheduleStart && nowMs < c.scheduleStart.getTime()) return false;
    if (c.scheduleEnd && nowMs > c.scheduleEnd.getTime()) return false;
    return true;
  });
  if (!allowed) {
    return NextResponse.json(
      { error: "Paper generation is not enabled for this selection." },
      { status: 422 }
    );
  }

  const [grade, subject, school] = await Promise.all([
    prisma.grade.findUnique({ where: { id: grade_id } }),
    prisma.subject.findUnique({ where: { id: subject_id } }),
    prisma.school.findUnique({ where: { id: session.schoolId } }),
  ]);
  if (!grade || !subject || !school) {
    return NextResponse.json({ error: "Invalid grade or subject." }, { status: 422 });
  }

  // Paper structure: the ACTIVE admin-designed blueprint for this paper
  // type wins; the built-in defaults are only the fallback when the admin
  // has not created one yet.
  // 1) Admin "Paper Formats" (latest version for this grade + subject + type)
  const paperFormat = await prisma.paperFormat.findFirst({
    where: { gradeId: grade_id, subjectId: subject_id, paperType: paper_type },
    orderBy: { version: "desc" },
  });
  // 2) Admin paper blueprints (legacy, still supported) 3) built-in defaults
  const blueprint = await prisma.paperBlueprint.findFirst({
    where: { paperType: paper_type, isActive: true },
    orderBy: [{ academicYear: "desc" }, { updatedAt: "desc" }],
  });
  const bp = paperFormat && paperFormat.totalQuestions > 0
    ? { MCQ: paperFormat.totalMcq, RRQ: paperFormat.totalRrq, ERQ: paperFormat.totalErq }
    : blueprint
    ? {
        MCQ: blueprint.mcqCount,
        RRQ: blueprint.rrqCount,
        ERQ: blueprint.erqCount,
      }
    : BLUEPRINT[paper_type];
  const picked: { id: number; type: string }[] = [];

  for (const [type, count] of Object.entries(bp)) {
    if (count === 0) continue;
    // Pick `count` random active items of this type for grade+subject.
    // Prisma parameterizes everything — no raw SQL.
    const items = await prisma.itemBankQuestion.findMany({
      where: {
        gradeId: grade_id,
        subjectId: subject_id,
        type,
        isActive: true,
      },
      select: { id: true },
    });
    // deterministic-ish shuffle then take count
    const shuffled = items
      .map((v) => ({ v, sort: Math.random() }))
      .sort((a, b) => a.sort - b.sort)
      .map(({ v }) => v);
    picked.push(...shuffled.slice(0, count).map((v) => ({ id: v.id, type })));
  }

  if (picked.length === 0) {
    return NextResponse.json(
      { error: `No questions found in the item bank for ${grade.name} ${subject.name}.` },
      { status: 422 }
    );
  }

  const rows = await prisma.itemBankQuestion.findMany({
    where: { id: { in: picked.map((p) => p.id) } },
  });
  const byId = new Map(rows.map((r) => [r.id, r]));

  const items = picked
    .map((p) => byId.get(p.id))
    .filter((r): r is NonNullable<typeof r> => Boolean(r))
    .map((r) => {
      const useUrdu = subject.hasUrdu && Boolean(r.questionUr);
      return {
        id: r.id,
        item_type: r.type,
        item_description: useUrdu ? r.questionUr : r.questionEn,
        option_a: useUrdu ? r.optionAUr : r.optionAEn,
        option_b: useUrdu ? r.optionBUr : r.optionBEn,
        option_c: useUrdu ? r.optionCUr : r.optionCEn,
        option_d: useUrdu ? r.optionDUr : r.optionDEn,
        correct_answer: r.correctOption,
        possible_answers: r.answerNotes,
        stimulus: null as string | null,
        item_image: null as string | null,
        total_marks: r.marks,
        option_type: "text",
        is_urdu: useUrdu,
      };
    })
    // Keep sections in order MCQ → RRQ → ERQ
    .sort((a, b) => {
      const order = { MCQ: 0, RRQ: 1, ERQ: 2 } as Record<string, number>;
      return (order[a.item_type] ?? 9) - (order[b.item_type] ?? 9);
    });

  const totalMarks = items.reduce((sum, q) => sum + (q.total_marks || 0), 0);
  const academicYear = school.currentAcademicYear;

  const mcqCount = items.filter((i) => i.item_type === "MCQ").length;
  const rrqCount = items.filter((i) => i.item_type === "RRQ").length;
  const erqCount = items.filter((i) => i.item_type === "ERQ").length;
  const paperRow = await prisma.paper.create({
    data: {
      schoolId: school.id,
      tehsilName: school.tehsil,
      gradeId: grade.id,
      subjectId: subject.id,
      academicYear,
      paperType: paper_type,
      month: paper_type === "formative" ? (month || "") : "",
      semester: paper_type === "semester" ? (semester === "Fall" ? 2 : 1) : (semester === "Fall" ? 2 : 1),
      medium: subject.hasUrdu ? "Urdu" : "English",
      formatVersion: paperFormat?.version ?? 1,
      totalMarks,
      totalQuestions: items.length,
      mcqCount,
      rrqCount,
      erqCount,
      crqCount: rrqCount + erqCount,
      itemIds: JSON.stringify(items.map((i) => i.id)),
      createdBy: "school",
    },
  });
  await logEvent({
    actionType: "generate_paper",
    description: "Generated paper ID: " + paperRow.id,
    schoolId: school.id,
    schoolName: school.name,
    tehsilName: school.tehsil,
  });

  return NextResponse.json({
    grade: grade.name,
    subject: subject.name,
    paper_type,
    month: month || null,
    semester: semester || null,
    academic_year: academicYear,
    total_marks: totalMarks,
    tehsil_id: null,
    tehsil: school.tehsil,
    format_version: paperFormat?.version ?? null,
    paper_id: paperRow.id,
    // Blueprint meta (professional paper layout)
    blueprint_name: blueprint?.name ?? null,
    time_minutes: blueprint?.timeMinutes ?? null,
    instructions: blueprint?.instructions ?? "",
    items,
  });
}
