# SBA Portal — Community Project (v3.1.0)

Exact functional clone of the School Based Assessment (SBA) portal —
Next.js 15 + Prisma, multi-school SaaS with super-admin console.

## Quick start (local, SQLite)

```bash
npm install
cp .env.example .env                       # then set DATABASE_URL="file:./dev.db" + AUTH_SECRET
npm run db:generate:local
npm run db:push:local
npm run dev                                # http://localhost:3000
```

Open http://localhost:3000 → you are redirected to **/setup** (first run only):
create the **super-admin (email + password)** and your **first school (EMIS + password)**.
Nothing is pre-seeded: no accounts, no students, no questions.

- Dual login page → /  or  /school/login  (tabs: School EMIS + Admin email)
- School login    → /school/login  (EMIS code + password)
- Admin login     → /admin/login   (email + password, direct link)

## Production (Supabase / any PostgreSQL)

```bash
cp .env.example .env    # DATABASE_URL = Supabase pooled connection string
npm install
npm run db:generate     # uses prisma/schema.prisma (PostgreSQL)
npm run db:push
npm run build && npm start
```

## Key features

| Area | Route | Notes |
| --- | --- | --- |
| Dual login | / and /school/login | Tabbed login: School (EMIS + password) and Admin (email + password) on one page |
| School portal | /school/* | Dashboard, students CRUD + Excel import, promotions (undoable), paper generator (blueprint-driven, MCQ/RRQ/ERQ, paper + answer key PDFs), manual + Excel results, view results, school settings (self-service profile) |
| Admin console | /admin/* | Schools management, item bank (EN/UR, Excel import), paper blueprints (professional paper structures: counts/duration/instructions), paper controls (windows: type/semester/grades/subjects/zone/year), results overview (platform-wide analytics), password resets |
| Security | — | Prisma parameterized SQL, bcrypt, signed JWT cookies, per-IP rate limit, CSP/HSTS headers, Zod validation, no hardcoded accounts |
| SEO | — | robots.txt, sitemap.xml, manifest, JSON-LD, Open Graph |
| Mobile | — | Off-canvas sidenav drawer + overlay (375px verified) |

## Admin controls everything

Paper-generation windows, active semesters, grades, subjects, zones,
school suspension and password resets are managed at /admin — nothing
is hardcoded or permanently disabled.
