-- Migration: Create Stripe integration tables
-- WHY: Track Stripe customers, subscriptions, and payments in our database
-- WHAT: Creates stripe_customers, stripe_subscriptions, stripe_payments tables + RLS policies

-- =============================================================================
-- 1. STRIPE_CUSTOMERS TABLE
-- =============================================================================

CREATE TABLE IF NOT EXISTS public.stripe_customers (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users (id) ON DELETE CASCADE,
  stripe_customer_id text NOT NULL UNIQUE,

  -- Metadata
  email text,
  name text,

  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),

  UNIQUE(user_id)
);

-- Indexes
CREATE INDEX IF NOT EXISTS idx_stripe_customers_user_id ON public.stripe_customers(user_id);
CREATE INDEX IF NOT EXISTS idx_stripe_customers_stripe_id ON public.stripe_customers(stripe_customer_id);

-- Enable RLS
ALTER TABLE public.stripe_customers ENABLE ROW LEVEL SECURITY;

-- RLS Policies

-- Users can view their own customer record
DROP POLICY IF EXISTS stripe_customers_self_read ON public.stripe_customers;
CREATE POLICY stripe_customers_self_read
  ON public.stripe_customers
  FOR SELECT
  USING (auth.uid() = user_id);

-- Only service role can write (via webhooks)
DROP POLICY IF EXISTS stripe_customers_service_write ON public.stripe_customers;
CREATE POLICY stripe_customers_service_write
  ON public.stripe_customers
  FOR ALL
  USING ((SELECT auth.role()) = 'service_role')
  WITH CHECK ((SELECT auth.role()) = 'service_role');

-- Trigger
DROP TRIGGER IF EXISTS set_timestamp_stripe_customers ON public.stripe_customers;
CREATE TRIGGER set_timestamp_stripe_customers
  BEFORE UPDATE ON public.stripe_customers
  FOR EACH ROW
  EXECUTE FUNCTION public.set_updated_at();

COMMENT ON TABLE public.stripe_customers IS
  'Maps Supabase users to Stripe customer IDs';

-- =============================================================================
-- 2. STRIPE_SUBSCRIPTIONS TABLE
-- =============================================================================

CREATE TABLE IF NOT EXISTS public.stripe_subscriptions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users (id) ON DELETE CASCADE,
  stripe_subscription_id text NOT NULL UNIQUE,
  stripe_customer_id text NOT NULL,

  -- Subscription Details
  tier_id text NOT NULL, -- foundation, ascent, apex, legacy
  billing_period text NOT NULL, -- monthly, yearly
  stripe_price_id text NOT NULL,

  -- Status
  status text NOT NULL, -- active, canceled, past_due, unpaid, incomplete, trialing
  cancel_at_period_end boolean NOT NULL DEFAULT false,

  -- Dates
  current_period_start timestamptz,
  current_period_end timestamptz,
  canceled_at timestamptz,
  ended_at timestamptz,
  trial_start timestamptz,
  trial_end timestamptz,

  -- Metadata
  metadata jsonb DEFAULT '{}'::jsonb,

  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- Add foreign key constraint to stripe_customers
ALTER TABLE public.stripe_subscriptions
  DROP CONSTRAINT IF EXISTS fk_stripe_subscriptions_customer;
ALTER TABLE public.stripe_subscriptions
  ADD CONSTRAINT fk_stripe_subscriptions_customer
  FOREIGN KEY (stripe_customer_id)
  REFERENCES public.stripe_customers(stripe_customer_id)
  ON DELETE CASCADE;

-- Indexes
CREATE INDEX IF NOT EXISTS idx_stripe_subscriptions_user_id ON public.stripe_subscriptions(user_id);
CREATE INDEX IF NOT EXISTS idx_stripe_subscriptions_stripe_id ON public.stripe_subscriptions(stripe_subscription_id);
CREATE INDEX IF NOT EXISTS idx_stripe_subscriptions_status ON public.stripe_subscriptions(status);
CREATE INDEX IF NOT EXISTS idx_stripe_subscriptions_tier ON public.stripe_subscriptions(tier_id);
CREATE INDEX IF NOT EXISTS idx_stripe_subscriptions_customer ON public.stripe_subscriptions(stripe_customer_id);

-- Enable RLS
ALTER TABLE public.stripe_subscriptions ENABLE ROW LEVEL SECURITY;

-- RLS Policies

-- Users can view their own subscriptions
DROP POLICY IF EXISTS stripe_subscriptions_self_read ON public.stripe_subscriptions;
CREATE POLICY stripe_subscriptions_self_read
  ON public.stripe_subscriptions
  FOR SELECT
  USING (auth.uid() = user_id);

