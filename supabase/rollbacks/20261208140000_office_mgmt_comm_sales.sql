-- Rolls back 20261208140000_office_mgmt_comm_sales.sql.
-- Apply 20261208170000_office_later_stages.sql rollback first.
-- Local or a test database only. Do not run against production cuqaftpkcdxtjogiyqtu.
-- Does not touch public.profiles or any table that existed before the office module.

drop policy if exists mgmt_mfa_factors_select_own on public.mgmt_mfa_factors;
drop policy if exists mgmt_mfa_factors_deny_anon on public.mgmt_mfa_factors;
drop policy if exists mgmt_view_log_insert_own on public.mgmt_view_log;
drop policy if exists mgmt_view_log_select_controllers on public.mgmt_view_log;
drop policy if exists mgmt_view_log_deny_anon on public.mgmt_view_log;
drop policy if exists mgmt_memberships_select_own on public.mgmt_memberships;
drop policy if exists mgmt_memberships_deny_anon on public.mgmt_memberships;

drop policy if exists comm_months_select_entity on public.comm_months;
drop policy if exists comm_months_deny_anon on public.comm_months;
drop policy if exists comm_source_rows_select_entity on public.comm_source_rows;
drop policy if exists comm_source_rows_deny_anon on public.comm_source_rows;
drop policy if exists comm_lock_snapshots_select_entity on public.comm_lock_snapshots;
drop policy if exists comm_lock_snapshots_deny_anon on public.comm_lock_snapshots;
drop policy if exists comm_open_balances_select_entity on public.comm_open_balances;
drop policy if exists comm_open_balances_deny_anon on public.comm_open_balances;
drop policy if exists sales_cases_select_entity on public.sales_cases;
drop policy if exists sales_cases_deny_anon on public.sales_cases;
drop policy if exists sales_sign_events_select_entity on public.sales_sign_events;
drop policy if exists sales_sign_events_deny_anon on public.sales_sign_events;

drop table if exists public.sales_sign_events;
drop table if exists public.sales_cases;
drop table if exists public.comm_open_balances;
drop table if exists public.comm_lock_snapshots;
drop table if exists public.comm_source_rows;
drop table if exists public.comm_months;
drop table if exists public.mgmt_mfa_factors;
drop table if exists public.mgmt_view_log;
drop table if exists public.mgmt_memberships;

drop function if exists public.mgmt_can_read_audit(text);
drop function if exists public.mgmt_has_entity(text);
