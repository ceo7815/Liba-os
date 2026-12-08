-- Checks the office schema after both migrations, in this order:
--   20261208140000_office_mgmt_comm_sales.sql
--   20261208170000_office_later_stages.sql
-- Read-only. A fresh apply should show every table and policy, and zero rows.
-- Do not run this against production as part of an apply. It only reads.

with expected_tables(name) as (
  values
    ('mgmt_memberships'),
    ('mgmt_view_log'),
    ('mgmt_mfa_factors'),
    ('comm_months'),
    ('comm_source_rows'),
    ('comm_lock_snapshots'),
    ('comm_open_balances'),
    ('sales_cases'),
    ('sales_sign_events'),
    ('office_dial_queue'),
    ('office_rep_status'),
    ('office_touchpoints'),
    ('office_sumit_packages')
),
table_check as (
  select
    e.name,
    (t.relname is not null) as present,
    coalesce(t.relrowsecurity, false) as rls_enabled
  from expected_tables e
  left join pg_class t
    on t.relname = e.name
   and t.relkind = 'r'
   and t.relnamespace = 'public'::regnamespace
),
expected_policies(table_name, policy_name) as (
  values
    ('mgmt_memberships', 'mgmt_memberships_select_own'),
    ('mgmt_memberships', 'mgmt_memberships_deny_anon'),
    ('mgmt_view_log', 'mgmt_view_log_insert_own'),
    ('mgmt_view_log', 'mgmt_view_log_select_controllers'),
    ('mgmt_view_log', 'mgmt_view_log_deny_anon'),
    ('mgmt_mfa_factors', 'mgmt_mfa_factors_select_own'),
    ('mgmt_mfa_factors', 'mgmt_mfa_factors_deny_anon'),
    ('comm_months', 'comm_months_select_entity'),
    ('comm_months', 'comm_months_deny_anon'),
    ('comm_source_rows', 'comm_source_rows_select_entity'),
    ('comm_source_rows', 'comm_source_rows_deny_anon'),
    ('comm_lock_snapshots', 'comm_lock_snapshots_select_entity'),
    ('comm_lock_snapshots', 'comm_lock_snapshots_deny_anon'),
    ('comm_open_balances', 'comm_open_balances_select_entity'),
    ('comm_open_balances', 'comm_open_balances_deny_anon'),
    ('sales_cases', 'sales_cases_select_entity'),
    ('sales_cases', 'sales_cases_deny_anon'),
    ('sales_sign_events', 'sales_sign_events_select_entity'),
    ('sales_sign_events', 'sales_sign_events_deny_anon'),
    ('office_dial_queue', 'office_dial_queue_select_entity'),
    ('office_dial_queue', 'office_dial_queue_deny_anon'),
    ('office_rep_status', 'office_rep_status_select_entity'),
    ('office_rep_status', 'office_rep_status_deny_anon'),
    ('office_touchpoints', 'office_touchpoints_select_entity'),
    ('office_touchpoints', 'office_touchpoints_deny_anon'),
    ('office_sumit_packages', 'office_sumit_packages_select_entity'),
    ('office_sumit_packages', 'office_sumit_packages_deny_anon')
),
policy_check as (
  select
    e.table_name,
    e.policy_name,
    (p.policyname is not null) as present
  from expected_policies e
  left join pg_policies p
    on p.schemaname = 'public'
   and p.tablename = e.table_name
   and p.policyname = e.policy_name
)
select 'table' as kind, name as object_name, present, rls_enabled, null::bigint as row_count
from table_check
union all
select 'policy', table_name || '.' || policy_name, present, null, null
from policy_check
union all
select 'count', 'mgmt_memberships', true, null, (select count(*) from public.mgmt_memberships)
union all
select 'count', 'comm_source_rows', true, null, (select count(*) from public.comm_source_rows)
union all
select 'count', 'comm_open_balances', true, null, (select count(*) from public.comm_open_balances)
union all
select 'count', 'sales_cases', true, null, (select count(*) from public.sales_cases)
union all
select 'count', 'office_dial_queue', true, null, (select count(*) from public.office_dial_queue)
union all
select 'count', 'office_touchpoints', true, null, (select count(*) from public.office_touchpoints)
union all
select 'count', 'office_sumit_packages', true, null, (select count(*) from public.office_sumit_packages)
order by kind, object_name;
