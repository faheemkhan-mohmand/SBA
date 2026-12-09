# SBA Portal — Community Project

A modern, fast and secure **School Based Assessment (SBA) platform** — now a
**multi-school SaaS**: one super-admin console, unlimited schools, per-school
tenancy, item bank, paper generation with answer keys, results and promotions.

> This is a **community project** — an independent, from-scratch rebuild of the
> classic SBA portal experience (same screens, fields and workflows schools
> already know), NOT affiliated with any official portal. It ships with **zero
> built-in accounts or data**: you create the admin and the first school
> yourself on first run.

**Stack:** Next.js 15 (App Router) · TypeScript · Prisma ORM (PostgreSQL /
**Supabase**) · jose JWT sessions · bcrypt · zod · Bootstrap 4.5.2 UI matching
the original portal's design system.

---

## v2.1 — exact-clone & hardening release

- **Root `/` serves the School Login screen** (canonical: `/school/login`),
  exactly like the deployed portal — visiting the site lands straight on the
  EMIS login.
- **Live login banner (exact format)** — every active generation window is
  announced word-for-word like the deployed portal, e.g.
  *"Paper generation is enabled for Semester-2, Grade 6,7 and 8 for
  G-Science Subject for Winter Zone (Only) (2025-26)"*.
- **Semester-aware windows** — Paper Controls gained a `semester` field
  (Semester-1 / Semester-2 / Both). The school portal's Generate Papers
  screen only offers the open semester, and the generate API enforces it
  (plus the window's **zone**: a "Winter Zone only" window closes for
  Summer Zone schools).
- **"G-Science" subject** — renamed from "General Science" to match the
  portal's subject naming; the demo seed now ships G-Science sample items
  for grades 6-8 (full 10 MCQ + 4 RRQ + 1 ERQ blueprint per grade).
- **Login brute-force protection** — 10 attempts per 5 minutes per IP on
  both `/api/auth/login` and `/api/admin/login` (in-memory limiter).
- **Content-Security-Policy + HSTS + X-DNS-Prefetch-Control** headers;
  private APIs are `no-store`.
- **Web app manifest** (PWA-ready installable metadata, theme color),
  updated `robots.txt` (private app + `/admin` fully disallowed) and
  `sitemap.xml`.
- **SEO** — canonical URLs, Open Graph + Twitter cards on public pages,
  JSON-LD (`EducationalOrganization`), descriptive keywords.
- **Fix** — portal footer is now visible on the white login card (was
  white-on-white).

---

## Features

### Platform (super-admin console — `/admin`)
- **First-run `/setup`** — create the super-admin + first school (no hardcoded data)
- **Schools** — register schools, set/reset their EMIS login passwords, suspend or
  reactivate, edit profiles, per-school academic year, delete with cascade
- **Access everything** — every school's students, results and papers (read) from
  one place
- **Item Bank** — global question pool (MCQ / RRQ / ERQ, English + Urdu
  Nastaliq), add/edit/delete, **bulk JSON import**
