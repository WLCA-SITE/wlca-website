# Stripe Subscription Integration Plan for Supabase AI

This document contains the complete backend implementation plan for Stripe subscription integration with West Levy Creative's 4 subscription packages.

---

## Overview

**Goal:** Enable users to subscribe to one of 4 partnership tiers (Foundation, Ascent, Apex, Legacy) with monthly or yearly billing via Stripe Checkout.

**Architecture:**
- Frontend: React app with pricing toggle and checkout buttons (already built)
- Backend: Supabase Edge Functions + PostgreSQL
- Payment Processing: Stripe Checkout + Webhooks

---

## Part 1: Database Schema

### 1.1 Add Stripe Customer ID to Users

```sql
-- Add stripe_customer_id column to auth.users metadata
-- Note: We'll store this in a custom table instead since we can't modify auth.users directly

CREATE TABLE IF NOT EXISTS public.user_stripe_data (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE UNIQUE NOT NULL,
  stripe_customer_id TEXT UNIQUE NOT NULL,
  email TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Enable RLS
ALTER TABLE public.user_stripe_data ENABLE ROW LEVEL SECURITY;

-- Policy: Users can only view their own Stripe data
CREATE POLICY "Users can view own stripe data"
  ON public.user_stripe_data FOR SELECT
  TO authenticated
  USING (user_id = auth.uid());

-- Policy: Service role can manage all
CREATE POLICY "Service role can manage all stripe data"
  ON public.user_stripe_data FOR ALL
  TO service_role
  USING (true)
  WITH CHECK (true);

-- Index for fast lookups
CREATE INDEX idx_user_stripe_data_user_id ON public.user_stripe_data(user_id);
CREATE INDEX idx_user_stripe_data_customer_id ON public.user_stripe_data(stripe_customer_id);
```

### 1.2 Create Subscriptions Table

```sql
-- Subscriptions table to mirror Stripe subscription state
CREATE TABLE IF NOT EXISTS public.subscriptions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  stripe_subscription_id TEXT UNIQUE NOT NULL,
  stripe_customer_id TEXT NOT NULL,
  price_id TEXT NOT NULL,
  product_id TEXT,
  status TEXT NOT NULL CHECK (status IN ('active', 'past_due', 'canceled', 'incomplete', 'incomplete_expired', 'trialing', 'unpaid')),
  current_period_start TIMESTAMPTZ,
  current_period_end TIMESTAMPTZ,
  cancel_at_period_end BOOLEAN DEFAULT FALSE,
  canceled_at TIMESTAMPTZ,
  trial_start TIMESTAMPTZ,
  trial_end TIMESTAMPTZ,
  metadata JSONB DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Enable RLS
ALTER TABLE public.subscriptions ENABLE ROW LEVEL SECURITY;

-- Policy: Users can view their own subscriptions
CREATE POLICY "Users can view own subscriptions"
  ON public.subscriptions FOR SELECT
  TO authenticated
  USING (user_id = auth.uid());

-- Policy: Service role can manage all subscriptions
CREATE POLICY "Service role can manage all subscriptions"
  ON public.subscriptions FOR ALL
  TO service_role
  USING (true)
  WITH CHECK (true);

-- Indexes for performance
CREATE INDEX idx_subscriptions_user_id ON public.subscriptions(user_id);
CREATE INDEX idx_subscriptions_stripe_sub_id ON public.subscriptions(stripe_subscription_id);
CREATE INDEX idx_subscriptions_status ON public.subscriptions(status);
CREATE INDEX idx_subscriptions_customer_id ON public.subscriptions(stripe_customer_id);
```

### 1.3 Create Webhook Events Log Table (Optional but Recommended)

```sql
-- Log all webhook events for debugging and reconciliation
CREATE TABLE IF NOT EXISTS public.stripe_webhook_events (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  event_id TEXT UNIQUE NOT NULL,
  event_type TEXT NOT NULL,
  event_data JSONB NOT NULL,
  processed BOOLEAN DEFAULT FALSE,
  error TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Enable RLS
ALTER TABLE public.stripe_webhook_events ENABLE ROW LEVEL SECURITY;

-- Policy: Only service role can access
CREATE POLICY "Service role can manage webhook events"
  ON public.stripe_webhook_events FOR ALL
  TO service_role
  USING (true)
  WITH CHECK (true);

-- Index for fast lookups
CREATE INDEX idx_webhook_events_event_id ON public.stripe_webhook_events(event_id);
CREATE INDEX idx_webhook_events_type ON public.stripe_webhook_events(event_type);
CREATE INDEX idx_webhook_events_processed ON public.stripe_webhook_events(processed);
```

