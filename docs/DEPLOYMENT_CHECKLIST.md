# Production Deployment Checklist
## West Levy Creative - Dual-Portal System

This checklist covers deploying the complete dual-portal system to production.

---

## Pre-Deployment Verification

### ✅ Local Testing Complete

- [ ] All migrations applied successfully (`supabase db reset`)
- [ ] Database linting passes (`supabase db lint`)
- [ ] TypeScript types generated (`supabase gen types typescript --local`)
- [ ] Frontend builds without errors (`npm run build`)
- [ ] All tests passing (if applicable)

### ✅ Auth System Testing

- [ ] Agent signup works (`/auth` → Agents tab → Sign up)
- [ ] Agent login redirects to `/portal`
- [ ] Partner signup blocked (`/auth` → Partners tab → Shows invitation message)
- [ ] Partner login redirects to `/client/dashboard`
- [ ] Role-based routing enforced (wrong role can't access wrong portal)

### ✅ Portal Testing

**Agent Portal:**
- [ ] Dashboard loads (`/portal`)
- [ ] Onboarding flow works (`/portal/onboarding`)
- [ ] Profile editor works (`/portal/profile`)
- [ ] Settings page functional (`/portal/settings`)
- [ ] Inquiries display (`/portal/inquiries`)

**Client Portal:**
- [ ] Dashboard loads with test data (`/client/dashboard`)
- [ ] Campaign detail page works (`/client/campaigns/:id`)
- [ ] Billing page shows subscription info (`/client/billing`)
- [ ] Ala carte page displays services (`/client/ala-carte`)
- [ ] Settings page functional (`/client/settings`)

### ✅ Database Verification

- [ ] All 9 new tables created
- [ ] RLS policies enabled on all tables
- [ ] Helper functions created (get_user_role, is_partner, is_agent)
- [ ] Foreign key constraints working
- [ ] Test data loads without errors (`supabase/test-data.sql`)

---

## Step 1: Database Migration

### Push Migrations to Production

```bash
# 1. Link to production project (if not already)
supabase link --project-ref [your-project-ref]

# 2. Verify you're on the right project
supabase status

# 3. Push all new migrations
supabase db push --linked

# 4. Verify migrations applied
# Check via Supabase Studio → Database → Tables
```

**Migrations to be applied (6 new):**
- ✅ 0009_add_partner_role.sql
- ✅ 0010_partner_profiles.sql
- ✅ 0011_stripe_tables.sql
- ✅ 0012_campaign_tables.sql
- ✅ 0013_ala_carte_tables.sql
- ✅ 0014_helper_functions.sql

### Verify Production Schema

```bash
# Generate types from production
supabase gen types typescript --linked > src/integrations/supabase/types-prod.ts

# Compare with local types
diff src/integrations/supabase/types.ts src/integrations/supabase/types-prod.ts

# Should be identical (or only minor formatting differences)
```

**Check in Studio:**
- [ ] Open https://supabase.com/dashboard/project/[project-ref]/editor
- [ ] Verify new tables exist:
  - partner_profiles
  - stripe_customers
  - stripe_subscriptions
  - stripe_payments
  - campaigns
  - campaign_milestones
  - campaign_activity
  - ala_carte_services
  - ala_carte_purchases
- [ ] Check RLS policies are enabled (lock icon)

---

## Step 2: Edge Functions Deployment

### Set Environment Secrets

```bash
# 1. Set Stripe secret key (production)
supabase secrets set STRIPE_SECRET_KEY=sk_live_...

# 2. Set webhook secret (get from Stripe Dashboard after Step 3)
# (We'll do this after configuring webhook endpoint)
# supabase secrets set STRIPE_WEBHOOK_SECRET=whsec_...

# 3. Verify secrets are set
supabase secrets list
# Should show: STRIPE_SECRET_KEY (hidden)
```

### Deploy Functions

```bash
# 1. Deploy stripe webhook handler
supabase functions deploy stripe-webhook

# 2. Deploy ala carte checkout
supabase functions deploy create-ala-carte-checkout

# 3. Verify deployment
supabase functions list

# Should show:
# - stripe-webhook (deployed, version X)
# - create-ala-carte-checkout (deployed, version X)
# - create-checkout-session (already deployed)
```

**Get Function URLs:**
```bash
# Webhook URL will be:
https://[project-ref].supabase.co/functions/v1/stripe-webhook

# Ala carte checkout URL:
https://[project-ref].supabase.co/functions/v1/create-ala-carte-checkout
```

---

## Step 3: Stripe Configuration

### Configure Webhook Endpoint

1. Go to [Stripe Dashboard → Developers → Webhooks](https://dashboard.stripe.com/webhooks)

2. Click **"Add endpoint"**

3. Enter webhook URL:
   ```
   https://[your-project-ref].supabase.co/functions/v1/stripe-webhook
   ```

4. Select API version: **2024-06-20** (or latest)

5. **Select events to listen for:**
   - `checkout.session.completed`
   - `customer.subscription.created`
   - `customer.subscription.updated`
   - `customer.subscription.deleted`
   - `invoice.payment_succeeded`
   - `invoice.payment_failed`
   - `payment_intent.succeeded`

6. Click **"Add endpoint"**

7. **Copy the Signing Secret** (starts with `whsec_...`)

8. Add secret to Supabase:
   ```bash
   supabase secrets set STRIPE_WEBHOOK_SECRET=whsec_...
   ```

9. **Redeploy webhook function** to pick up new secret:
   ```bash
   supabase functions deploy stripe-webhook
   ```

### Test Webhook

1. In Stripe Dashboard → Webhooks → [your endpoint]
2. Click **"Send test webhook"**
3. Select `checkout.session.completed`
4. Click **"Send test webhook"**
5. Check response shows **200 OK**
6. Verify in Supabase Studio that test data was NOT created (test webhooks don't create real data)

**For real test:**
- Complete a test checkout in **test mode**
- Check Webhook delivery log shows 200 OK
- Verify data created in Supabase tables

---

## Step 4: Frontend Deployment

### Update Environment Variables

**In your hosting platform (Vercel/Netlify/etc.):**

```bash
# Production Supabase
VITE_SUPABASE_URL=https://[project-ref].supabase.co
VITE_SUPABASE_ANON_KEY=[production-anon-key]

# Production Stripe (if used client-side - currently not needed)
# VITE_STRIPE_PUBLISHABLE_KEY=pk_live_...
```

### Build & Deploy

**Option A: Automatic (Vercel/Netlify)**
```bash
# 1. Push to GitHub main branch
git add .
git commit -m "Deploy dual-portal system"
git push origin main

# 2. Auto-deploys via GitHub integration
# Watch deployment logs in platform dashboard
```

**Option B: Manual**
```bash
# 1. Build locally
npm run build

# 2. Test production build locally
npm run preview

# 3. Deploy dist/ folder to hosting
# (Platform-specific commands)
```

### Post-Deployment Verification

Once deployed, test the production site:

**✅ Public Pages**
- [ ] Home page loads
- [ ] Services page loads
- [ ] Contact form works
- [ ] Navigation functional

**✅ Auth Flow**
- [ ] `/auth` page loads
- [ ] Two tabs visible (Partners/Agents)
- [ ] Agent signup works
- [ ] Partner signup blocked
- [ ] Login redirects correctly

**✅ Agent Portal**
- [ ] Can access `/portal` after agent login
- [ ] All existing features work
- [ ] No regressions

**✅ Client Portal** (after test purchase)
- [ ] Can access `/client/dashboard` after partner login
- [ ] Campaign data displays
- [ ] Billing info shows
- [ ] Ala carte services listed

---

## Step 5: End-to-End Purchase Test

### Complete a Test Purchase

**⚠️ Use Stripe TEST mode for this:**

1. **Create test user:**
   - Go to `/auth` → Partners tab → Sign in
   - Use a new test email: `testpurchase@example.com`
   - Create password

2. **Complete checkout:**
   - Visit `/services` page
   - Select a tier (e.g., Apex - €800/month)
   - Click "Start Partnership Now"
   - Use Stripe test card: `4242 4242 4242 4242`
   - Complete payment

3. **Verify webhook fired:**
   - Stripe Dashboard → Webhooks → [endpoint] → Recent deliveries
   - Should show `checkout.session.completed` with 200 OK

4. **Check database:**
   - Supabase Studio → Database
   - Verify records created:
     - ✅ `stripe_customers` (1 row)
     - ✅ `stripe_subscriptions` (1 row, status: active)
     - ✅ `stripe_payments` (1 row, status: succeeded)
     - ✅ `partner_profiles` (1 row, account_status: active)
     - ✅ `user_roles` (partner role assigned)
     - ✅ `campaigns` (1 row, status: active)

5. **Test partner login:**
   - Sign in with `testpurchase@example.com`
   - Should redirect to `/client/dashboard`
   - Should see campaign card
   - Check `/client/billing` shows subscription

**If webhook didn't fire:**
- Check webhook secret is set correctly
- Check function logs: `supabase functions logs stripe-webhook`
- Verify Stripe webhook endpoint is active
- Re-send webhook from Stripe Dashboard

---

## Step 6: Production Monitoring

### Set Up Monitoring

**Stripe Webhook Health:**
- Stripe Dashboard → Webhooks → [endpoint]
- Monitor "Recent deliveries" for failures
- Set up email alerts for failed webhooks

**Supabase Logs:**
```bash
# Watch function logs
supabase functions logs stripe-webhook --follow

# Check for errors
supabase functions logs stripe-webhook | grep -i error
```

**Database Monitoring:**
- Supabase Dashboard → Database → Connection pooling
- Monitor query performance
- Check RLS policy performance

### Error Handling

**Common Issues:**

1. **Webhook 400 error**
   - Check webhook secret matches
   - Verify Stripe API version compatibility
   - Review function logs for details

2. **Database constraint violations**
   - Check user exists before webhook fires
   - Verify RLS policies allow service role writes
   - Check foreign key relationships

3. **Payment succeeds but no data**
   - Webhook not configured correctly
   - Service role key not set
   - Check function logs for errors

---

## Step 7: Switch to Live Mode

**⚠️ Only do this when ready for real payments:**

### Stripe Live Mode

1. **Get live keys:**
   - Stripe Dashboard → Developers → API Keys
   - Copy **Live** publishable and secret keys

2. **Update Supabase secrets:**
   ```bash
   supabase secrets set STRIPE_SECRET_KEY=sk_live_...
   ```

3. **Update webhook:**
   - Stripe Dashboard → Live mode → Webhooks
   - Configure same endpoint with live webhook secret
   - Update Supabase: `supabase secrets set STRIPE_WEBHOOK_SECRET=whsec_live_...`

4. **Redeploy functions:**
   ```bash
   supabase functions deploy stripe-webhook
   supabase functions deploy create-ala-carte-checkout
   ```

### Frontend Live Keys

Update environment variables in hosting platform:
```bash
# If using client-side Stripe (not currently)
# VITE_STRIPE_PUBLISHABLE_KEY=pk_live_...
```

### Test with Real Payment

**⚠️ This will charge a real card:**

1. Complete checkout with real card
2. Verify webhook fires
3. Verify data created in database
4. Verify partner can login and see campaign
5. **Immediately refund the test charge** in Stripe Dashboard

---

## Post-Deployment Tasks

### Documentation

- [ ] Update README.md with production URLs
- [ ] Update STATUS.md with deployment info
- [ ] Document any environment-specific changes
- [ ] Update team on new features

### Cleanup

- [ ] Remove test data from production:
  ```sql
  DELETE FROM stripe_customers WHERE stripe_customer_id LIKE 'cus_test%';
  DELETE FROM campaigns WHERE name LIKE '%Test%';
  DELETE FROM partner_profiles WHERE contact_name = 'Test Partner';
  ```

- [ ] Remove test users from Auth (if any)

### Security Review

- [ ] RLS policies enabled on all tables ✅
- [ ] Service role key never exposed to frontend ✅
- [ ] Webhook signature verification enabled ✅
- [ ] Anon key has limited permissions ✅
- [ ] No sensitive data in frontend ✅

### Performance

- [ ] Check database query performance
- [ ] Review function execution times
- [ ] Monitor webhook processing time
- [ ] Optimize if needed

---

## Rollback Plan

**If something goes wrong:**

### Database Rollback

```bash
# This is why we test thoroughly first!
# Rolling back migrations is complex - better to fix forward

# If absolutely necessary:
# 1. Drop new tables (⚠️ destroys data)
# 2. Remove new enum value (⚠️ complex, avoid)
# 3. Restore from backup

# Better approach: Fix issues and deploy patch
```

### Function Rollback

```bash
# Redeploy previous version
# (Supabase keeps function versions)

# Or disable webhook:
# - Pause endpoint in Stripe Dashboard
# - Fix issue
# - Redeploy
# - Re-enable webhook
```

### Frontend Rollback

```bash
# Revert to previous commit
git revert HEAD
git push origin main

# Or deploy previous build
# (Platform-specific)
```

---

## Success Criteria

**Deployment is successful when:**

✅ All migrations applied to production
✅ Edge functions deployed and running
✅ Stripe webhook configured and firing
✅ Test purchase creates all expected records
✅ Partner can login and see dashboard
✅ Agent portal still works (no regressions)
✅ No console errors on any page
✅ All RLS policies enforced
✅ Monitoring in place

---

## Support & Troubleshooting

**Stuck? Check:**
1. Function logs: `supabase functions logs [function-name]`
2. Stripe webhook deliveries
3. Database table contents in Studio
4. Browser console for frontend errors
5. This checklist for missed steps

**Need help?**
- Review [WEBHOOK_SETUP.md](WEBHOOK_SETUP.md)
- Review [LOCAL_DEVELOPMENT.md](LOCAL_DEVELOPMENT.md)
- Check Supabase Discord/Documentation
- Review Stripe webhook documentation

---

**Good luck with deployment! 🚀**
