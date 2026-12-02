-- Zada Zada PMS — Supabase schema
-- Already applied to project mhfhfnllbiglvfjzwxtc. For a fresh project: paste into SQL Editor and run once.
--
-- Access rules (enforced by the database, not just the app):
--   * Employees see their own goals, self-rate themselves, and update progress on their own goals.
--   * Reviewers (the person set as reviewer_id) see and rate their own team.
--   * Admins (Kushi, Bharath Kumar, Zuhaib Zafar) see everyone, calibration and increments.
--   * Nobody rates themselves as reviewer. An employee sees the reviewer rating only after it is released.
--
-- BEFORE RUNNING: check the four admin/reviewer emails marked "CONFIRM" in the seed section below.
-- People with no email can't sign in yet; an admin adds their email in the app's Directory tab.

-- ───────── Tables ─────────
create table public.employees (
  id bigint generated always as identity primary key,
  name text not null,
  email text unique check (email = lower(email)),
  dept text not null,
  designation text,
  doj date not null,
  reviewer_id bigint references public.employees(id),
  role text not null default 'employee' check (role in ('employee','reviewer','admin')),
  rated boolean not null default true,
  active boolean not null default true
);

create table public.goals (
  employee_id bigint not null references public.employees(id) on delete cascade,
  fy text not null,
  data jsonb not null,               -- { g: [ {k,kpi,t,u,w,st,p} ], c: [ {k,d,w} ] }
  updated_at timestamptz not null default now(),
  updated_by text default (auth.jwt() ->> 'email'),
  primary key (employee_id, fy)
);

create table public.self_reviews (
  employee_id bigint not null references public.employees(id) on delete cascade,
  fy text not null,
  half text not null check (half in ('H1','H2')),
  data jsonb not null,               -- { s: {itemKey: 1-5}, note }
  updated_at timestamptz not null default now(),
  primary key (employee_id, fy, half)
);

create table public.reviews (
  employee_id bigint not null references public.employees(id) on delete cascade,
  fy text not null,
  half text not null check (half in ('H1','H2')),
  data jsonb not null,               -- { m: {itemKey: 1-5}, a, d }
  released boolean not null default false,
  updated_at timestamptz not null default now(),
  updated_by text default (auth.jwt() ->> 'email'),
  primary key (employee_id, fy, half)
);

create table public.settings (
  key text primary key,
  value jsonb not null
);

-- ───────── Helper functions (security definer so policies don't recurse) ─────────
create or replace function public.my_id() returns bigint
language sql stable security definer set search_path = public as $$
  select id from employees where email = lower(auth.jwt() ->> 'email') and active
$$;

create or replace function public.is_admin() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from employees where id = my_id() and role = 'admin')
$$;

create or replace function public.can_see(emp bigint) returns boolean
language sql stable security definer set search_path = public as $$
  select emp = my_id() or is_admin()
      or exists (select 1 from employees where id = emp and reviewer_id = my_id())
$$;

-- An employee can also see their own reviewer's directory row (name only matters, but RLS is per row).
create or replace function public.my_reviewer_id() returns bigint
language sql stable security definer set search_path = public as $$
  select reviewer_id from employees where id = my_id()
$$;

create or replace function public.can_review(emp bigint) returns boolean
language sql stable security definer set search_path = public as $$
  select emp <> coalesce(my_id(), -1) and (is_admin()
      or exists (select 1 from employees where id = emp and reviewer_id = my_id()))
$$;

-- Employees (and reviewers) update one goal's status and progress without touching anything else.
create or replace function public.set_progress(emp bigint, p_fy text, idx int, st int, pr int) returns void
language plpgsql security definer set search_path = public as $$
begin
  if not (emp = my_id() or can_review(emp)) then raise exception 'not allowed'; end if;
  if st not between 0 and 4 or pr not between 0 and 100 then raise exception 'invalid value'; end if;
  update goals
     set data = jsonb_set(jsonb_set(data, array['g', idx::text, 'st'], to_jsonb(st)),
                          array['g', idx::text, 'p'], to_jsonb(pr)),
         updated_at = now(), updated_by = auth.jwt() ->> 'email'
   where employee_id = emp and fy = p_fy and idx >= 0 and idx < jsonb_array_length(data -> 'g');
  if not found then raise exception 'goal not found'; end if;
end $$;

revoke all on function public.my_id(), public.is_admin(), public.can_see(bigint), public.can_review(bigint), public.my_reviewer_id(),
  public.set_progress(bigint, text, int, int, int) from public, anon;
