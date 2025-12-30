-- Migration: Create campaign tracking tables
-- WHY: Track service delivery projects/campaigns for Partners with milestones and activity feeds
-- WHAT: Creates campaigns, campaign_milestones, campaign_activity tables + RLS policies

-- =============================================================================
-- 1. CAMPAIGNS TABLE
-- =============================================================================

CREATE TABLE IF NOT EXISTS public.campaigns (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users (id) ON DELETE CASCADE,
  partner_profile_id uuid NOT NULL,

  -- Campaign Info
  name text NOT NULL,
  description text,
  tier_id text NOT NULL, -- foundation, ascent, apex, legacy, custom

  -- Subscription Link (NULL for one-time campaigns)
  stripe_subscription_id text,

  -- Campaign Type
  campaign_type text NOT NULL, -- subscription, one_time, custom

  -- Status
  status text NOT NULL DEFAULT 'active', -- active, paused, completed, canceled

  -- Assignment
  assigned_agent_id uuid,

  -- Dates
  start_date timestamptz NOT NULL DEFAULT now(),
  end_date timestamptz,

  -- Metadata
  metadata jsonb DEFAULT '{}'::jsonb,

  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- Add foreign key constraints
ALTER TABLE public.campaigns
  DROP CONSTRAINT IF EXISTS fk_campaigns_partner_profile;
ALTER TABLE public.campaigns
  ADD CONSTRAINT fk_campaigns_partner_profile
  FOREIGN KEY (partner_profile_id)
  REFERENCES public.partner_profiles(id)
  ON DELETE CASCADE;

ALTER TABLE public.campaigns
  DROP CONSTRAINT IF EXISTS fk_campaigns_agent;
ALTER TABLE public.campaigns
  ADD CONSTRAINT fk_campaigns_agent
  FOREIGN KEY (assigned_agent_id)
  REFERENCES public.agent_profiles(id)
  ON DELETE SET NULL;

-- Indexes for performance
CREATE INDEX IF NOT EXISTS idx_campaigns_user_id ON public.campaigns(user_id);
CREATE INDEX IF NOT EXISTS idx_campaigns_partner_id ON public.campaigns(partner_profile_id);
CREATE INDEX IF NOT EXISTS idx_campaigns_status ON public.campaigns(status);
CREATE INDEX IF NOT EXISTS idx_campaigns_agent_id ON public.campaigns(assigned_agent_id);
CREATE INDEX IF NOT EXISTS idx_campaigns_subscription ON public.campaigns(stripe_subscription_id);

-- Enable RLS
ALTER TABLE public.campaigns ENABLE ROW LEVEL SECURITY;

-- RLS Policies

-- Partners can view their own campaigns
DROP POLICY IF EXISTS campaigns_partner_read ON public.campaigns;
CREATE POLICY campaigns_partner_read
  ON public.campaigns
  FOR SELECT
  USING (auth.uid() = user_id);

-- Agents can view campaigns assigned to them or all if admin
DROP POLICY IF EXISTS campaigns_agent_read ON public.campaigns;
CREATE POLICY campaigns_agent_read
  ON public.campaigns
  FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.agent_profiles ap
      JOIN public.user_roles ur ON ur.user_id = ap.user_id
      WHERE ap.user_id = auth.uid()
        AND (
          campaigns.assigned_agent_id = ap.id
          OR ur.role IN ('admin', 'super_admin')
        )
    )
  );

-- Agents/Admins can update campaigns
DROP POLICY IF EXISTS campaigns_agent_write ON public.campaigns;
CREATE POLICY campaigns_agent_write
  ON public.campaigns
  FOR UPDATE
  USING (
    EXISTS (
      SELECT 1 FROM public.user_roles
      WHERE user_id = auth.uid()
        AND role IN ('agent', 'admin', 'super_admin')
    )
  );

-- Service role can do anything (for webhooks)
DROP POLICY IF EXISTS campaigns_service_all ON public.campaigns;
CREATE POLICY campaigns_service_all
  ON public.campaigns
  FOR ALL
  USING ((SELECT auth.role()) = 'service_role')
  WITH CHECK ((SELECT auth.role()) = 'service_role');

-- Trigger
DROP TRIGGER IF EXISTS set_timestamp_campaigns ON public.campaigns;
CREATE TRIGGER set_timestamp_campaigns
  BEFORE UPDATE ON public.campaigns
  FOR EACH ROW
  EXECUTE FUNCTION public.set_updated_at();

COMMENT ON TABLE public.campaigns IS
  'Service delivery projects/campaigns for Partners linked to subscriptions or one-time purchases';

-- =============================================================================
-- 2. CAMPAIGN_MILESTONES TABLE
-- =============================================================================

CREATE TABLE IF NOT EXISTS public.campaign_milestones (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  campaign_id uuid NOT NULL REFERENCES public.campaigns(id) ON DELETE CASCADE,

  -- Milestone Info
  title text NOT NULL,
  description text,
  deliverable_type text, -- press_release, podcast_booking, editorial_placement, etc.

  -- Status
  status text NOT NULL DEFAULT 'pending', -- pending, in_progress, completed, blocked

  -- Dates
  due_date timestamptz,
  completed_at timestamptz,

  -- Metadata
  metadata jsonb DEFAULT '{}'::jsonb,

  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- Indexes
CREATE INDEX IF NOT EXISTS idx_campaign_milestones_campaign_id ON public.campaign_milestones(campaign_id);
CREATE INDEX IF NOT EXISTS idx_campaign_milestones_status ON public.campaign_milestones(status);
CREATE INDEX IF NOT EXISTS idx_campaign_milestones_due_date ON public.campaign_milestones(due_date);

-- Enable RLS
ALTER TABLE public.campaign_milestones ENABLE ROW LEVEL SECURITY;

-- RLS Policies

-- Partners can view milestones for their campaigns
DROP POLICY IF EXISTS campaign_milestones_partner_read ON public.campaign_milestones;
CREATE POLICY campaign_milestones_partner_read
  ON public.campaign_milestones
  FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.campaigns
      WHERE campaigns.id = campaign_milestones.campaign_id
        AND campaigns.user_id = auth.uid()
    )
  );

