/**
 * SBA Portal
 * Full live-parity "Item / Question Entry" form (create + edit).
 * Posts multipart/form-data so question / option images upload with the
 * question. Fields: SLO, SLO No., Subject, Grade, Semester, Zone, Month,
 * Difficulty, Category, Item Type, Skill, Image, Stem, Stimulus, Option
 * type (text/image) + options A–D, Correct answer, Possible answers,
 * Marking hints, Rubric, Total Marks.
 */
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { FormMessage, useAdminApi } from "./useAdminApi";
import { CATEGORIES, DIFFICULTIES, ITEM_TYPES, MONTHS, SEMESTER_NAMES, ZONES } from "@/lib/constants";

export interface Opt { id: number; name: string; }
export interface ItemRecord {
  id?: number;
  slo: string | null;
  sloNo: string | null;
  subjectId: number;
  gradeId: number;
  semester: string | null;
  zone: string | null;
  month: string | null;
  difficulty: string;
  category: string | null;
  type: string;
  skill: string | null;
  itemImage: string | null;
  questionEn: string;
  answerNotes: string | null;
  optionType: string;
  optionAEn: string | null;
  optionBEn: string | null;
  optionCEn: string | null;
  optionDEn: string | null;
  optionAImage: string | null;
  optionBImage: string | null;
  optionCImage: string | null;
  optionDImage: string | null;
  correctOption: string | null;
  possibleAnswers: string | null;
  markingHints: string | null;
  rubric: string | null;
  totalMarks: number;
}

const input = "form-control form-control-sm";
const label = "admin-field-label";

