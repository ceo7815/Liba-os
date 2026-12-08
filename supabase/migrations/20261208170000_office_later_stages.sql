-- Later office stages: dialer, touchpoints, coverage notes, SUMIT packages.
-- Schema only. Do not apply to production project cuqaftpkcdxtjogiyqtu.
-- Depends on public.mgmt_has_entity from 20261208140000_office_mgmt_comm_sales.sql.

create table if not exists public.office_dial_queue (
  id uuid primary key default gen_random_uuid(),
  entity text not null check (entity in ('liba', 'shemesh')),
  rep_key text not null,
  customer_label text not null,
  id_last4 text not null check (char_length(id_last4) = 4),
  attempts_today integer not null default 0 check (attempts_today >= 0),
  next_at timestamptz,
  note text not null default ''
);

create table if not exists public.office_rep_status (
  id uuid primary key default gen_random_uuid(),
  entity text not null check (entity in ('liba', 'shemesh')),
  rep_key text not null,
  status text not null check (status in ('dialer', 'call', 'break', 'documents', 'available', 'away')),
  minutes integer not null default 0,
  updated_at timestamptz not null default now()
);

create table if not exists public.office_touchpoints (
  id uuid primary key default gen_random_uuid(),
  entity text not null check (entity in ('liba', 'shemesh')),
  rep_key text not null,
  customer_label text not null,
  id_last4 text not null check (char_length(id_last4) = 4),
  kind text not null check (kind in ('open_lead', 'birthday', 'holiday', 'service', 'claim')),
  occurs_on date not null,
  draft text not null,
  consent boolean not null default false,
  state text not null check (state in ('draft', 'approved', 'blocked'))
);

create table if not exists public.office_sumit_packages (
  id uuid primary key default gen_random_uuid(),
  entity text not null check (entity in ('liba', 'shemesh')),
  title text not null,
  kind text not null check (kind in ('income', 'payroll')),
  shai_approved_at timestamptz,
  nadav_approved_at timestamptz,
  status text not null check (status in ('draft', 'approved', 'ready')),
  payload jsonb not null default '{}'::jsonb
);

alter table public.office_dial_queue enable row level security;
alter table public.office_rep_status enable row level security;
alter table public.office_touchpoints enable row level security;
alter table public.office_sumit_packages enable row level security;

do $$
declare
  target text;
begin
  foreach target in array array[
    'office_dial_queue',
    'office_rep_status',
    'office_touchpoints',
    'office_sumit_packages'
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
