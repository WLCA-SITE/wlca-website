# Stripe Webhook Setup & Testing Guide

## Overview

This guide covers setting up and testing the Stripe webhook integration for the West Levy dual-portal system.

---

## Local Development Testing

### 1. Prerequisites

- Stripe CLI installed: `brew install stripe/stripe-cli/stripe`
- Supabase running locally: `supabase start`
- Edge function deployed locally (see below)

### 2. Deploy Webhook Function Locally

```bash
# Start Supabase (if not running)
supabase start

# Serve the webhook function locally
supabase functions serve stripe-webhook --env-file .env.local
```

### 3. Forward Webhooks Using Stripe CLI

```bash
# Login to Stripe CLI
stripe login

# Forward webhooks to local function
stripe listen --forward-to http://127.0.0.1:54321/functions/v1/stripe-webhook

# Copy the webhook signing secret shown (starts with whsec_...)
# Add it to .env.local:
# STRIPE_WEBHOOK_SECRET=whsec_...
```

### 4. Trigger Test Events

In a new terminal, trigger Stripe test events:

```bash
# Test checkout session completed (subscription)
stripe trigger checkout.session.completed

# Test payment succeeded
stripe trigger invoice.payment_succeeded

# Test subscription updated
stripe trigger customer.subscription.updated

# Test subscription deleted
stripe trigger customer.subscription.deleted

# Test one-time payment
stripe trigger payment_intent.succeeded
```

### 5. Verify Database Changes

After triggering events, check the database:

```bash
# Check stripe_customers
supabase db execute --query "SELECT * FROM stripe_customers;"

# Check stripe_subscriptions
supabase db execute --query "SELECT * FROM stripe_subscriptions;"

# Check campaigns
supabase db execute --query "SELECT * FROM campaigns;"

# Check partner_profiles
supabase db execute --query "SELECT * FROM partner_profiles;"

# Check user_roles for partner assignment
supabase db execute --query "SELECT * FROM user_roles WHERE role = 'partner';"
```

---

## Production Deployment

### 1. Deploy Edge Functions

```bash
# Deploy webhook handler
supabase functions deploy stripe-webhook

# Deploy ala carte checkout function
supabase functions deploy create-ala-carte-checkout

# Verify deployment
supabase functions list
```

### 2. Set Environment Secrets

```bash
# Set Stripe secret key
supabase secrets set STRIPE_SECRET_KEY=sk_live_...

# Set webhook secret (get from Stripe Dashboard after step 3)
supabase secrets set STRIPE_WEBHOOK_SECRET=whsec_...

# Verify secrets (values will be hidden)
supabase secrets list
```

### 3. Configure Stripe Webhook Endpoint

1. Go to Stripe Dashboard → Developers → Webhooks
2. Click "Add endpoint"
3. Enter webhook URL:
   ```
   https://[your-project-ref].supabase.co/functions/v1/stripe-webhook
   ```
4. Select events to listen for:
   - `checkout.session.completed`
   - `customer.subscription.created`
   - `customer.subscription.updated`
   - `customer.subscription.deleted`
   - `invoice.payment_succeeded`
   - `invoice.payment_failed`
   - `payment_intent.succeeded`

5. Click "Add endpoint"
6. Copy the "Signing secret" (starts with `whsec_...`)
7. Add it to Supabase secrets:
   ```bash
   supabase secrets set STRIPE_WEBHOOK_SECRET=whsec_...
   ```

### 4. Test Production Webhook

1. Complete a test purchase in Stripe test mode
2. Check Stripe Dashboard → Developers → Webhooks → [your endpoint]
3. View recent webhook deliveries and responses
4. Verify data in production database using Supabase Studio

---

## Webhook Event Handlers

### checkout.session.completed

**What it does:**
- Creates/updates `stripe_customers` record
- Creates `stripe_subscriptions` record (if subscription)
- Assigns 'partner' role to user
- Creates/updates `partner_profiles` record
- Creates `campaigns` record linked to subscription

**Expected data flow:**
```
User completes checkout →
Webhook fires →
Customer created →
Subscription created →
Partner role assigned →
Partner profile created →
Campaign created →
Partner can login and see dashboard
```

### customer.subscription.updated

**What it does:**
- Updates `stripe_subscriptions` status, dates, cancellation info
- If canceled, updates linked `campaigns` status to 'canceled'

### customer.subscription.deleted

**What it does:**
- Marks `stripe_subscriptions` as canceled with end date
- Marks linked `campaigns` as completed with end date

### invoice.payment_succeeded

**What it does:**
- Records payment in `stripe_payments` table
- Links payment to subscription or one-time purchase

### invoice.payment_failed

**What it does:**
- Updates `stripe_subscriptions` status to 'past_due'
- (TODO: Send notification to partner)

### payment_intent.succeeded

**What it does:**
- Records one-time payment in `stripe_payments`
- Updates `ala_carte_purchases` status to 'completed'

---

## Debugging Webhooks

### Check Webhook Logs (Local)

```bash
# Watch Supabase function logs
supabase functions logs stripe-webhook --follow
```

### Check Webhook Logs (Production)

```bash
# View recent logs
supabase functions logs stripe-webhook --limit 100

# Follow logs in real-time
supabase functions logs stripe-webhook --follow
```

### Common Issues

**Issue: "No signature" error**
- Solution: Ensure `STRIPE_WEBHOOK_SECRET` is set correctly
- Verify secret matches the one from Stripe Dashboard

**Issue: "Webhook Error: Signature verification failed"**
- Solution: Webhook secret doesn't match
- Regenerate secret in Stripe Dashboard and update in Supabase

**Issue: "User not found for email"**
- Solution: User must sign up in auth system before completing checkout
- Consider creating user via Stripe metadata in future

**Issue: "Customer not found in DB"**
- Solution: Ensure `checkout.session.completed` webhook fired first
- Check webhook delivery order in Stripe Dashboard

---

## Testing Checklist

### Local Testing
- [ ] Migrations applied successfully (`supabase db reset`)
- [ ] Webhook function serves without errors
- [ ] Stripe CLI forwards events successfully
- [ ] `checkout.session.completed` creates customer, subscription, profile, role, campaign
- [ ] `invoice.payment_succeeded` records payment
- [ ] `customer.subscription.updated` syncs status changes
- [ ] `customer.subscription.deleted` ends subscription and campaign
- [ ] `payment_intent.succeeded` handles one-time payments
- [ ] Database constraints and RLS policies work correctly

### Production Testing
- [ ] Edge functions deployed successfully
- [ ] Secrets set correctly in Supabase
- [ ] Webhook endpoint configured in Stripe Dashboard
- [ ] Test purchase completes and webhook fires
- [ ] Data appears correctly in production database
- [ ] Partner can log in and see campaign in dashboard
- [ ] Webhook delivery shows 200 OK in Stripe Dashboard

---

## Next Steps

After webhook setup is complete:

1. **Claude Code (Integration):**
   - Run `supabase gen types typescript --local`
   - Update `src/integrations/supabase/types.ts`
   - Test E2E flow (checkout → webhook → dashboard)

2. **Lovable (Frontend):**
   - Build Client Dashboard pages
   - Fetch campaigns, subscriptions, payments from new tables
   - Test with real data created by webhooks

3. **Production Deployment:**
   - Push migrations: `supabase db push --linked`
   - Deploy functions (see above)
   - Configure Stripe webhook (see above)
   - Test end-to-end purchase flow