export default function ItemForm({ subjects, grades, item }: { subjects: Opt[]; grades: Opt[]; item?: ItemRecord }) {
  const router = useRouter();
  const { busy, msg, setMsg } = useAdminApi();
  const [itemType, setItemType] = useState<string>(item?.type ?? "MCQ");
  const [optionType, setOptionType] = useState<string>(item?.optionType ?? "text");

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const fd = new FormData(form);
    fd.set("isActive", "true");
    // marks mirrors Total Marks so the paper generator sums the right value
    const total = Number(fd.get("totalMarks") || 0);
    fd.set("marks", String(total > 0 ? total : 1));
    if (itemType !== "MCQ") {
      fd.set("correctOption", "");
      fd.set("optionAEn", ""); fd.set("optionBEn", ""); fd.set("optionCEn", ""); fd.set("optionDEn", "");
    }
    setMsg(null);
    try {
      const url = item?.id ? "/api/admin/item-bank/" + item.id : "/api/admin/item-bank";
      const res = await fetch(url, { method: item?.id ? "PUT" : "POST", body: fd });
      const data = (await res.json().catch(() => ({}))) as { success?: boolean; message?: string; item?: { id: number } };
      if (!res.ok || !data.success) {
        setMsg({ ok: false, text: data.message ?? "Could not save the item." });
        return;
      }
      setMsg({ ok: true, text: data.message ?? "Item saved." });
      if (item?.id) {
        router.push("/admin/item-bank");
        router.refresh();
      } else {
        form.reset();
        setItemType("MCQ");
        setOptionType("text");
        router.refresh();
      }
    } catch {
      setMsg({ ok: false, text: "Network error. Please try again." });
    }
  }

  return (
    <form onSubmit={onSubmit} encType="multipart/form-data">
      <FormMessage msg={msg} />

      {/* Classification */}
      <div className="admin-card mb-3">
        <div className="card-header"><h6 className="mb-0 font-weight-bold"><i className="fas fa-tags mr-2 text-success" /> Classification</h6></div>
        <div className="card-body">
          <div className="row">
            <div className="col-md-6 mb-3">
              <label className={label} htmlFor="it-slo">SLO</label>
              <input id="it-slo" name="slo" className={input} placeholder="Reads a short passage and answers questions" defaultValue={item?.slo ?? ""} maxLength={2000} />
            </div>
            <div className="col-md-2 col-6 mb-3">
              <label className={label} htmlFor="it-slo-no">SLO No.</label>
              <input id="it-slo-no" name="sloNo" className={input} placeholder="Enter SLO Number" defaultValue={item?.sloNo ?? ""} maxLength={100} />
            </div>
            <div className="col-md-2 col-6 mb-3">
              <label className={label} htmlFor="it-subject">Subject *</label>
              <select id="it-subject" name="subjectId" className={input} defaultValue={item?.subjectId ?? ""} required>
                <option value="">Select Subject</option>
                {subjects.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
              </select>
            </div>
            <div className="col-md-2 col-6 mb-3">
              <label className={label} htmlFor="it-grade">Grade *</label>
              <select id="it-grade" name="gradeId" className={input} defaultValue={item?.gradeId ?? ""} required>
                <option value="">Select Grade</option>
                {grades.map((g) => <option key={g.id} value={g.id}>{g.name}</option>)}
              </select>
            </div>
          </div>
          <div className="row">
            <div className="col-md-2 col-6 mb-3">
              <label className={label} htmlFor="it-semester">Semester</label>
              <select id="it-semester" name="semester" className={input} defaultValue={item?.semester ?? ""}>
                <option value="">Select</option>
                {SEMESTER_NAMES.map((s) => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>
            <div className="col-md-2 col-6 mb-3">
              <label className={label} htmlFor="it-zone">Zone</label>
              <select id="it-zone" name="zone" className={input} defaultValue={item?.zone ?? ""}>
                <option value="">Select</option>
                {ZONES.map((z) => <option key={z} value={z}>{z}</option>)}
              </select>
            </div>
            <div className="col-md-2 col-6 mb-3">
              <label className={label} htmlFor="it-month">Month</label>
              <select id="it-month" name="month" className={input} defaultValue={item?.month ?? ""}>
                <option value="">Select Month</option>
                {MONTHS.map((m) => <option key={m} value={m}>{m}</option>)}
              </select>
            </div>
            <div className="col-md-2 col-6 mb-3">
              <label className={label} htmlFor="it-difficulty">Difficulty</label>
              <select id="it-difficulty" name="difficulty" className={input} defaultValue={item?.difficulty ?? "medium"}>
                {DIFFICULTIES.map((d) => <option key={d} value={d}>{d.charAt(0).toUpperCase() + d.slice(1)}</option>)}
              </select>
            </div>
            <div className="col-md-2 col-6 mb-3">
              <label className={label} htmlFor="it-category">Item Category</label>
              <select id="it-category" name="category" className={input} defaultValue={item?.category ?? ""}>
                <option value="">Select</option>
                {CATEGORIES.map((c) => <option key={c} value={c}>{c === "application" ? "Application" : c === "understand" ? "Understand" : c}</option>)}
              </select>
            </div>
            <div className="col-md-2 col-6 mb-3">
              <label className={label} htmlFor="it-type">Item Type *</label>
              <select id="it-type" name="itemType" className={input} value={itemType} onChange={(e) => setItemType(e.target.value)} required>
                <option value="MCQ">MCQ</option>
                <option value="RRQ">RRQ</option>
                <option value="ERQ">ERQ</option>
              </select>
            </div>
          </div>
          <div className="row">
            <div className="col-md-4 col-6 mb-3">
              <label className={label} htmlFor="it-skill">Skill</label>
              <input id="it-skill" name="skill" className={input} placeholder="Enter Skill" defaultValue={item?.skill ?? ""} maxLength={500} />
            </div>
            <div className="col-md-4 col-6 mb-3">
              <label className={label} htmlFor="it-image">Item Image (optional)</label>
              <input id="it-image" type="file" name="item_image" accept="image/*" className={input} />
              {item?.itemImage ? <small className="form-text text-muted">Current: <a href={item.itemImage} target="_blank" rel="noreferrer">view image</a></small> : null}
            </div>
          </div>
        </div>
      </div>

      {/* Question content */}
      <div className="admin-card mb-3">
        <div className="card-header"><h6 className="mb-0 font-weight-bold"><i className="fas fa-pen mr-2 text-success" /> Question Content</h6></div>
        <div className="card-body">
          <div className="form-group mb-3">
            <label className={label} htmlFor="it-stem">Item Description / Stem *</label>
            <textarea id="it-stem" name="questionEn" className={input} rows={4} required placeholder="Write the question text here..." defaultValue={item?.questionEn ?? ""} maxLength={12000} />
          </div>
          <div className="form-group mb-1">
            <label className={label} htmlFor="it-stimulus">Stimulus</label>
            <textarea id="it-stimulus" name="stimulus" className={input} rows={2} placeholder="Enter stimulus text..." maxLength={8000} />
          </div>
        </div>
      </div>

      {/* MCQ options */}
      <div className={"admin-card mb-3" + (itemType === "MCQ" ? "" : " d-none")}>
        <div className="card-header"><h6 className="mb-0 font-weight-bold"><i className="fas fa-list-check mr-2 text-success" /> MCQ Options</h6></div>
        <div className="card-body">
          <div className="row">
            <div className="col-md-4 col-6 mb-3">
              <label className={label} htmlFor="it-option-type">Option Type</label>
              <select id="it-option-type" name="optionType" className={input} value={optionType} onChange={(e) => setOptionType(e.target.value)}>
                <option value="text">Text Options</option>
                <option value="image">Image Options</option>
              </select>
            </div>
          </div>

          {optionType === "text" ? (
            <div className="row">
              {(["A", "B", "C", "D"] as const).map((letter, idx) => {
                const key = ("option" + letter + "En") as "optionAEn" | "optionBEn" | "optionCEn" | "optionDEn";
                return (
                  <div className="col-md-6 mb-3" key={letter}>
                    <label className={label} htmlFor={"it-opt-" + letter}>Option {letter} {idx < 2 ? "*" : ""}</label>
                    <input id={"it-opt-" + letter} name={key} className={input} placeholder={"Option " + letter} defaultValue={item?.[key] ?? ""} required={itemType === "MCQ" && idx < 2} maxLength={2000} />
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="row">
              {(["A", "B", "C", "D"] as const).map((letter, idx) => {
                const key = ("option_" + letter.toLowerCase() + "_image") as "option_a_image" | "option_b_image" | "option_c_image" | "option_d_image";
                const curKey = ("option" + letter + "Image") as "optionAImage" | "optionBImage" | "optionCImage" | "optionDImage";
                return (
                  <div className="col-md-6 mb-3" key={letter}>
                    <label className={label} htmlFor={"it-opt-img-" + letter}>Option {letter} Image {idx < 2 ? "*" : ""}</label>
                    <input id={"it-opt-img-" + letter} type="file" name={key} accept="image/*" className={input} required={itemType === "MCQ" && idx < 2} />
                    {item?.[curKey] ? <small className="form-text text-muted">Current: <a href={item[curKey] as string} target="_blank" rel="noreferrer">view image</a></small> : null}
                  </div>
                );
              })}
            </div>
          )}

          <div className="row">
            <div className="col-md-3 col-6 mb-3">
              <label className={label} htmlFor="it-correct">Correct Answer</label>
              <select id="it-correct" name="correctOption" className={input} defaultValue={item?.correctOption ?? ""} required={itemType === "MCQ"}>
                <option value="">Select</option>
                {["A", "B", "C", "D"].map((l) => <option key={l} value={l}>{l}</option>)}
              </select>
            </div>
          </div>
        </div>
      </div>

      {/* Rubric / answers */}
      <div className="admin-card mb-3">
        <div className="card-header"><h6 className="mb-0 font-weight-bold"><i className="fas fa-clipboard-check mr-2 text-success" /> Marking &amp; Rubric</h6></div>
        <div className="card-body">
          <div className="row">
            <div className="col-md-6 mb-3">
              <label className={label} htmlFor="it-possible">Possible Answers</label>
              <textarea id="it-possible" name="possibleAnswers" className={input} rows={2} maxLength={8000} />
            </div>
            <div className="col-md-6 mb-3">
              <label className={label} htmlFor="it-hints">Marking Hints</label>
              <textarea id="it-hints" name="markingHints" className={input} rows={2} maxLength={8000} />
            </div>
            <div className="col-md-8 mb-3">
              <label className={label} htmlFor="it-rubric">Rubric</label>
              <textarea id="it-rubric" name="rubric" className={input} rows={2} defaultValue={item?.rubric ?? ""} maxLength={8000} />
            </div>
            <div className="col-md-2 col-6 mb-3">
              <label className={label} htmlFor="it-marks">Total Marks</label>
              <input id="it-marks" name="totalMarks" type="number" min={0} max={100} step={1} className={input} defaultValue={item?.totalMarks ?? 0} />
            </div>
          </div>
        </div>
      </div>

      <div className="d-flex gap-2 flex-wrap">
        <button type="submit" className="btn btn-success" disabled={busy}>
          <i className={busy ? "fas fa-spinner fa-spin mr-1" : "fas fa-save mr-1"} /> {busy ? "Saving…" : item?.id ? "Update" : "Save Item"}
        </button>
        <button type="reset" className="btn btn-light border" onClick={() => { setItemType(item?.type ?? "MCQ"); setOptionType(item?.optionType ?? "text"); }}>Clear</button>
        {item?.id ? <button type="button" className="btn btn-light border" onClick={() => router.push("/admin/item-bank")}>Cancel</button> : null}
      </div>
    </form>
  );
}
