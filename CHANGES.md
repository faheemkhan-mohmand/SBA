# SBA Portal — v3.1 "SaaS Complete" Changelog

Upgrade from v3.0 → v3.1. Everything below is live-tested end-to-end
(75/75 automated checks passing, including backend SQL verification of
every database write).

## 1. Unified Dual-Role Login Page (the big fix)

**Problem:** the login page only had the school form (EMIS + password) —
there was no visible way for platform admins to sign in.

**Fix:** `/` and `/school/login` now show a tabbed card:

- 🏫 **School Login** — EMIS code + password (unchanged flow)
- 🛡️ **Admin Login** — email + password (super-admin console)

Both forms are always mounted (CSS tab switching, so typed input survives
tab switches). The standalone `/admin/login` still works as a direct
entry point. Brute-force rate limiting applies to both roles.

## 2. Professional Paper Blueprints (admin controls the paper design)

New `PaperBlueprint` model + admin console page (`/admin/blueprints`):

- Design paper structures: MCQ / RRQ / ERQ counts, exam duration
  (minutes) and printed instructions
- The ACTIVE blueprint for a paper type drives the school paper
  generator — e.g. 8 MCQ + 3 RRQ + 1 ERQ, 75 minutes, with a custom
  instructions box
- Full CRUD: create, edit, activate/deactivate, delete
- Fallback: if no active blueprint exists for a type, the built-in
  defaults apply (Semester 10/4/1 · Formative 5/2/0)
- Marks per question stay on the item-bank questions, so results
  validation is never affected by blueprint changes

## 3. Professional Exam Paper Layout (paper generator upgrade)

Generated papers now print like real exam papers:

- Formal header: "SCHOOL BASED ASSESSMENT — {type} — {year}", school,
  tehsil, class, subject, term, total marks, **time allowed**, blueprint name
- Admin-defined **instructions box** on the paper
- Section headers show question count + marks subtotal, e.g.
  "Section A – Multiple Choice Questions (8 Questions · 8 Marks)"
- Urdu (Nastaliq) support unchanged

## 4. School Self-Service Settings (`/school/settings`)

Schools can now edit their own profile data:

- Editable: school name, head teacher, phone, email, district, tehsil
- Read-only (admin-controlled): EMIS code, level, zone, academic year,
  suspension status — clearly marked in the UI
- `PATCH /api/school/profile` (school-session only, Zod-validated);
  the session cookie is re-issued so the sidebar shows the new name
  immediately

## 5. Platform-Wide Results Overview (`/admin/results`)

New admin analytics page — "control everything" visibility:

- Every recorded result across ALL schools (latest 300)
- Filter by school and paper type
- Stats cards: total results, schools reporting, average obtained marks
- Per-row: school, student + roll code, grade, subject, type, semester,
  obtained/total, %, letter grade (A+…F), entry mode, date

## 6. Navigation & Version

- School sidebar: new **School Settings** item
- Admin sidebar: new **Paper Blueprints** and **Results Overview** items
- Version bumped to 3.1.0 (package.json + admin console footer)

## Database Migration (deployment)

One new table: `paper_blueprints`.

- **SQLite (local):** `npm run db:push:local`
- **PostgreSQL / Supabase (production):** `npm run db:push`
  (or add the model via `prisma migrate dev --name add-paper-blueprints`)

No existing table changes — the upgrade is safe for live data.

## Full E2E Test Coverage (75 checks, all passing)

`scripts/sba-e2e-v31.py` verifies the whole SaaS flow live, with direct
SQL verification of the database:

1. Dual login page renders both role forms + tabs (root and /school/login)
2. First-run setup: admin + school + 855 starter item-bank questions
3. School login + all 9 school pages (incl. new settings page)
4. School profile edit → SQL row verification (name/headTeacher/phone/tehsil
   updated; EMIS/level untouched); invalid input rejected
5. Admin login + all 6 admin pages (incl. new blueprints + results)
6. Blueprint create → SQL structure check; PATCH rename/recount; toggle;
   all-zero rejected
7. School paper generation driven by the ADMIN blueprint (8/3/1 mix,
   75 minutes, instructions in response + papers row in SQL); formative
   fallback to defaults
8. Students created (auto roll codes in SQL) → results stored (rows +
   per-question result_items in SQL); over-max marks rejected
9. Admin results overview lists platform data; school/type filters work
10. Security: school session blocked from /admin (307); admin session
    blocked from school app (307); school cookie blocked from admin API
    (401); anonymous blocked (401); wrong passwords (401); setup locked
    after first run (403)
11. Blueprint delete → SQL row-count verification

## Changed / Added Files (v3.0 → v3.1)

**New (13):**
- `src/components/DualLoginTabs.tsx`
- `src/components/SchoolProfileForm.tsx`
- `src/components/admin/BlueprintManager.tsx`
- `src/app/school/(app)/settings/page.tsx`
- `src/app/api/school/profile/route.ts`
- `src/app/api/admin/blueprints/route.ts`
- `src/app/api/admin/blueprints/[id]/route.ts`
- `src/app/admin/(console)/blueprints/page.tsx`
- `src/app/admin/(console)/results/page.tsx`
- `CHANGES.md`

**Modified (11):**
- `prisma/schema.prisma` — PaperBlueprint model
- `prisma/schema.sqlite.prisma` — PaperBlueprint model (twin)
- `src/components/SchoolLoginScreen.tsx` — dual login tabs, header copy
- `src/components/PaperGenerator.tsx` — blueprint meta + professional layout
- `src/components/Sidebar.tsx` — School Settings link
- `src/components/admin/AdminShell.tsx` — 2 new menu items, v3.1 footer
- `src/app/globals.css` — login tabs + paper layout styles
- `src/app/page.tsx` — dual login metadata
- `src/app/school/login/page.tsx` — dual login metadata
- `src/app/api/paper-generator/generate/route.ts` — blueprint-driven structure
- `package.json` — v3.1.0
- `DEPLOYMENT.md` — feature table updated