grant execute on function public.my_id(), public.is_admin(), public.can_see(bigint), public.can_review(bigint), public.my_reviewer_id(),
  public.set_progress(bigint, text, int, int, int) to authenticated;

-- ───────── Row-level security ─────────
alter table public.employees    enable row level security;
alter table public.goals        enable row level security;
alter table public.self_reviews enable row level security;
alter table public.reviews      enable row level security;
alter table public.settings     enable row level security;

revoke all on public.employees, public.goals, public.self_reviews, public.reviews, public.settings from anon;
grant select, insert, update, delete on public.employees, public.goals, public.self_reviews, public.reviews, public.settings to authenticated;

create policy emp_read   on public.employees for select to authenticated using (can_see(id) or id = my_reviewer_id());
create policy emp_insert on public.employees for insert to authenticated with check (is_admin());
create policy emp_update on public.employees for update to authenticated using (is_admin()) with check (is_admin());
create policy emp_delete on public.employees for delete to authenticated using (is_admin());

create policy goals_read   on public.goals for select to authenticated using (can_see(employee_id));
create policy goals_insert on public.goals for insert to authenticated with check (can_review(employee_id));
create policy goals_update on public.goals for update to authenticated using (can_review(employee_id)) with check (can_review(employee_id));
create policy goals_delete on public.goals for delete to authenticated using (can_review(employee_id));

create policy self_read   on public.self_reviews for select to authenticated using (can_see(employee_id));
create policy self_insert on public.self_reviews for insert to authenticated with check (employee_id = my_id());
create policy self_update on public.self_reviews for update to authenticated using (employee_id = my_id()) with check (employee_id = my_id());

create policy rev_read on public.reviews for select to authenticated
  using ((employee_id <> my_id() and can_see(employee_id)) or (employee_id = my_id() and released));
create policy rev_insert on public.reviews for insert to authenticated with check (can_review(employee_id));
create policy rev_update on public.reviews for update to authenticated using (can_review(employee_id)) with check (can_review(employee_id));

create policy set_read  on public.settings for select to authenticated using (true);
create policy set_write on public.settings for all to authenticated using (is_admin()) with check (is_admin());

-- ───────── Seed: Zada Zada staff (work details only) ─────────
insert into public.employees (name, email, dept, designation, doj, role, rated) values
  ('Zuhaib Zafar',  'zuhaib@zadazada.com',  'Leadership', 'CEO & Founder',                   '2021-05-01', 'admin',    false), -- CONFIRM email
  ('Bharath Kumar', 'bharath@zadazada.com', 'Leadership', 'Head of Operations & Co-founder', '2021-05-25', 'admin',    false), -- CONFIRM email
  ('Santhosh',      'santhosh@zadazada.com','SEO',        'Head of SEO',                     '2022-01-01', 'reviewer', true),  -- CONFIRM email
  ('Kushi',         'kushi@zadazada.com',   'HR',         'HR',                              '2026-12-01', 'admin',    true),  -- CONFIRM email
  ('Shweta Gupta',  'shweta@zadazada.com',  'SEO', 'Sr. SEO Specialist',      '2021-06-17', 'employee', true),
  ('Ashik B',       'ashik@zadazada.com',   'SEO', 'Assistant Team Lead SEO', '2022-01-17', 'employee', true),
  ('Swati',         null,                   'SEO', 'SEO & CRO Specialist',    '2022-04-05', 'employee', true),
  ('Pooja Sharma',  'pooja@zadazada.com',   'SEO', 'Sr. SEO Executive',       '2023-08-01', 'employee', true),
  ('Livani Saroya', 'livani@zadazada.com',  'SEO', 'Sr. SEO Specialist',      '2023-12-04', 'employee', true),
  ('Palvi Dhiman',  'palvi@zadazada.com',   'SEO', 'Sr. SEO Specialist',      '2024-03-27', 'employee', true),
  ('Kajal Ravishankar Manjhi', 'kajal@zadazada.com', 'SEO', 'Senior SEO Specialist', '2024-04-21', 'employee', true),
  ('Parvathi S',    null,                   'SEO', 'SEO Executive',           '2023-08-10', 'employee', true),
  ('Nimmy Shaji',   'nimmy@zadazada.com',   'Design', 'Graphic Designer',        '2024-07-08', 'employee', true),
  ('Mohd Salman',   null,                   'Design', 'Senior Graphic Designer', '2025-12-31', 'employee', true),
  ('Khizar Hayat',  null,                   'Design', 'Graphic Designer',        '2026-09-23', 'employee', true),
  ('Manorma Singh', null, 'PPC',   null, '2026-01-19', 'employee', true),
  ('Sreejith',      null, 'PPC',   null, '2024-04-21', 'employee', true),
  ('Aanchal Rawat', null, 'Email', null, '2026-07-06', 'employee', true),
  ('Andy Trieu',    null, 'Email', null, '2022-06-23', 'employee', true),
  ('Hamdan Khan',   null, 'Email', null, '2025-09-01', 'employee', true),
  ('Jeandie Zorrilla', null, 'Email', null, '2026-04-13', 'employee', true);