### 1.4 Create Updated At Trigger Function

```sql
-- Function to automatically update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Apply trigger to tables
CREATE TRIGGER update_user_stripe_data_updated_at
  BEFORE UPDATE ON public.user_stripe_data
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_subscriptions_updated_at
  BEFORE UPDATE ON public.subscriptions
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();
```

---

## Part 2: Edge Functions

### 2.1 Create Checkout Session Function

**File:** `supabase/functions/create-checkout-session/index.ts`

```typescript
import { serve } from 'https://deno.land/std@0.168.0/http/server.ts'
import Stripe from 'https://esm.sh/stripe@14.21.0'
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.39.7'

const stripe = new Stripe(Deno.env.get('STRIPE_SECRET_KEY') as string, {
  apiVersion: '2023-10-16',
})

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

serve(async (req) => {
  // Handle CORS preflight
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  try {
    const supabase = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_ANON_KEY') ?? '',
      {
        global: {
          headers: { Authorization: req.headers.get('Authorization')! },
        },
      }
    )

    // Get authenticated user
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser()

    if (authError || !user) {
      return new Response(
        JSON.stringify({ error: 'Unauthorized' }),
        {
          status: 401,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        }
      )
    }

    // Get request body
    const { priceId } = await req.json()

    if (!priceId) {
      return new Response(
        JSON.stringify({ error: 'Missing priceId' }),
        {
          status: 400,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        }
      )
    }

    // Create Supabase admin client for DB operations
    const supabaseAdmin = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    )

    // Check if user already has a Stripe customer
    const { data: stripeData } = await supabaseAdmin
      .from('user_stripe_data')
      .select('stripe_customer_id')
      .eq('user_id', user.id)
      .single()

    let customerId = stripeData?.stripe_customer_id

    // Create Stripe customer if doesn't exist
    if (!customerId) {
      const customer = await stripe.customers.create({
        email: user.email,
        metadata: {
          supabase_user_id: user.id,
        },
      })
      customerId = customer.id

      // Save to database
      await supabaseAdmin.from('user_stripe_data').insert({
        user_id: user.id,
        stripe_customer_id: customerId,
        email: user.email,
      })
    }

    // Create Checkout Session
    const session = await stripe.checkout.sessions.create({
      customer: customerId,
      line_items: [
        {
          price: priceId,
          quantity: 1,
        },
      ],
      mode: 'subscription',
      success_url: `${req.headers.get('origin')}/success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${req.headers.get('origin')}/services`,
      metadata: {
        user_id: user.id,
      },
    })

    return new Response(
      JSON.stringify({ url: session.url }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 200,
      }
    )
  } catch (error) {
    console.error('Error creating checkout session:', error)
    return new Response(
      JSON.stringify({ error: error.message }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 500,
      }
    )
  }
})
```

### 2.2 Create Stripe Webhook Handler Function

**File:** `supabase/functions/stripe-webhook/index.ts`

