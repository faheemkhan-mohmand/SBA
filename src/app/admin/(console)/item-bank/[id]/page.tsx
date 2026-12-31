/**
 * SBA Portal
 * /admin/item-bank/[id] — "Question Details" (live View Items → View).
 * Shows subject, grade, type, category, difficulty, zone, skill, question
 * text, options + correct answer, rubric, total marks and images.
 */
import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/db";

export const dynamic = "force-dynamic";

export default async function AdminItemViewPage({ params }: { params: Promise<{ id: string }> }) {
  const id = Number((await params).id);
  if (!Number.isInteger(id) || id <= 0) notFound();
  const item = await prisma.itemBankQuestion.findUnique({
    where: { id },
    include: { grade: { select: { name: true } }, subject: { select: { name: true } } },
  });
  if (!item) notFound();

  const options: { label: string; text: string | null; image: string | null }[] = [
    { label: "A", text: item.optionAEn, image: item.optionAImage },
    { label: "B", text: item.optionBEn, image: item.optionBImage },
    { label: "C", text: item.optionCEn, image: item.optionCImage },
    { label: "D", text: item.optionDEn, image: item.optionDImage },
  ];

  return (
    <>
      <div className="admin-page-head">
        <div>
          <h4>Question Details</h4>
          <p className="admin-page-sub">Item #{item.id} · {item.subject.name} · {item.grade.name}</p>
        </div>
        <Link href="/admin/item-bank" className="btn btn-sm btn-outline-secondary"><i className="fas fa-arrow-left mr-1" /> Back</Link>
      </div>

      <div className="row">
        <div className="col-lg-8 mb-4">
          <div className="admin-card">
            <div className="card-header"><h6 className="mb-0 font-weight-bold"><i className="fas fa-circle-question mr-2 text-success" /> Question</h6></div>
            <div className="card-body">
              <div className="mb-3" style={{ whiteSpace: "pre-line", fontSize: "1rem", color: "#1c2a22" }}>{item.questionEn}</div>
              {item.itemImage ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={item.itemImage} alt="Question image" className="img-fluid rounded border mb-3" style={{ maxHeight: 260 }} />
              ) : null}
              {item.type === "MCQ" ? (
                <div className="mb-3">
                  {options.map((o) => (
                    <div key={o.label} className="d-flex gap-2 mb-1 small">
                      <strong>{o.label}.</strong>
                      <span className={item.correctOption === o.label ? "text-success font-weight-bold" : ""}>
                        {o.text || (o.image ? "Image option" : "—")}
                        {item.correctOption === o.label ? " ✓" : ""}
                      </span>
                      {o.image ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={o.image} alt={"Option " + o.label} className="rounded border" style={{ height: 46 }} />
                      ) : null}
                    </div>
                  ))}
                </div>
              ) : null}
              {item.rubric ? (
                <>
                  <div className="admin-field-label">Rubric</div>
                  <div className="small" style={{ whiteSpace: "pre-line" }}>{item.rubric}</div>
                </>
              ) : null}
              {item.possibleAnswers ? (
                <>
                  <div className="admin-field-label mt-3">Possible Answers</div>
                  <div className="small" style={{ whiteSpace: "pre-line" }}>{item.possibleAnswers}</div>
                </>
              ) : null}
              {item.markingHints ? (
                <>
                  <div className="admin-field-label mt-3">Marking Hints</div>
                  <div className="small" style={{ whiteSpace: "pre-line" }}>{item.markingHints}</div>
                </>
              ) : null}
            </div>
          </div>
        </div>

        <div className="col-lg-4 mb-4">
          <div className="admin-card h-100">
            <div className="card-header"><h6 className="mb-0 font-weight-bold"><i className="fas fa-list mr-2 text-success" /> Details</h6></div>
            <div className="card-body">
              <dl className="admin-dl row">
                <dt className="col-6">Subject</dt><dd className="col-6">{item.subject.name}</dd>
                <dt className="col-6">Grade</dt><dd className="col-6">{item.grade.name}</dd>
                <dt className="col-6">Type</dt><dd className="col-6">{item.type}</dd>
                <dt className="col-6">Category</dt><dd className="col-6">{item.category || "—"}</dd>
                <dt className="col-6">Difficulty</dt><dd className="col-6">{item.difficulty ? item.difficulty.charAt(0).toUpperCase() + item.difficulty.slice(1) : "—"}</dd>
                <dt className="col-6">Zone</dt><dd className="col-6">{item.zone || "—"}</dd>
                <dt className="col-6">Month</dt><dd className="col-6">{item.month || "—"}</dd>
                <dt className="col-6">Semester</dt><dd className="col-6">{item.semester || "—"}</dd>
                <dt className="col-6">Skill</dt><dd className="col-6">{item.skill || "-"}</dd>
                <dt className="col-6">SLO</dt><dd className="col-6">{item.slo || "—"} {item.sloNo ? "(" + item.sloNo + ")" : ""}</dd>
                <dt className="col-6">Total Marks</dt><dd className="col-6 font-weight-bold">{item.totalMarks || item.marks}</dd>
              </dl>
              <div className="d-flex gap-2 mt-3 flex-wrap">
                <Link href={"/admin/item-bank/" + item.id + "/edit"} className="btn btn-sm btn-primary"><i className="fas fa-pen mr-1" /> Edit</Link>
                <Link href="/admin/item-bank" className="btn btn-sm btn-outline-secondary"><i className="fas fa-arrow-left mr-1" /> Back</Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
