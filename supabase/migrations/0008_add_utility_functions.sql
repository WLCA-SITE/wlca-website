-- Migration: Add Utility Functions
-- Created: 2025-12-29
-- WHY: TypeScript types reference get_agent_profile_id() and has_role() functions
--      but these don't exist in the database. These helper functions are needed
--      for RLS policies and application queries.

-- ============================================
-- Function: get_agent_profile_id
-- ============================================
-- Purpose: Get the agent_profile.id for a given user_id
-- Returns: UUID of the agent profile, or NULL if not found
-- Used by: RLS policies, application queries
-- Security: STABLE function, safe to use in policies

create or replace function public.get_agent_profile_id(_user_id uuid)
returns uuid as $$
  select id
  from public.agent_profiles
  where user_id = _user_id
  limit 1;
$$ language sql
stable
security definer
set search_path = public, pg_temp;

-- Add documentation comment
comment on function public.get_agent_profile_id(uuid) is
  'Returns the agent_profile.id for the given user_id. Used in RLS policies and application queries to easily map users to their agent profiles.';

-- ============================================
-- Function: has_role
-- ============================================
-- Purpose: Check if a user has a specific role
-- Returns: TRUE if user has the role, FALSE otherwise
-- Used by: RLS policies, authorization checks
-- Security: STABLE function, safe to use in policies

create or replace function public.has_role(_user_id uuid, _role app_role)
returns boolean as $$
  select exists (
    select 1
    from public.user_roles
    where user_id = _user_id
      and role = _role
  );
$$ language sql
stable
security definer
set search_path = public, pg_temp;

-- Add documentation comment
comment on function public.has_role(uuid, app_role) is
  'Returns true if the user has the specified role. Used for authorization checks in RLS policies and application code.';

-- ============================================
-- Grant Permissions
-- ============================================
-- Grant execute permissions to authenticated users
grant execute on function public.get_agent_profile_id(uuid) to authenticated;
grant execute on function public.has_role(uuid, app_role) to authenticated;

-- Grant execute permissions to anon users (needed for public profile queries)
grant execute on function public.get_agent_profile_id(uuid) to anon;
grant execute on function public.has_role(uuid, app_role) to anon;
