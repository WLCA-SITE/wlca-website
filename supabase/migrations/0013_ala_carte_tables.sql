-- Migration: Create ala carte service tables
-- WHY: Support one-time service purchases separate from subscriptions
-- WHAT: Creates ala_carte_services (catalog) and ala_carte_purchases (orders) tables + RLS policies

-- =============================================================================
-- 1. ALA_CARTE_SERVICES TABLE (Service Catalog)
-- =============================================================================

CREATE TABLE IF NOT EXISTS public.ala_carte_services (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),

  -- Service Info
  service_id text NOT NULL UNIQUE, -- press_release_basic, epk_refresh, etc.
  name text NOT NULL,
  description text,

  -- Pricing
  price_amount integer NOT NULL, -- in cents
  currency text NOT NULL DEFAULT 'eur',
  stripe_price_id text NOT NULL,

  -- Status
  is_active boolean NOT NULL DEFAULT true,

  -- Metadata
  metadata jsonb DEFAULT '{}'::jsonb,

  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- Indexes
CREATE INDEX IF NOT EXISTS idx_ala_carte_services_service_id ON public.ala_carte_services(service_id);
CREATE INDEX IF NOT EXISTS idx_ala_carte_services_active ON public.ala_carte_services(is_active);

-- Enable RLS
ALTER TABLE public.ala_carte_services ENABLE ROW LEVEL SECURITY;

-- RLS Policies

-- Anyone authenticated can view active services
DROP POLICY IF EXISTS ala_carte_services_read ON public.ala_carte_services;
CREATE POLICY ala_carte_services_read
  ON public.ala_carte_services
  FOR SELECT
  USING (is_active = true);

-- Only admins can manage services
DROP POLICY IF EXISTS ala_carte_services_admin_write ON public.ala_carte_services;
CREATE POLICY ala_carte_services_admin_write
  ON public.ala_carte_services
  FOR ALL
  USING (
    EXISTS (
      SELECT 1 FROM public.user_roles
      WHERE user_id = auth.uid()
        AND role IN ('admin', 'super_admin')
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.user_roles
      WHERE user_id = auth.uid()
        AND role IN ('admin', 'super_admin')
    )
  );

-- Service role can do anything
DROP POLICY IF EXISTS ala_carte_services_service_all ON public.ala_carte_services;
CREATE POLICY ala_carte_services_service_all
  ON public.ala_carte_services
  FOR ALL
  USING ((SELECT auth.role()) = 'service_role')
  WITH CHECK ((SELECT auth.role()) = 'service_role');

-- Trigger
DROP TRIGGER IF EXISTS set_timestamp_ala_carte_services ON public.ala_carte_services;
CREATE TRIGGER set_timestamp_ala_carte_services
  BEFORE UPDATE ON public.ala_carte_services
  FOR EACH ROW
  EXECUTE FUNCTION public.set_updated_at();

COMMENT ON TABLE public.ala_carte_services IS
  'Catalog of available one-time services that Partners can purchase';

-- =============================================================================
-- 2. ALA_CARTE_PURCHASES TABLE (Purchase Orders)
-- =============================================================================

CREATE TABLE IF NOT EXISTS public.ala_carte_purchases (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users (id) ON DELETE CASCADE,
  service_id uuid NOT NULL REFERENCES public.ala_carte_services(id),

  -- Payment Reference
  stripe_payment_intent_id text,
  stripe_invoice_id text,

  -- Purchase Details
  amount_paid integer NOT NULL,
  currency text NOT NULL DEFAULT 'eur',

  -- Status
  status text NOT NULL DEFAULT 'pending', -- pending, completed, refunded, canceled

  -- Fulfillment
  assigned_agent_id uuid,
  fulfilled_at timestamptz,

  -- Metadata
  metadata jsonb DEFAULT '{}'::jsonb,

  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- Add foreign key constraint for agent assignment
ALTER TABLE public.ala_carte_purchases
  DROP CONSTRAINT IF EXISTS fk_ala_carte_purchases_agent;
ALTER TABLE public.ala_carte_purchases
  ADD CONSTRAINT fk_ala_carte_purchases_agent
  FOREIGN KEY (assigned_agent_id)
  REFERENCES public.agent_profiles(id)
  ON DELETE SET NULL;

-- Indexes
CREATE INDEX IF NOT EXISTS idx_ala_carte_purchases_user_id ON public.ala_carte_purchases(user_id);
CREATE INDEX IF NOT EXISTS idx_ala_carte_purchases_status ON public.ala_carte_purchases(status);
CREATE INDEX IF NOT EXISTS idx_ala_carte_purchases_service_id ON public.ala_carte_purchases(service_id);
CREATE INDEX IF NOT EXISTS idx_ala_carte_purchases_payment_intent ON public.ala_carte_purchases(stripe_payment_intent_id);
CREATE INDEX IF NOT EXISTS idx_ala_carte_purchases_agent ON public.ala_carte_purchases(assigned_agent_id);

-- Enable RLS
ALTER TABLE public.ala_carte_purchases ENABLE ROW LEVEL SECURITY;

-- RLS Policies

-- Users can view their own purchases
DROP POLICY IF EXISTS ala_carte_purchases_self_read ON public.ala_carte_purchases;
CREATE POLICY ala_carte_purchases_self_read
  ON public.ala_carte_purchases
  FOR SELECT
  USING (auth.uid() = user_id);

-- Users can create their own purchases
DROP POLICY IF EXISTS ala_carte_purchases_self_insert ON public.ala_carte_purchases;
CREATE POLICY ala_carte_purchases_self_insert
  ON public.ala_carte_purchases
  FOR INSERT
  WITH CHECK (auth.uid() = user_id);

-- Service role can do anything (for webhooks)
DROP POLICY IF EXISTS ala_carte_purchases_service_write ON public.ala_carte_purchases;
CREATE POLICY ala_carte_purchases_service_write
  ON public.ala_carte_purchases
  FOR ALL
  USING ((SELECT auth.role()) = 'service_role')
  WITH CHECK ((SELECT auth.role()) = 'service_role');

-- Agents can view and update purchases (for fulfillment)
DROP POLICY IF EXISTS ala_carte_purchases_agent_access ON public.ala_carte_purchases;
CREATE POLICY ala_carte_purchases_agent_access
  ON public.ala_carte_purchases
  FOR ALL
  USING (
    EXISTS (
      SELECT 1 FROM public.user_roles
      WHERE user_id = auth.uid()
        AND role IN ('agent', 'admin', 'super_admin')
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.user_roles
      WHERE user_id = auth.uid()
        AND role IN ('agent', 'admin', 'super_admin')
    )
  );

-- Trigger
DROP TRIGGER IF EXISTS set_timestamp_ala_carte_purchases ON public.ala_carte_purchases;
CREATE TRIGGER set_timestamp_ala_carte_purchases
  BEFORE UPDATE ON public.ala_carte_purchases
  FOR EACH ROW
  EXECUTE FUNCTION public.set_updated_at();

COMMENT ON TABLE public.ala_carte_purchases IS
  'One-time service purchases by Partners (separate from subscriptions)';

-- ROLLBACK:
-- DROP TABLE IF EXISTS public.ala_carte_purchases CASCADE;
-- DROP TABLE IF EXISTS public.ala_carte_services CASCADE;
