-- Office module for Liba and Shemesh.
-- Schema only. Do not apply this file to the production project
-- cuqaftpkcdxtjogiyqtu from the application or from CI.
-- The demo reads lib/office/seed.ts until this migration is applied on purpose.

create table if not exists public.mgmt_memberships (
  id uuid primary key default gen_random_uuid(),
  profile_id uuid not null references public.profiles (id) on delete cascade,
  entity text not null check (entity in ('liba', 'shemesh')),
  office_role text not null check (office_role in ('principal', 'partner', 'controller', 'team_lead', 'rep')),
  rep_key text check (rep_key in ('doron', 'shalev', 'yoed')),
  created_at timestamptz not null default now(),
  unique (profile_id, entity)
);

create table if not exists public.mgmt_view_log (
  id uuid primary key default gen_random_uuid(),
  entity text not null check (entity in ('liba', 'shemesh')),
  actor_id uuid not null references public.profiles (id) on delete restrict,
  screen text not null,
  subject text not null default '',
  viewed_at timestamptz not null default now(),
  retention_until timestamptz not null default (now() + interval '7 years')
);

create table if not exists public.mgmt_mfa_factors (
  id uuid primary key default gen_random_uuid(),
  profile_id uuid not null references public.profiles (id) on delete cascade,
  method text not null check (method in ('totp', 'sms')),
  verified_at timestamptz,
  created_at timestamptz not null default now()
);

create table if not exists public.comm_months (
  id uuid primary key default gen_random_uuid(),
  entity text not null check (entity in ('liba', 'shemesh')),
  month_key text not null check (month_key ~ '^[0-9]{4}-[0-9]{2}$'),
  shai_approved_at timestamptz,
  nadav_approved_at timestamptz,
  locked_at timestamptz,
  created_at timestamptz not null default now(),
  unique (entity, month_key)
);

create table if not exists public.comm_source_rows (
  id uuid primary key default gen_random_uuid(),
  entity text not null check (entity in ('liba', 'shemesh')),
  month_key text not null,
  rep_key text not null,
  customer_label text not null,
  id_last4 text not null check (char_length(id_last4) = 4),
  kind text not null check (kind in ('redemption', 'insurance', 'appointment', 'clawback')),
  occurred_on date not null,
  gross_incl_vat numeric(14, 2) not null default 0,
  monthly_premium numeric(14, 2),
  source_ref text not null,
  source_system text not null,
  invoice_status text not null check (invoice_status in ('matched', 'mismatch', 'none')),
  invoice_note text not null default '',
  excel_commission numeric(14, 2),
  clawback_approved boolean not null default false
);

create table if not exists public.comm_lock_snapshots (
  id uuid primary key default gen_random_uuid(),
  entity text not null check (entity in ('liba', 'shemesh')),
  month_key text not null,
  payload jsonb not null,
  locked_at timestamptz not null default now(),
  unique (entity, month_key)
);

create table if not exists public.comm_open_balances (
  id uuid primary key default gen_random_uuid(),
  entity text not null check (entity in ('liba', 'shemesh')),
  rep_key text not null,
  customer_label text not null,
  id_last4 text not null check (char_length(id_last4) = 4),
  opened_on date not null,
  amount numeric(14, 2) not null,
  collected numeric(14, 2) not null default 0,
  marked_paid boolean not null default false
);

create table if not exists public.sales_cases (
  id uuid primary key default gen_random_uuid(),
  entity text not null check (entity in ('liba', 'shemesh')),
  kind text not null check (kind in ('insurance', 'redemption')),
  owner_rep_key text,
  customer_label text not null,
  id_last4 text not null check (char_length(id_last4) = 4),
  status text not null,
  payment_last4 text check (payment_last4 is null or char_length(payment_last4) = 4),
  created_at timestamptz not null default now()
);

create table if not exists public.sales_sign_events (
  id uuid primary key default gen_random_uuid(),
  case_id uuid not null references public.sales_cases (id) on delete cascade,
  entity text not null check (entity in ('liba', 'shemesh')),
  event text not null check (event in ('sent', 'opened', 'signed', 'completed')),
  actor_id uuid references public.profiles (id),
  created_at timestamptz not null default now()
);

create index if not exists comm_source_rows_entity_month_idx
  on public.comm_source_rows (entity, month_key);

create index if not exists mgmt_view_log_actor_idx
  on public.mgmt_view_log (actor_id, viewed_at desc);

