-- Migration: Create helper functions for role detection and partner management
-- WHY: Provide utility functions for frontend and backend to check user roles and access partner data
-- WHAT: Creates get_partner_profile_id, get_user_role, is_partner, is_agent, is_admin functions

-- =============================================================================
-- 1. GET_PARTNER_PROFILE_ID - Retrieve partner profile ID for a user
-- =============================================================================

CREATE OR REPLACE FUNCTION public.get_partner_profile_id(_user_id uuid)
RETURNS uuid AS $$
  SELECT id
  FROM public.partner_profiles
  WHERE user_id = _user_id
  LIMIT 1;
$$ LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public, pg_temp;

COMMENT ON FUNCTION public.get_partner_profile_id(uuid) IS
  'Returns the partner_profile.id for the given user_id, or NULL if no partner profile exists';

GRANT EXECUTE ON FUNCTION public.get_partner_profile_id(uuid) TO authenticated, anon;

-- =============================================================================
-- 2. GET_USER_ROLE - Get user's primary role (highest priority)
-- =============================================================================

CREATE OR REPLACE FUNCTION public.get_user_role(_user_id uuid)
RETURNS app_role AS $$
  SELECT role
  FROM public.user_roles
  WHERE user_id = _user_id
  ORDER BY
    CASE role
      WHEN 'super_admin' THEN 1
      WHEN 'admin' THEN 2
      WHEN 'agent' THEN 3
      WHEN 'partner' THEN 4
      WHEN 'user' THEN 5
      ELSE 6
    END
  LIMIT 1;
$$ LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public, pg_temp;

COMMENT ON FUNCTION public.get_user_role(uuid) IS
  'Returns the user''s primary role (highest priority: super_admin > admin > agent > partner > user)';

GRANT EXECUTE ON FUNCTION public.get_user_role(uuid) TO authenticated, anon;

-- =============================================================================
-- 3. IS_PARTNER - Check if user has partner role
-- =============================================================================

CREATE OR REPLACE FUNCTION public.is_partner(_user_id uuid)
RETURNS boolean AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.user_roles
    WHERE user_id = _user_id
      AND role = 'partner'
  );
$$ LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public, pg_temp;

COMMENT ON FUNCTION public.is_partner(uuid) IS
  'Returns true if the user has the partner role, false otherwise';

GRANT EXECUTE ON FUNCTION public.is_partner(uuid) TO authenticated, anon;

-- =============================================================================
-- 4. IS_AGENT - Check if user is an agent (agent, admin, or super_admin)
-- =============================================================================

CREATE OR REPLACE FUNCTION public.is_agent(_user_id uuid)
RETURNS boolean AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.user_roles
    WHERE user_id = _user_id
      AND role IN ('agent', 'admin', 'super_admin')
  );
$$ LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public, pg_temp;

COMMENT ON FUNCTION public.is_agent(uuid) IS
  'Returns true if the user has agent, admin, or super_admin role, false otherwise';

GRANT EXECUTE ON FUNCTION public.is_agent(uuid) TO authenticated, anon;

-- =============================================================================
-- 5. IS_ADMIN - Check if user is an admin (admin or super_admin)
-- =============================================================================

CREATE OR REPLACE FUNCTION public.is_admin(_user_id uuid)
RETURNS boolean AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.user_roles
    WHERE user_id = _user_id
      AND role IN ('admin', 'super_admin')
  );
$$ LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public, pg_temp;

COMMENT ON FUNCTION public.is_admin(uuid) IS
  'Returns true if the user has admin or super_admin role, false otherwise';

GRANT EXECUTE ON FUNCTION public.is_admin(uuid) TO authenticated, anon;

-- =============================================================================
-- 6. GET_ACTIVE_CAMPAIGNS_COUNT - Count active campaigns for a partner
-- =============================================================================

CREATE OR REPLACE FUNCTION public.get_active_campaigns_count(_user_id uuid)
RETURNS bigint AS $$
  SELECT COUNT(*)
  FROM public.campaigns
  WHERE user_id = _user_id
    AND status = 'active';
$$ LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public, pg_temp;

COMMENT ON FUNCTION public.get_active_campaigns_count(uuid) IS
  'Returns the count of active campaigns for a given partner user';

GRANT EXECUTE ON FUNCTION public.get_active_campaigns_count(uuid) TO authenticated, anon;

-- =============================================================================
-- 7. GET_USER_SUBSCRIPTION_STATUS - Get user's active subscription status
-- =============================================================================

CREATE OR REPLACE FUNCTION public.get_user_subscription_status(_user_id uuid)
RETURNS text AS $$
  SELECT status
  FROM public.stripe_subscriptions
  WHERE user_id = _user_id
    AND status IN ('active', 'trialing')
  ORDER BY created_at DESC
  LIMIT 1;
$$ LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public, pg_temp;

COMMENT ON FUNCTION public.get_user_subscription_status(uuid) IS
  'Returns the status of the user''s most recent active or trialing subscription, or NULL if none exists';

GRANT EXECUTE ON FUNCTION public.get_user_subscription_status(uuid) TO authenticated, anon;

-- ROLLBACK:
-- DROP FUNCTION IF EXISTS public.get_user_subscription_status(uuid);
-- DROP FUNCTION IF EXISTS public.get_active_campaigns_count(uuid);
-- DROP FUNCTION IF EXISTS public.is_admin(uuid);
-- DROP FUNCTION IF EXISTS public.is_agent(uuid);
-- DROP FUNCTION IF EXISTS public.is_partner(uuid);
-- DROP FUNCTION IF EXISTS public.get_user_role(uuid);
-- DROP FUNCTION IF EXISTS public.get_partner_profile_id(uuid);