```typescript
import { serve } from 'https://deno.land/std@0.168.0/http/server.ts'
import Stripe from 'https://esm.sh/stripe@14.21.0'
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.39.7'

const stripe = new Stripe(Deno.env.get('STRIPE_SECRET_KEY') as string, {
  apiVersion: '2023-10-16',
})

const webhookSecret = Deno.env.get('STRIPE_WEBHOOK_SECRET') as string

serve(async (req) => {
  const signature = req.headers.get('stripe-signature')

  if (!signature) {
    return new Response('No signature', { status: 400 })
  }

  try {
    const body = await req.text()
    const event = stripe.webhooks.constructEvent(body, signature, webhookSecret)

    // Create Supabase admin client
    const supabase = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    )

    // Log the event
    await supabase.from('stripe_webhook_events').insert({
      event_id: event.id,
      event_type: event.type,
      event_data: event.data,
    })

    // Handle different event types
    switch (event.type) {
      case 'checkout.session.completed': {
        const session = event.data.object as Stripe.Checkout.Session

        // Get the subscription
        if (session.subscription && session.metadata?.user_id) {
          const subscription = await stripe.subscriptions.retrieve(
            session.subscription as string
          )

          // Upsert subscription to database
          await supabase.from('subscriptions').upsert({
            user_id: session.metadata.user_id,
            stripe_subscription_id: subscription.id,
            stripe_customer_id: subscription.customer as string,
            price_id: subscription.items.data[0].price.id,
            product_id: subscription.items.data[0].price.product as string,
            status: subscription.status,
            current_period_start: new Date(subscription.current_period_start * 1000).toISOString(),
            current_period_end: new Date(subscription.current_period_end * 1000).toISOString(),
            cancel_at_period_end: subscription.cancel_at_period_end,
            metadata: subscription.metadata,
          }, {
            onConflict: 'stripe_subscription_id'
          })
        }
        break
      }

      case 'customer.subscription.updated':
      case 'customer.subscription.deleted': {
        const subscription = event.data.object as Stripe.Subscription

        // Find user by stripe_customer_id
        const { data: stripeData } = await supabase
          .from('user_stripe_data')
          .select('user_id')
          .eq('stripe_customer_id', subscription.customer as string)
          .single()

        if (stripeData) {
          await supabase.from('subscriptions').upsert({
            user_id: stripeData.user_id,
            stripe_subscription_id: subscription.id,
            stripe_customer_id: subscription.customer as string,
            price_id: subscription.items.data[0].price.id,
            product_id: subscription.items.data[0].price.product as string,
            status: subscription.status,
            current_period_start: new Date(subscription.current_period_start * 1000).toISOString(),
            current_period_end: new Date(subscription.current_period_end * 1000).toISOString(),
            cancel_at_period_end: subscription.cancel_at_period_end,
            canceled_at: subscription.canceled_at
              ? new Date(subscription.canceled_at * 1000).toISOString()
              : null,
            metadata: subscription.metadata,
          }, {
            onConflict: 'stripe_subscription_id'
          })
        }
        break
      }

      case 'invoice.paid':
      case 'invoice.payment_failed': {
        const invoice = event.data.object as Stripe.Invoice
        // You can add custom logic here (send emails, update status, etc.)
        console.log(`Invoice ${event.type}:`, invoice.id)
        break
      }
    }

    // Mark event as processed
    await supabase
      .from('stripe_webhook_events')
      .update({ processed: true })
      .eq('event_id', event.id)

    return new Response(JSON.stringify({ received: true }), {
      headers: { 'Content-Type': 'application/json' },
      status: 200,
    })
  } catch (error) {
    console.error('Webhook error:', error)

    // Log error to database
    const supabase = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    )

    try {
      await supabase.from('stripe_webhook_events').insert({
        event_id: 'error',
        event_type: 'webhook.error',
        event_data: { error: error.message },
        processed: false,
        error: error.message,
      })
    } catch (e) {
      console.error('Failed to log webhook error:', e)
    }

    return new Response(
      JSON.stringify({ error: error.message }),
      { status: 400 }
    )
  }
})
```

---

## Part 3: Environment Variables

Add these secrets to your Supabase project (Project Settings → Edge Functions → Secrets):

```bash
STRIPE_SECRET_KEY=sk_test_... # or sk_live_... for production
STRIPE_PUBLISHABLE_KEY=pk_test_... # or pk_live_... for production
STRIPE_WEBHOOK_SECRET=whsec_... # Get this after creating webhook endpoint in Stripe
```

---

## Part 4: Deployment Steps

### 4.1 Deploy Edge Functions

```bash
# Deploy create-checkout-session function
supabase functions deploy create-checkout-session --no-verify-jwt

# Deploy stripe-webhook function
supabase functions deploy stripe-webhook --no-verify-jwt
```

### 4.2 Get Edge Function URLs

After deployment, note the URLs:
- Checkout: `https://[project-ref].supabase.co/functions/v1/create-checkout-session`
- Webhook: `https://[project-ref].supabase.co/functions/v1/stripe-webhook`

---

## Part 5: Stripe Dashboard Configuration

### 5.1 Create Products and Prices

In Stripe Dashboard → Products:

**Create 4 Products:**

1. **Foundation** ($400/month, $4000/year)
2. **Ascent** ($600/month, $6000/year)
3. **Apex** ($800/month, $8000/year)
4. **Legacy** ($1000/month, $10000/year)

For each product, create 2 prices (monthly recurring & yearly recurring).