-- Only service role can write (via webhooks)
DROP POLICY IF EXISTS stripe_subscriptions_service_write ON public.stripe_subscriptions;
CREATE POLICY stripe_subscriptions_service_write
  ON public.stripe_subscriptions
  FOR ALL
  USING ((SELECT auth.role()) = 'service_role')
  WITH CHECK ((SELECT auth.role()) = 'service_role');

-- Agents can view all subscriptions
DROP POLICY IF EXISTS stripe_subscriptions_agent_read ON public.stripe_subscriptions;
CREATE POLICY stripe_subscriptions_agent_read
  ON public.stripe_subscriptions
  FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.user_roles
      WHERE user_id = auth.uid()
        AND role IN ('agent', 'admin', 'super_admin')
    )
  );

-- Trigger
DROP TRIGGER IF EXISTS set_timestamp_stripe_subscriptions ON public.stripe_subscriptions;
CREATE TRIGGER set_timestamp_stripe_subscriptions
  BEFORE UPDATE ON public.stripe_subscriptions
  FOR EACH ROW
  EXECUTE FUNCTION public.set_updated_at();

COMMENT ON TABLE public.stripe_subscriptions IS
  'Tracks subscription lifecycle for recurring service plans';

-- =============================================================================
-- 3. STRIPE_PAYMENTS TABLE
-- =============================================================================

CREATE TABLE IF NOT EXISTS public.stripe_payments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users (id) ON DELETE CASCADE,

  -- Stripe References
  stripe_payment_intent_id text UNIQUE,
  stripe_charge_id text,
  stripe_invoice_id text,
  stripe_customer_id text NOT NULL,
  stripe_subscription_id text, -- NULL for one-time payments

  -- Payment Details
  amount_total integer NOT NULL, -- in cents
  amount_subtotal integer,
  currency text NOT NULL DEFAULT 'eur',

  -- Type
  payment_type text NOT NULL, -- subscription, one_time
  tier_id text, -- for subscriptions
  purchase_id uuid, -- for one-time purchases (reference to ala_carte_purchases)

  -- Status
  status text NOT NULL, -- succeeded, pending, failed, refunded

  -- Metadata
  metadata jsonb DEFAULT '{}'::jsonb,

  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- Indexes
CREATE INDEX IF NOT EXISTS idx_stripe_payments_user_id ON public.stripe_payments(user_id);
CREATE INDEX IF NOT EXISTS idx_stripe_payments_intent_id ON public.stripe_payments(stripe_payment_intent_id);
CREATE INDEX IF NOT EXISTS idx_stripe_payments_subscription_id ON public.stripe_payments(stripe_subscription_id);
CREATE INDEX IF NOT EXISTS idx_stripe_payments_status ON public.stripe_payments(status);
CREATE INDEX IF NOT EXISTS idx_stripe_payments_created ON public.stripe_payments(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_stripe_payments_customer ON public.stripe_payments(stripe_customer_id);

-- Enable RLS
ALTER TABLE public.stripe_payments ENABLE ROW LEVEL SECURITY;

-- RLS Policies

-- Users can view their own payments
DROP POLICY IF EXISTS stripe_payments_self_read ON public.stripe_payments;
CREATE POLICY stripe_payments_self_read
  ON public.stripe_payments
  FOR SELECT
  USING (auth.uid() = user_id);

-- Only service role can write (via webhooks)
DROP POLICY IF EXISTS stripe_payments_service_write ON public.stripe_payments;
CREATE POLICY stripe_payments_service_write
  ON public.stripe_payments
  FOR ALL
  USING ((SELECT auth.role()) = 'service_role')
  WITH CHECK ((SELECT auth.role()) = 'service_role');

-- Agents can view all payments
DROP POLICY IF EXISTS stripe_payments_agent_read ON public.stripe_payments;
CREATE POLICY stripe_payments_agent_read
  ON public.stripe_payments
  FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.user_roles
      WHERE user_id = auth.uid()
        AND role IN ('agent', 'admin', 'super_admin')
    )
  );

-- Trigger
DROP TRIGGER IF EXISTS set_timestamp_stripe_payments ON public.stripe_payments;
CREATE TRIGGER set_timestamp_stripe_payments
  BEFORE UPDATE ON public.stripe_payments
  FOR EACH ROW
  EXECUTE FUNCTION public.set_updated_at();

COMMENT ON TABLE public.stripe_payments IS
  'Records all payment events (both subscription and one-time payments)';

-- ROLLBACK:
-- DROP TABLE IF EXISTS public.stripe_payments CASCADE;
-- DROP TABLE IF EXISTS public.stripe_subscriptions CASCADE;
-- DROP TABLE IF EXISTS public.stripe_customers CASCADE;