-- Agents can manage milestones for assigned campaigns or all if admin
DROP POLICY IF EXISTS campaign_milestones_agent_all ON public.campaign_milestones;
CREATE POLICY campaign_milestones_agent_all
  ON public.campaign_milestones
  FOR ALL
  USING (
    EXISTS (
      SELECT 1 FROM public.campaigns c
      JOIN public.agent_profiles ap ON c.assigned_agent_id = ap.id
      JOIN public.user_roles ur ON ur.user_id = ap.user_id
      WHERE c.id = campaign_milestones.campaign_id
        AND (
          ap.user_id = auth.uid()
          OR ur.role IN ('admin', 'super_admin')
        )
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.campaigns c
      JOIN public.agent_profiles ap ON c.assigned_agent_id = ap.id
      JOIN public.user_roles ur ON ur.user_id = ap.user_id
      WHERE c.id = campaign_milestones.campaign_id
        AND (
          ap.user_id = auth.uid()
          OR ur.role IN ('admin', 'super_admin')
        )
    )
  );

-- Service role can do anything
DROP POLICY IF EXISTS campaign_milestones_service_all ON public.campaign_milestones;
CREATE POLICY campaign_milestones_service_all
  ON public.campaign_milestones
  FOR ALL
  USING ((SELECT auth.role()) = 'service_role')
  WITH CHECK ((SELECT auth.role()) = 'service_role');

-- Trigger
DROP TRIGGER IF EXISTS set_timestamp_campaign_milestones ON public.campaign_milestones;
CREATE TRIGGER set_timestamp_campaign_milestones
  BEFORE UPDATE ON public.campaign_milestones
  FOR EACH ROW
  EXECUTE FUNCTION public.set_updated_at();

COMMENT ON TABLE public.campaign_milestones IS
  'Deliverables and progress tracking for campaigns';

-- =============================================================================
-- 3. CAMPAIGN_ACTIVITY TABLE
-- =============================================================================

CREATE TABLE IF NOT EXISTS public.campaign_activity (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  campaign_id uuid NOT NULL REFERENCES public.campaigns(id) ON DELETE CASCADE,

  -- Activity Details
  activity_type text NOT NULL, -- milestone_completed, comment_added, status_changed, etc.
  title text NOT NULL,
  description text,

  -- Actor
  actor_id uuid REFERENCES auth.users(id),
  actor_name text,

  -- Metadata
  metadata jsonb DEFAULT '{}'::jsonb,

  created_at timestamptz NOT NULL DEFAULT now()
);

-- Indexes
CREATE INDEX IF NOT EXISTS idx_campaign_activity_campaign_id ON public.campaign_activity(campaign_id);
CREATE INDEX IF NOT EXISTS idx_campaign_activity_created ON public.campaign_activity(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_campaign_activity_type ON public.campaign_activity(activity_type);

-- Enable RLS
ALTER TABLE public.campaign_activity ENABLE ROW LEVEL SECURITY;

-- RLS Policies

-- Partners can view activity for their campaigns
DROP POLICY IF EXISTS campaign_activity_partner_read ON public.campaign_activity;
CREATE POLICY campaign_activity_partner_read
  ON public.campaign_activity
  FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.campaigns
      WHERE campaigns.id = campaign_activity.campaign_id
        AND campaigns.user_id = auth.uid()
    )
  );

-- Agents can view and create activity for assigned campaigns or all if admin
DROP POLICY IF EXISTS campaign_activity_agent_all ON public.campaign_activity;
CREATE POLICY campaign_activity_agent_all
  ON public.campaign_activity
  FOR ALL
  USING (
    EXISTS (
      SELECT 1 FROM public.campaigns c
      JOIN public.agent_profiles ap ON c.assigned_agent_id = ap.id
      WHERE c.id = campaign_activity.campaign_id
        AND ap.user_id = auth.uid()
    )
    OR EXISTS (
      SELECT 1 FROM public.user_roles
      WHERE user_id = auth.uid()
        AND role IN ('admin', 'super_admin')
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.campaigns c
      JOIN public.agent_profiles ap ON c.assigned_agent_id = ap.id
      WHERE c.id = campaign_activity.campaign_id
        AND ap.user_id = auth.uid()
    )
    OR EXISTS (
      SELECT 1 FROM public.user_roles
      WHERE user_id = auth.uid()
        AND role IN ('admin', 'super_admin')
    )
  );

-- Service role can do anything
DROP POLICY IF EXISTS campaign_activity_service_all ON public.campaign_activity;
CREATE POLICY campaign_activity_service_all
  ON public.campaign_activity
  FOR ALL
  USING ((SELECT auth.role()) = 'service_role')
  WITH CHECK ((SELECT auth.role()) = 'service_role');

COMMENT ON TABLE public.campaign_activity IS
  'Activity feed for campaign events (milestone updates, comments, status changes)';

-- ROLLBACK:
-- DROP TABLE IF EXISTS public.campaign_activity CASCADE;
-- DROP TABLE IF EXISTS public.campaign_milestones CASCADE;
-- DROP TABLE IF EXISTS public.campaigns CASCADE;