**Copy the Price IDs** and update `src/data/services.ts` in the frontend.

### 5.2 Create Webhook Endpoint

In Stripe Dashboard → Developers → Webhooks:

1. Click "Add endpoint"
2. Paste webhook Edge Function URL: `https://[project-ref].supabase.co/functions/v1/stripe-webhook`
3. Select events to listen for:
   - `checkout.session.completed`
   - `customer.subscription.created`
   - `customer.subscription.updated`
   - `customer.subscription.deleted`
   - `invoice.paid`
   - `invoice.payment_failed`
4. Click "Add endpoint"
5. Copy the **Signing secret** (starts with `whsec_`) and add to Supabase Secrets as `STRIPE_WEBHOOK_SECRET`

---

## Part 6: Frontend Integration

Update the checkout handler in `src/components/packages/PackageCards.tsx` (line 37):

```typescript
const handleCheckout = async (tierId: string, priceId: string) => {
  setCheckoutLoading(tierId);

  try {
    const { data: { session } } = await supabase.auth.getSession();

    if (!session) {
      toast({
        title: "Authentication Required",
        description: "Please sign in to subscribe.",
        variant: "destructive",
      });
      navigate('/auth');
      return;
    }

    const response = await fetch(
      `https://[YOUR-PROJECT-REF].supabase.co/functions/v1/create-checkout-session`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${session.access_token}`
        },
        body: JSON.stringify({ priceId }),
      }
    );

    if (!response.ok) throw new Error('Failed to create checkout session');

    const { url } = await response.json();
    window.location.href = url;
  } catch (error) {
    console.error('Checkout error:', error);
    toast({
      title: "Checkout Error",
      description: "Unable to start checkout. Please try again.",
      variant: "destructive",
    });
    setCheckoutLoading(null);
  }
};
```

---

## Part 7: Testing Checklist

### 7.1 Test Mode (Stripe Dashboard → Developers → toggle "Test mode")

1. ✅ Create test checkout session
2. ✅ Complete test checkout with card `4242 4242 4242 4242`
3. ✅ Verify subscription created in Supabase `subscriptions` table
4. ✅ Verify webhook events logged in `stripe_webhook_events` table
5. ✅ Test subscription update (upgrade/downgrade)
6. ✅ Test subscription cancellation
7. ✅ Test failed payment with card `4000 0000 0000 0341`

### 7.2 Stripe CLI for Local Webhook Testing

```bash
# Install Stripe CLI
brew install stripe/stripe-cli/stripe

# Login
stripe login

# Forward webhooks to local Edge Function
stripe listen --forward-to https://[project-ref].supabase.co/functions/v1/stripe-webhook

# Trigger test events
stripe trigger checkout.session.completed
stripe trigger customer.subscription.updated
```

---

## Part 8: Security Checklist

- ✅ RLS enabled on all tables
- ✅ Webhook signature verification implemented
- ✅ Service role key stored securely (not in client code)
- ✅ User can only access their own subscription data
- ✅ Edge Functions use proper authentication
- ✅ CORS headers configured correctly

---

## Part 9: Monitoring & Maintenance

### 9.1 Queries to Run Regularly

```sql
-- Check active subscriptions
SELECT u.email, s.status, s.current_period_end, s.price_id
FROM subscriptions s
JOIN auth.users u ON s.user_id = u.id
WHERE s.status = 'active'
ORDER BY s.current_period_end DESC;

-- Check failed webhooks
SELECT event_type, created_at, error
FROM stripe_webhook_events
WHERE processed = false
ORDER BY created_at DESC;

-- Check subscription statuses breakdown
SELECT status, COUNT(*) as count
FROM subscriptions
GROUP BY status;
```

### 9.2 Reconciliation Job (Run Weekly)

Compare Stripe subscriptions with your database to catch any missed webhook events.

---

## Summary for Supabase AI

**Please execute the following in order:**

1. **Run all SQL migrations** from Part 1 (Database Schema)
2. **Create Edge Functions** from Part 2 (create both files)
3. **Confirm secrets** are set (Part 3)
4. **Deploy Edge Functions** (Part 4)
5. **Provide URLs** for webhook and checkout endpoints

After completion, the human will:
- Create Stripe Products/Prices
- Update frontend with Price IDs
- Configure webhook in Stripe Dashboard
- Test the integration

---

**End of Plan**
