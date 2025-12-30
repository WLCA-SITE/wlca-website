-- Migration: Create partner_profiles table
-- WHY: Store profile data for Partners (paying clients)
-- WHAT: Creates table with company info, onboarding status, and account status + RLS policies

-- Create partner_profiles table
CREATE TABLE IF NOT EXISTS public.partner_profiles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users (id) ON DELETE CASCADE,

  -- Basic Info
  company_name text,
  contact_name text NOT NULL,
  industry text,
  website text,

  -- Onboarding
  onboarding_completed boolean NOT NULL DEFAULT false,
  onboarding_step integer DEFAULT 0,

  -- Status
  is_active boolean NOT NULL DEFAULT true,
  account_status text NOT NULL DEFAULT 'pending', -- pending, active, suspended

  -- Metadata
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),

  UNIQUE(user_id)
);

-- Indexes for performance
CREATE INDEX IF NOT EXISTS idx_partner_profiles_user_id ON public.partner_profiles(user_id);
CREATE INDEX IF NOT EXISTS idx_partner_profiles_status ON public.partner_profiles(account_status);

-- Enable RLS
ALTER TABLE public.partner_profiles ENABLE ROW LEVEL SECURITY;

-- RLS Policies

-- Partners can CRUD their own profile
DROP POLICY IF EXISTS partner_profiles_self_access ON public.partner_profiles;
CREATE POLICY partner_profiles_self_access
  ON public.partner_profiles
  FOR ALL
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- Agents/Admins can view all partner profiles
DROP POLICY IF EXISTS partner_profiles_agent_read ON public.partner_profiles;
CREATE POLICY partner_profiles_agent_read
  ON public.partner_profiles
  FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.user_roles
      WHERE user_id = auth.uid()
        AND role IN ('agent', 'admin', 'super_admin')
    )
  );

-- Service role can do anything (for webhooks)
DROP POLICY IF EXISTS partner_profiles_service_all ON public.partner_profiles;
CREATE POLICY partner_profiles_service_all
  ON public.partner_profiles
  FOR ALL
  USING ((SELECT auth.role()) = 'service_role')
  WITH CHECK ((SELECT auth.role()) = 'service_role');

-- Trigger for updated_at timestamp
DROP TRIGGER IF EXISTS set_timestamp_partner_profiles ON public.partner_profiles;
CREATE TRIGGER set_timestamp_partner_profiles
  BEFORE UPDATE ON public.partner_profiles
  FOR EACH ROW
  EXECUTE FUNCTION public.set_updated_at();

-- Add comment
COMMENT ON TABLE public.partner_profiles IS
  'Profile data for Partners (paying clients who purchase services)';

-- ROLLBACK:
-- DROP TABLE IF EXISTS public.partner_profiles CASCADE;
