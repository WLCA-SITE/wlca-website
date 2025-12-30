-- Combined security fixes to address Supabase lint warnings
-- 1) Set explicit search_path on selected public functions (lint 0011_function_search_path_mutable)
-- 2) Consolidate and harden RLS on public.auth_email_outbox (lint 0003/0006)

-- 1) Explicit search_path for helper functions
do $$
declare
  r record;
begin
  for r in
    select n.nspname as schema_name,
           p.proname,
           pg_get_function_identity_arguments(p.oid) as args
    from pg_proc p
    join pg_namespace n on n.oid = p.pronamespace
    where n.nspname = 'public'
      and p.proname in (
        'custom_access_token_claims',
        'enqueue_auth_hook_email_sanitized',
        'auth_send_email_hook',
        'enqueue_auth_hook_email',
        'simulate_enqueue_auth_hook_email_sanitized',
        'jsonb_strip_sensitive_fields'
      )
  loop
    execute format(
      'alter function %I.%I(%s) set search_path = public, pg_temp',
      r.schema_name,
      r.proname,
      r.args
    );
  end loop;
end$$;

-- 2) Harden RLS on auth_email_outbox
-- NOTE: This table may not exist in all setups. Only apply policies if table exists.
do $$
begin
  -- Check if table exists before working with it
  if exists (
    select 1
    from information_schema.tables
    where table_schema = 'public'
      and table_name = 'auth_email_outbox'
  ) then
    -- Enable RLS
    alter table public.auth_email_outbox enable row level security;

    -- Drop existing permissive/duplicate policies
    drop policy if exists allow_insert_authenticated on public.auth_email_outbox;
    drop policy if exists no_read_write_others on public.auth_email_outbox;
    drop policy if exists worker_select on public.auth_email_outbox;
    drop policy if exists worker_update on public.auth_email_outbox;
    drop policy if exists auth_email_outbox_service_role_insert on public.auth_email_outbox;
    drop policy if exists auth_email_outbox_service_role_select on public.auth_email_outbox;
    drop policy if exists auth_email_outbox_service_role_update on public.auth_email_outbox;

    -- Service-role-only access (avoids initplan re-eval by using scalar subselect)
    create policy auth_email_outbox_service_role_insert
      on public.auth_email_outbox
      for insert
      to authenticated, service_role
      with check ((select auth.role()) = 'service_role');

    create policy auth_email_outbox_service_role_select
      on public.auth_email_outbox
      for select
      to authenticated, service_role
      using ((select auth.role()) = 'service_role');

    create policy auth_email_outbox_service_role_update
      on public.auth_email_outbox
      for update
      to authenticated, service_role
      using ((select auth.role()) = 'service_role')
      with check ((select auth.role()) = 'service_role');
  end if;
end$$;

