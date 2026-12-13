-- Rolls back 20261208170000_office_later_stages.sql.
-- Apply this before rolling back 20261208140000_office_mgmt_comm_sales.sql.
-- Local or a test database only. Do not run against production cuqaftpkcdxtjogiyqtu.

drop policy if exists office_dial_queue_select_entity on public.office_dial_queue;
drop policy if exists office_dial_queue_deny_anon on public.office_dial_queue;
drop policy if exists office_rep_status_select_entity on public.office_rep_status;
drop policy if exists office_rep_status_deny_anon on public.office_rep_status;
drop policy if exists office_touchpoints_select_entity on public.office_touchpoints;
drop policy if exists office_touchpoints_deny_anon on public.office_touchpoints;
drop policy if exists office_sumit_packages_select_entity on public.office_sumit_packages;
drop policy if exists office_sumit_packages_deny_anon on public.office_sumit_packages;

drop table if exists public.office_sumit_packages;
drop table if exists public.office_touchpoints;
drop table if exists public.office_rep_status;
drop table if exists public.office_dial_queue;
