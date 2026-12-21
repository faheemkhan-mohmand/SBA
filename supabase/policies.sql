-- SBA Portal — Community Project
-- Optional Row Level Security policies (defense in depth).
--
-- The app already enforces tenancy in the service layer (every query is
-- school-scoped and re-checks ownership). Apply these policies if you
-- also want the database itself to reject cross-tenant reads when
-- accessed through Supabase's auto-generated REST/GraphQL APIs.
--
-- Run in Supabase → SQL Editor. The anon/authenticated roles get NO
-- blanket access; the app uses the direct Postgres connection.

-- Schools: no direct API access for anon/authenticated
alter table public.schools enable row level security;
alter table public.admins enable row level security;
alter table public.paper_blueprints enable row level security;

-- Students / results / papers / promotions: deny API access
-- (the app connects with the service-level Postgres role, bypassing RLS,
--  and applies per-school scoping in code).
alter table public.students enable row level security;
alter table public.results enable row level security;
alter table public.result_items enable row level security;
alter table public.papers enable row level security;
alter table public.promotion_batches enable row level security;

-- Reference data (grades, subjects, paper controls) is safe to expose
-- read-only through the API if you want it.
alter table public.grades enable row level security;
alter table public.subjects enable row level security;
alter table public.subject_grade enable row level security;
alter table public.paper_controls enable row level security;
alter table public.item_bank_questions enable row level security;

create policy "grades are readable by everyone"
  on public.grades for select using (true);
create policy "subjects are readable by everyone"
  on public.subjects for select using (true);
create policy "subject_grade is readable by everyone"
  on public.subject_grade for select using (true);
create policy "paper_controls are readable by everyone"
  on public.paper_controls for select using (true);
create policy "item bank is readable by everyone"
  on public.item_bank_questions for select using (true);

-- NOTE: if you later add Supabase Auth (auth.uid()) you can convert
-- students/results to per-school policies keyed on a schools.auth_uid
-- column — the schema is ready for it.