- **Paper Controls** — enable/disable generation windows per paper type, grades,
  subjects and year (drives the schools' Generate Papers screen + login banner)
- **Overview** — platform stats (schools, students, results, papers, item bank)

### School portal (`/school/*` — exact SBA workflows)
- **Login** — EMIS code + password (bcrypt), signed httpOnly JWT cookie
- **Dashboard** — school profile, stats, head teacher, change password
- **Add Students** — manual entry (auto Student ID `{EMIS}-C{grade}-{roll}`) + Excel import
- **Manage Students** — filter by year / grade / section / status / search;
  view · history · edit · delete
- **Promote Students** — bulk/single promotion to the next grade + year,
  "confirm without results" safeguard, remark, per-batch **Undo**
- **Generate Papers** — formative (monthly) & semester papers from the item
  bank: Section A (MCQ) + B (RRQ) + C (ERQ), answer key, print/download,
  **Urdu (Nastaliq) support**
- **Add Result** — per-student **per-question marks grid** with live totals,
  Excel template download/import
- **Add Manual Result** — subject total-marks mode
- **View Results** — ranked class results (Rank, Obtained, Total, Percentage,
  Status, Grade)

### Non-functional
- **Safe SQL** — 100% Prisma ORM (fully parameterized), ownership re-checks on
  every request, zod input validation everywhere
- **Tenancy** — every student/result/paper query is scoped to the signed-in
  school; admin console is a separate session surface
- **SEO** — metadata, sitemap.xml, robots.txt, JSON-LD; private app pages noindex
- **Fast** — server components, streaming, security headers, long-cached static
  assets, ~103 kB shared JS
- **Mobile friendly** — responsive off-canvas sidebar, scrollable tables,
  stacked forms (Bootstrap 4 grid + custom breakpoints)
- **Optional RLS** — `supabase/policies.sql` for database-level protection

---

## Quick start (Supabase — recommended)

1. **Create a Supabase project** (free tier works) at supabase.com
2. **Get the connection string**: Project Settings → Database → Connection
   string → URI. Use the *Transaction pooler* host (`...pooler.supabase.com:6543`)
   for serverless deploys.
3. **Configure and run**:

```bash
npm install
cp .env.example .env
#   → set DATABASE_URL to your Supabase pooler string
#   → set AUTH_SECRET (node -e "console.log(require('crypto').randomBytes(48).toString('hex'))")

npm run db:push      # creates all tables in Supabase
npm run build
npm start            # http://localhost:3000
```

4. **Open `/setup`** — create your super-admin and the first school, then sign in
   at `/admin` (console) and `/school/login` (school).

### Local quick run (SQLite, no Postgres needed)

```bash
cp .env.example .env
#   → set DATABASE_URL="file:./dev.db"
npm install
npm run db:push:local
npm run dev
```

### Optional demo data

The platform starts empty. To try paper generation immediately with sample
questions and a few students:

```bash
npm run db:seed-demo
```

---

## Item bank import format (Admin → Item Bank → Bulk JSON Import)

```json
[
  {
    "grade": "Grade-6",
    "subject": "Mathematics",
    "type": "MCQ",
    "questionEn": "What is 6 × 7?",
    "questionUr": "۶ ضرب ۷ کیا ہے؟",
    "optionAEn": "42", "optionBEn": "36", "optionCEn": "46", "optionDEn": "40",
    "optionAUr": "۴۲", "optionBUr": "۳۶", "optionCUr": "۴۶", "optionDUr": "۴۰",
    "correctOption": "A",
    "marks": 1,
    "difficulty": "easy"
  }
]
```

- `type`: `MCQ` | `RRQ` (short response) | `ERQ` (extended response)
- `grade`/`subject` are matched by name; Urdu fields, `marks` (default 1/4/8 by
  type), `difficulty` and `answerNotes` are optional
- Up to 5 000 questions per import

## Paper generation blueprint

| Paper type | Section A (MCQ) | Section B (RRQ) | Section C (ERQ) | Total |
| --- | --- | --- | --- | --- |
| Formative (monthly) | 5 × 1 | 2 × 4 | — | 13 |
| Semester (S1/S2) | 10 × 1 | 4 × 4 | 1 × 8 | 34 |

Adjust in `src/app/api/paper-generator/generate/route.ts`; enable/disable per
grade/subject in **Admin → Paper Controls**.

## Project structure

```
src/
  app/
    page.tsx                     # public landing (SEO)
    setup/                       # first-run: admin + first school
    admin/
      login/                     # console sign-in
      (console)/                 # guarded console: overview, schools,
                                 # item-bank, paper-controls
    school/
      login/ forgot-password/    # school auth pages
      (app)/                    # guarded portal: dashboard, students,
                                 # promotions, paper-generator, results, view-results
    api/
      setup/                     # first-run bootstrap
      auth/                     # school login/logout/change-password/forgot
      admin/                    # admin login, schools CRUD, item bank, paper controls
      students/                 # CRUD + Excel sample + Excel import
      promotions/               # promote + undo
      paper-generator/generate/ # paper from item bank
      results/                  # fetch-paper/store/template/import/manual
    sitemap.ts robots.ts
  components/                    # portal shell + admin console + feature forms
  lib/                           # auth (JWT), db (Prisma), reference data, years
prisma/
  schema.prisma                  # PostgreSQL (Supabase) — default
  schema.sqlite.prisma           # SQLite twin for quick local runs
  seed-demo.ts                   # OPTIONAL sample data
supabase/policies.sql            # optional RLS policies
public/assets/                   # Bootstrap 4.5.2, Font Awesome, portal theme
                                 # (green gradient design system), urdu.css, logo
```

## Operations FAQ

- **Forgot the admin password?** In Supabase SQL editor:
  delete the row from `admins` — `/setup` becomes available again — or register
  a new admin manually with a bcrypt hash.
- **School forgot its password?** Admin → Schools → Manage → Reset Password.
- **Start a new academic year?** Admin → Schools → Manage → set the Year field;
  use Promote Students inside the school portal at year end.
- **Deploy anywhere** — it's a standard Next.js app: Vercel, a VPS with
  `npm start`, Docker, etc. Keep `AUTH_SECRET` stable across restarts.

## Data & privacy

The app ships with no data. If you run it for real schools, keep the database
out of version control and follow your local data-protection rules for
student records. The optional demo seed content is synthetic.

## Community project

Maintained as a community project — improvements (item banks, Urdu content,
report cards, analytics) are welcome. Keep the code safe: parameterized
queries only, ownership checks on every request, and no secrets in git.

## License

MIT — see LICENSE.

## Logo

Two logos ship in `public/assets/img/`:
- `spa-logo.png` — the clean community-edition emblem (default)
- `spa-logo.original.png` — the original portal emblem captured from the
  public login page; copy it over `spa-logo.png` if you prefer the familiar look.
