/**
 * SBA Portal
 * GET /api/admin/admin-paper-generator/download-paper?paper_id=ID&mode=paper|key
 * Returns a standalone, print-ready A4 HTML document for the generated
 * paper or its answer key (use the browser's "Save as PDF" / print dialog).
 * Admins can download any paper; schools can download their own papers.
 */
import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getAdminSession } from "@/lib/auth";
import { getSession } from "@/lib/auth";

function esc(v: unknown): string {
  return String(v ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

export async function GET(request: NextRequest) {
  const admin = await getAdminSession();
  const session = admin ? null : await getSession();
  if (!admin && !session) return NextResponse.json({ success: false, message: "Authentication required." }, { status: 401 });

  const sp = request.nextUrl.searchParams;
  const paperId = Number(sp.get("paper_id"));
  const mode = sp.get("mode") === "key" ? "key" : "paper";
  if (!Number.isInteger(paperId) || paperId <= 0) {
    return NextResponse.json({ success: false, message: "Invalid paper id." }, { status: 400 });
  }
  const paper = await prisma.paper.findUnique({
    where: { id: paperId },
    include: { grade: true, subject: true, school: true },
  });
  if (!paper) return NextResponse.json({ success: false, message: "Paper not found." }, { status: 404 });
  if (!admin && paper.schoolId !== session?.schoolId) {
    return NextResponse.json({ success: false, message: "Not allowed." }, { status: 403 });
  }

  let ids: number[] = [];
  try { ids = (JSON.parse(paper.itemIds) as number[]).map(Number).filter((n) => Number.isInteger(n)); } catch { ids = []; }
  const rows = ids.length ? await prisma.itemBankQuestion.findMany({ where: { id: { in: ids } } }) : [];
  const byId = new Map(rows.map((r) => [r.id, r]));
  const order = { MCQ: 0, RRQ: 1, ERQ: 2 } as Record<string, number>;
  const items = ids.map((id) => byId.get(id)).filter((r): r is NonNullable<typeof r> => Boolean(r)).sort((a, b) => (order[a.type] ?? 9) - (order[b.type] ?? 9) || a.id - b.id);

  const isUrdu = paper.medium === "Urdu" || paper.subject.hasUrdu;
  const typeLabel = paper.paperType === "formative" ? "Formative" : "Semester";
  const termLabel = paper.paperType === "formative" ? (paper.month || "") : (paper.semester === 2 ? "Fall" : "Spring");
  const schoolName = paper.school?.name ?? "SBA Portal";
  const tehsilName = paper.tehsilName ?? paper.school?.tehsil ?? "";

  const sections = (["MCQ", "RRQ", "ERQ"] as const).map((t) => ({ type: t, items: items.filter((i) => i.type === t) })).filter((s) => s.items.length > 0);
  const sectionTitle: Record<string, string> = { MCQ: "Section A – Multiple Choice Questions", RRQ: "Section B – Short Response Questions (RRQ)", ERQ: "Section C – Extended Response Questions (ERQ)" };
  const urduNum = (n: number) => String(n).replace(/[0-9]/g, (d) => "۰۱۲۳۴۵۶۷۸۹"[Number(d)]);

  let body = "";
  if (mode === "paper") {
    body += '<div class="head"><div class="school">' + esc(schoolName) + "</div>";
    if (tehsilName) body += '<div class="tehsil">' + esc(tehsilName) + "</div>";
    body += '<h1>SCHOOL BASED ASSESSMENT — ' + esc(typeLabel.toUpperCase()) + " — " + esc(paper.academicYear) + "</h1>";
    body += '<div class="meta"><span><b>Class:</b> ' + esc(paper.grade.name) + "</span><span><b>Subject:</b> " + esc(paper.subject.name) + "</span><span><b>Paper Type:</b> " + esc(typeLabel) + "</span><span><b>Term:</b> " + esc(termLabel) + "</span><span><b>Academic Year:</b> " + esc(paper.academicYear) + '</span><span><b>Total Marks:</b> ' + paper.totalMarks + '</span><span><b>Total Questions:</b> ' + items.length + "</span></div></div>";
    let qNo = 1;
    for (const sec of sections) {
      body += '<h2>' + esc(sectionTitle[sec.type]) + " (" + sec.items.length + " Questions)</h2>";
      for (const it of sec.items) {
        const useUrdu = isUrdu && Boolean(it.questionUr);
        const num = useUrdu ? urduNum(qNo) : "Q" + qNo;
        body += '<div class="q"><div class="qt"><b>' + num + ".</b> " + esc(useUrdu ? it.questionUr : it.questionEn) + ' <span class="marks">[' + it.marks + " Marks]</span></div>";
        if (it.type === "MCQ") {
          body += '<div class="opts">';
          const opts: [string, string | null][] = [["A", useUrdu ? it.optionAUr : it.optionAEn], ["B", useUrdu ? it.optionBUr : it.optionBEn], ["C", useUrdu ? it.optionCUr : it.optionCEn], ["D", useUrdu ? it.optionDUr : it.optionDEn]];
          for (const [l, t] of opts) if (t) body += "<span><b>" + l + ".</b> " + esc(t) + "</span>";
          body += "</div>";
        } else {
          body += '<div class="lines"></div>';
        }
        body += "</div>";
        qNo += 1;
      }
    }
  } else {
    body += '<div class="head"><div class="school">' + esc(schoolName) + '</div><h1>ANSWER KEY — ' + esc(typeLabel.toUpperCase()) + " — " + esc(paper.academicYear) + "</h1>";
    body += '<div class="meta"><span><b>Class:</b> ' + esc(paper.grade.name) + "</span><span><b>Subject:</b> " + esc(paper.subject.name) + "</span><span><b>Term:</b> " + esc(termLabel) + "</span><span><b>Total Marks:</b> " + paper.totalMarks + "</span></div></div>";
    let qNo = 1;
    for (const sec of sections) {
      body += "<h2>" + esc(sectionTitle[sec.type]) + "</h2>";
      for (const it of sec.items) {
        const useUrdu = isUrdu && Boolean(it.questionUr);
        const num = useUrdu ? urduNum(qNo) : "Q" + qNo;
        body += '<div class="q"><div class="qt"><b>' + num + ".</b> " + esc(useUrdu ? it.questionUr : it.questionEn) + "</div>";
        if (it.type === "MCQ") body += '<div class="ans"><b>Correct Answer:</b> ' + esc(it.correctOption ?? "—") + "</div>";
        else {
          if (it.rubric) body += '<div class="ans"><b>Rubric:</b> ' + esc(it.rubric) + "</div>";
          if (it.possibleAnswers || it.answerNotes) body += '<div class="ans"><b>Possible Answer:</b> ' + esc(it.possibleAnswers || it.answerNotes) + "</div>";
          if (it.markingHints) body += '<div class="ans"><b>Marking Hints:</b> ' + esc(it.markingHints) + "</div>";
        }
        body += "</div>";
        qNo += 1;
      }
    }
  }

  const html = '<!DOCTYPE html><html lang="' + (isUrdu ? "ur" : "en") + '"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>' + esc((mode === "key" ? "Answer Key" : "Paper") + " — " + paper.grade.name + " " + paper.subject.name) + "</title><style>" +
    "@page{size:A4;margin:14mm}*{box-sizing:border-box}body{font-family:'Segoe UI',Tahoma,Arial,sans-serif;color:#111;margin:0;padding:18px;line-height:1.45;font-size:13px}" +
    ".head{text-align:center;border-bottom:2px solid #111;padding-bottom:10px;margin-bottom:14px}.school{font-size:18px;font-weight:700}.tehsil{font-size:12px;color:#333}" +
    "h1{font-size:14px;letter-spacing:.5px;margin:8px 0 6px}h2{font-size:13px;background:#f1f5f2;border-left:4px solid #2f7a44;padding:5px 8px;margin:16px 0 8px}" +
    ".meta{display:flex;flex-wrap:wrap;gap:4px 16px;justify-content:center;font-size:12px}.q{padding:6px 0;border-bottom:1px dashed #d5ddd7}.qt{font-size:13px}.marks{color:#555;font-size:11px;white-space:nowrap}" +
    ".opts{display:grid;grid-template-columns:1fr 1fr;gap:2px 18px;margin-top:4px;font-size:12.5px}.lines{height:46px;border-bottom:1px solid #ddd;margin-top:6px}" +
    ".ans{margin-top:3px;font-size:12px;color:#222}@media print{.noprint{display:none}body{padding:0}}</style></head><body>" + body +
    '<div class="noprint" style="text-align:center;margin-top:24px"><button onclick="window.print()" style="padding:10px 22px;font-size:14px;background:#2f7a44;color:#fff;border:0;border-radius:8px;cursor:pointer">Print / Save as PDF</button></div>' +
    "<script>window.addEventListener('load',function(){setTimeout(function(){try{window.print()}catch(e){}},300)})</script></body></html>";

  return new NextResponse(html, { headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store" } });
}