-- Reviewers: SEO → Santhosh; everyone else (incl. Santhosh, Kushi, PPC and Email for now) → Bharath Kumar.
update public.employees e set reviewer_id = (select id from public.employees where name = 'Santhosh')
 where dept = 'SEO' and name <> 'Santhosh';
update public.employees e set reviewer_id = (select id from public.employees where name = 'Bharath Kumar')
 where reviewer_id is null and name not in ('Zuhaib Zafar', 'Bharath Kumar');
update public.employees set reviewer_id = (select id from public.employees where name = 'Zuhaib Zafar')
 where name = 'Bharath Kumar';

insert into public.settings (key, value) values
  ('matrix', '{"A+":"12–15%","A":"9–12%","B":"6–9%","C":"0–4%","D":"0% + improvement plan"}');

-- ───────── Hardening: keep helper functions out of the public API ─────────
create schema if not exists private;
revoke all on schema private from public, anon;
grant usage on schema private to authenticated;
alter function public.my_id() set schema private;
alter function public.is_admin() set schema private;
alter function public.can_see(bigint) set schema private;
alter function public.can_review(bigint) set schema private;
alter function public.my_reviewer_id() set schema private;
alter function private.my_id() set search_path = public, private;
alter function private.is_admin() set search_path = public, private;
alter function private.can_see(bigint) set search_path = public, private;
alter function private.can_review(bigint) set search_path = public, private;
alter function private.my_reviewer_id() set search_path = public, private;
alter function public.set_progress(bigint, text, int, int, int) set search_path = public, private;

-- ───────── Signatures (goal agreement and review sign-off) ─────────
create table public.signatures (
  id bigint generated always as identity primary key,
  employee_id bigint not null references public.employees(id) on delete cascade,
  fy text not null,
  kind text not null check (kind in ('goals','H1','H2')),
  signer_role text not null check (signer_role in ('employee','reviewer')),
  typed_name text not null check (length(trim(typed_name)) >= 2),
  snapshot text not null,          -- fingerprint of what was signed; app flags it if goals/review change later
  signed_by text,                  -- set by trigger from the signed-in email
  signed_at timestamptz            -- set by trigger, server time
);
create index on public.signatures (employee_id, fy);
create or replace function private.stamp_signature() returns trigger
language plpgsql security definer set search_path = public, private as $$
begin new.signed_by := lower(auth.jwt() ->> 'email'); new.signed_at := now(); return new; end $$;
create trigger signatures_stamp before insert on public.signatures for each row execute function private.stamp_signature();
alter table public.signatures enable row level security;
revoke all on public.signatures from anon;
grant select, insert on public.signatures to authenticated;
create policy sig_read on public.signatures for select to authenticated using (private.can_see(employee_id));
create policy sig_insert on public.signatures for insert to authenticated with check (
  (signer_role = 'employee' and employee_id = private.my_id() and (
     (kind = 'goals' and exists (select 1 from goals g where g.employee_id = signatures.employee_id and g.fy = signatures.fy))
     or (kind in ('H1','H2') and exists (select 1 from reviews r where r.employee_id = signatures.employee_id and r.fy = signatures.fy and r.half = signatures.kind and r.released))))
  or
  (signer_role = 'reviewer' and private.can_review(employee_id) and (
     (kind = 'goals' and exists (select 1 from goals g where g.employee_id = signatures.employee_id and g.fy = signatures.fy))
     or (kind in ('H1','H2') and exists (select 1 from reviews r where r.employee_id = signatures.employee_id and r.fy = signatures.fy and r.half = signatures.kind))))
);
-- No update or delete policy: signatures are permanent.