create index if not exists sales_cases_entity_idx
  on public.sales_cases (entity, kind);

-- Natural keys for a later import. Re-running this file does not duplicate them.
create unique index if not exists comm_source_rows_dedupe_idx
  on public.comm_source_rows (entity, month_key, rep_key, id_last4, kind, occurred_on, source_ref);

create unique index if not exists comm_open_balances_dedupe_idx
  on public.comm_open_balances (entity, rep_key, id_last4, opened_on, amount);

create or replace function public.mgmt_has_entity(target_entity text)
returns boolean
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select exists (
    select 1
    from public.mgmt_memberships m
    where m.profile_id = (select auth.uid())
      and m.entity = target_entity
  );
$$;

create or replace function public.mgmt_can_read_audit(target_entity text)
returns boolean
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select exists (
    select 1
    from public.mgmt_memberships m
    where m.profile_id = (select auth.uid())
      and m.entity = target_entity
      and m.office_role in ('principal', 'partner', 'controller')
  );
$$;

revoke all on function public.mgmt_has_entity(text) from public, anon;
revoke all on function public.mgmt_can_read_audit(text) from public, anon;
grant execute on function public.mgmt_has_entity(text) to authenticated;
grant execute on function public.mgmt_can_read_audit(text) to authenticated;

alter table public.mgmt_memberships enable row level security;
alter table public.mgmt_view_log enable row level security;
alter table public.mgmt_mfa_factors enable row level security;
alter table public.comm_months enable row level security;
alter table public.comm_source_rows enable row level security;
alter table public.comm_lock_snapshots enable row level security;
alter table public.comm_open_balances enable row level security;
alter table public.sales_cases enable row level security;
alter table public.sales_sign_events enable row level security;

-- Membership: a person reads only their own rows. No client writes.
drop policy if exists mgmt_memberships_select_own on public.mgmt_memberships;
create policy mgmt_memberships_select_own
  on public.mgmt_memberships
  for select
  to authenticated
  using (profile_id = (select auth.uid()));

drop policy if exists mgmt_memberships_deny_anon on public.mgmt_memberships;
create policy mgmt_memberships_deny_anon
  on public.mgmt_memberships
  for all
  to anon
  using (false)
  with check (false);

-- View log: insert own view, read only for Shai, Nadav and Reut. No update or delete.
drop policy if exists mgmt_view_log_insert_own on public.mgmt_view_log;
create policy mgmt_view_log_insert_own
  on public.mgmt_view_log
  for insert
  to authenticated
  with check (
    actor_id = (select auth.uid())
    and public.mgmt_has_entity(entity)
  );

drop policy if exists mgmt_view_log_select_controllers on public.mgmt_view_log;
create policy mgmt_view_log_select_controllers
  on public.mgmt_view_log
  for select
  to authenticated
  using (public.mgmt_can_read_audit(entity));

drop policy if exists mgmt_view_log_deny_anon on public.mgmt_view_log;
create policy mgmt_view_log_deny_anon
  on public.mgmt_view_log
  for all
  to anon
  using (false)
  with check (false);

-- Remaining tables: read inside the caller's entity, no client writes, anon denied.
do $$
declare
  target text;
begin
  foreach target in array array[
    'comm_months',
    'comm_source_rows',
    'comm_lock_snapshots',
    'comm_open_balances',
    'sales_cases',
    'sales_sign_events'
  ]
  loop
    execute format('drop policy if exists %I on public.%I', target || '_select_entity', target);
    execute format(
      'create policy %I on public.%I for select to authenticated using (public.mgmt_has_entity(entity))',
      target || '_select_entity',
      target
    );
    execute format('drop policy if exists %I on public.%I', target || '_deny_anon', target);
    execute format(
      'create policy %I on public.%I for all to anon using (false) with check (false)',
      target || '_deny_anon',
      target
    );
  end loop;
end $$;

drop policy if exists mgmt_mfa_factors_select_own on public.mgmt_mfa_factors;
create policy mgmt_mfa_factors_select_own
  on public.mgmt_mfa_factors
  for select
  to authenticated
  using (profile_id = (select auth.uid()));

drop policy if exists mgmt_mfa_factors_deny_anon on public.mgmt_mfa_factors;
create policy mgmt_mfa_factors_deny_anon
  on public.mgmt_mfa_factors
  for all
  to anon
  using (false)
  with check (false);
