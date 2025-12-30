# End-to-End Testing Guide
## West Levy Creative - Dual-Portal System

This guide covers complete end-to-end testing scenarios for the dual-portal system.

---

## Test Environment Setup

### Prerequisites

```bash
# 1. Supabase running locally
supabase start

# 2. Dev server running
npm run dev

# 3. Webhook function running (optional for full flow)
supabase functions serve stripe-webhook --env-file .env.local

# 4. Test data loaded (optional)
# See instructions below
```

---

## Scenario 1: Agent Full Flow

**Goal:** Test complete agent onboarding and portal usage

### Step 1: Agent Signup

1. Navigate to http://localhost:8080/auth
2. Click **"Agents"** tab
3. Fill signup form:
   - Email: `agent.test@westlevy.com`
   - Password: `SecurePass123!`
4. Click **"Sign Up"**

**Expected:**
- ✅ Account created successfully
- ✅ Redirects to `/portal/onboarding`
- ✅ `user_roles` table has row with role='agent'

**Verify in Studio:**
```sql
SELECT email, role FROM auth.users u
JOIN user_roles r ON u.id = r.user_id
WHERE email = 'agent.test@westlevy.com';
```

### Step 2: Complete Onboarding

1. **Step 1 - Basic Info:**
   - Honorific: Dr.
   - First Name: Sarah
   - Last Name: Johnson
   - Role: PR Strategist
   - Specialties: Press Relations, Crisis Management
   - Click "Next"

2. **Step 2 - Bio:**
   - Short bio: "Award-winning PR strategist with 10+ years experience"
   - Full bio paragraphs: "Experienced..." (add 2-3 paragraphs)
   - Click "Next"

3. **Step 3 - Images:**
   - Click "Skip for now" (or upload images if testing)

4. **Step 4 - Calendly:**
   - URL: `https://calendly.com/sarahjohnson`
   - Click "Next"

5. **Step 5 - Contact:**
   - Phone: +1-555-123-4567
   - Email: agent.test@westlevy.com
   - Click "Complete"

**Expected:**
- ✅ Profile saved to `agent_profiles`
- ✅ `profile_completeness` calculated
- ✅ Redirects to `/portal`
- ✅ Shows "Your profile is XX% complete"

### Step 3: Test Agent Portal Features

**Dashboard** (`/portal`):
- ✅ Shows profile status card
- ✅ Quick action cards visible
- ✅ Getting started checklist tracks progress

**Profile Editor** (`/portal/profile`):
- ✅ Can edit all fields
- ✅ Changes save successfully
- ✅ Profile completeness updates

**Settings** (`/portal/settings`):
- ✅ Can update Calendly URL
- ✅ Can set inquiry routing email

**Inquiries** (`/portal/inquiries`):
- ✅ Shows "No inquiries yet" if empty
- ✅ Can view inquiries if any exist

---

## Scenario 2: Partner Signup Blocked

**Goal:** Verify partners cannot self-register

### Test Partner Signup Blocked

1. Navigate to http://localhost:8080/auth
2. Click **"Partners"** tab

**Expected:**
- ✅ Only "Sign In" tab visible
- ✅ "Sign Up" tab hidden or disabled
- ✅ Message displayed: "Partner accounts are invitation-only. Contact us at hello@westlevy.com"
- ✅ Cannot create partner account

**Verify:**
- Try to manually navigate to signup (if exposed)
- Should show error or redirect

---

## Scenario 2A: Token-Based Partner Signup

**Goal:** Verify secure token-based signup after purchase

This scenario tests the complete flow:
1. Customer purchases subscription (no account yet)
2. Webhook generates signup token
3. Customer receives magic link
4. Customer creates account with token
5. Account automatically linked to purchase

### Step 1: Simulate Purchase Without Account

**Setup webhook listener:**
```bash
# Terminal 1: Serve webhook function
supabase functions serve stripe-webhook --env-file .env.local --no-verify-jwt

# Terminal 2: Forward webhooks
stripe listen --forward-to http://127.0.0.1:54321/functions/v1/stripe-webhook
```

**Make test purchase:**
1. Visit http://localhost:8080/services
2. Select a tier (e.g., Foundation - €400/month)
3. Click "Start Partnership Now"
4. Fill Stripe checkout form:
   - Email: `newpartner@example.com` (IMPORTANT: Use email that DOESN'T exist in system yet)
   - Card: `4242 4242 4242 4242`
   - Other fields: Any valid data
5. Complete payment

**Expected webhook behavior:**
```
[Checkout] Mode: subscription, Email: newpartner@example.com
[Checkout] User not found, generating signup token for: newpartner@example.com
[Checkout] Generated signup token for newpartner@example.com
[Checkout] Token: [32-char token]
[Checkout] Magic link: http://localhost:8080/auth?token=[token]&email=newpartner%40example.com
```

### Step 2: Verify Token Created

**Check database:**
```sql
SELECT token, email, used, expires_at, stripe_checkout_session_id
FROM partner_signup_tokens
WHERE email = 'newpartner@example.com'
ORDER BY created_at DESC
LIMIT 1;
```

**Expected:**
- ✅ Token row exists
- ✅ `used = false`
- ✅ `expires_at` is 7 days from now
- ✅ `stripe_checkout_session_id` matches checkout session
- ✅ Email matches purchase email

### Step 3: Use Magic Link to Signup

1. Copy the magic link from webhook logs (or construct manually):
   ```
   http://localhost:8080/auth?token=[token-from-db]&email=newpartner@example.com
   ```

2. Navigate to that URL in browser

**Expected:**
- ✅ Auth page loads
- ✅ Blue alert box appears: "Complete your partnership signup using your verified purchase link"
- ✅ Email field is pre-filled with `newpartner@example.com`
- ✅ Email field is disabled (locked)
- ✅ Form is in signup mode (not login)
- ✅ "Partners" / "Agents" tabs NOT shown (token flow takes precedence)

3. Fill signup form:
   - Full Name: `New Partner`
   - Password: `SecurePass123!`
   - Confirm password: `SecurePass123!`

4. Click "Create Account"

**Expected:**
- ✅ Account created successfully
- ✅ Toast: "Check your email - We sent a verification link to finish creating your account."
- ✅ Form replaced with email verification message

**Check console logs (browser dev tools):**
```
Token marked as used
Purchase processed successfully
```

### Step 4: Verify Token Marked as Used

**Check database:**
```sql
SELECT token, email, used, used_at, used_by_user_id
FROM partner_signup_tokens
WHERE email = 'newpartner@example.com'
ORDER BY created_at DESC
LIMIT 1;
```

**Expected:**
- ✅ `used = true`
- ✅ `used_at` is recent timestamp
- ✅ `used_by_user_id` matches created user ID

### Step 5: Verify User Created

**Check auth.users:**
```sql
SELECT id, email, email_confirmed_at, created_at
FROM auth.users
WHERE email = 'newpartner@example.com';
```

**Expected:**
- ✅ User row exists
- ✅ `email_confirmed_at` is NULL (needs email verification)
- ✅ User ID matches `used_by_user_id` in token

### Step 6: Verify Purchase Processed

**Check stripe_customers:**
```sql
SELECT user_id, stripe_customer_id, email
FROM stripe_customers
WHERE email = 'newpartner@example.com';
```

**Expected:**
- ✅ Row exists
- ✅ `user_id` matches created user
- ✅ `stripe_customer_id` populated

**Check stripe_subscriptions:**
```sql
SELECT user_id, tier_id, status, billing_period
FROM stripe_subscriptions
WHERE user_id = (SELECT id FROM auth.users WHERE email = 'newpartner@example.com');
```

**Expected:**
- ✅ Row exists
- ✅ `tier_id` matches purchased tier
- ✅ `status = 'active'` or `'trialing'`
- ✅ All subscription fields populated

**Check partner_profiles:**
```sql
SELECT user_id, contact_name, account_status
FROM partner_profiles
WHERE user_id = (SELECT id FROM auth.users WHERE email = 'newpartner@example.com');
```

**Expected:**
- ✅ Row exists
- ✅ `account_status = 'active'`
- ✅ `contact_name` populated (from checkout or user metadata)

**Check user_roles:**
```sql
SELECT user_id, role
FROM user_roles
WHERE user_id = (SELECT id FROM auth.users WHERE email = 'newpartner@example.com');
```

**Expected:**
- ✅ Row exists
- ✅ `role = 'partner'`

**Check campaigns:**
```sql
SELECT user_id, name, tier_id, status, stripe_subscription_id
FROM campaigns
WHERE user_id = (SELECT id FROM auth.users WHERE email = 'newpartner@example.com');
```

**Expected:**
- ✅ Row exists
- ✅ `status = 'active'`
- ✅ `tier_id` matches subscription
- ✅ `stripe_subscription_id` populated
- ✅ Campaign name based on tier (e.g., "Foundation Campaign")

### Step 7: Verify Email and Login

1. Check for verification email (in local Supabase inbox or email service)
2. Click verification link in email
3. Should redirect to `/client/dashboard`

**If email not available, manually confirm:**
```sql
UPDATE auth.users
SET email_confirmed_at = now()
WHERE email = 'newpartner@example.com';
```

4. Navigate to http://localhost:8080/auth
5. Click "Partners" tab
6. Sign in:
   - Email: `newpartner@example.com`
   - Password: `SecurePass123!`

**Expected:**
- ✅ Login successful
- ✅ Redirects to `/client/dashboard`
- ✅ Dashboard shows campaign created from purchase
- ✅ Billing page shows active subscription
- ✅ All partner data accessible

### Step 8: Security Tests

**Test 1: Token Reuse Prevention**
1. Copy the same magic link used earlier
2. Open in new incognito window
3. Try to signup again with different email

**Expected:**
- ✅ Red alert: "This signup link is invalid or has expired"
- ✅ Email field NOT pre-filled
- ✅ Signup button disabled
- ✅ Cannot create account with used token

**Test 2: Invalid Token**
1. Visit `http://localhost:8080/auth?token=INVALID123&email=test@example.com`

**Expected:**
- ✅ Red alert: "This signup link is invalid or has expired"
- ✅ Toast notification: "Invalid or expired link"
- ✅ Cannot proceed with signup

**Test 3: Mismatched Email**
1. Get valid token from database
2. Visit `http://localhost:8080/auth?token=[valid-token]&email=wrong@example.com`

**Expected:**
- ✅ Token validation fails
- ✅ Red alert shown
- ✅ Cannot signup

**Test 4: Expired Token**
```sql
-- Manually expire a token for testing
UPDATE partner_signup_tokens
SET expires_at = now() - interval '1 day'
WHERE email = '[test-email]' AND used = false;
```

Then try to use that token's magic link.

**Expected:**
- ✅ Token validation fails
- ✅ Error message shown
- ✅ Cannot signup with expired token

### Step 9: Production Verification

**After deploying to production:**

1. Use Stripe test mode for purchase
2. Check webhook logs in Supabase dashboard:
   - Functions → process-token-signup → Logs
   - Functions → stripe-webhook → Logs

3. Verify magic link in production email
4. Complete full signup flow
5. Confirm all database records created

**Production checklist:**
- [ ] Webhook URL configured in Stripe dashboard
- [ ] Webhook secret set in Supabase secrets
- [ ] Email service configured (SendGrid, etc.)
- [ ] Magic links use production domain
- [ ] All Edge Functions deployed
- [ ] Migrations applied to production
- [ ] Test purchase completes successfully

---

## Scenario 3: Partner Full Flow (With Test Data)

**Goal:** Test complete partner dashboard experience

### Step 1: Create Test User

Since partners can't self-signup, create manually:

**Option A: Via Supabase Studio**
1. Open http://127.0.0.1:54323
2. Authentication → Users → Add User
3. Email: `testpartner@westlevy.com`
4. Password: `PartnerPass123!`
5. Auto Confirm User: ✅

**Option B: Via SQL**
```sql
-- This uses Supabase Auth Admin API internally
-- For testing, create via Studio (Option A)
```

### Step 2: Load Test Data

```bash
# Run the test data script
cat > /tmp/load-test-data.sql << 'EOF'
\i supabase/test-data.sql
EOF

# Execute via Docker
docker exec -i supabase_db_westlevy-website psql -U postgres -d postgres < /tmp/load-test-data.sql
```

**This creates:**
- Stripe customer record
- Active subscription (Apex tier, €800/month)
- Partner profile
- Partner role assignment
- Active campaign with 5 milestones
- Campaign activity feed (5 events)
- Payment history (2 payments)
- Ala carte services catalog
- 1 completed ala carte purchase

### Step 3: Partner Login

1. Navigate to http://localhost:8080/auth
2. Click **"Partners"** tab
3. Sign in:
   - Email: `testpartner@westlevy.com`
   - Password: `PartnerPass123!`

**Expected:**
- ✅ Login successful
- ✅ Redirects to `/client/dashboard`
- ✅ Dashboard loads without errors

### Step 4: Test Client Dashboard

**Dashboard** (`/client/dashboard`):
- ✅ Shows "Welcome back, Test Partner"
- ✅ Metrics cards display:
  - Active Campaigns: 1
  - Completed Deliverables: 2
  - This Month's Activity: 5
- ✅ Campaign card shows:
  - Name: "Apex PR Campaign"
  - Status: Active (green badge)
  - Progress bar: 40% (2 of 5 milestones)
  - Assigned agent info (if assigned)
- ✅ Recent activity feed shows 5 events
- ✅ Click "View Details" navigates to campaign

**Campaign Detail** (`/client/campaigns/:id`):
- ✅ Campaign header displays correctly
- ✅ Tabs present: Milestones, Activity, Details
- ✅ **Milestones tab:**
  - Shows 5 milestones grouped by status
  - Pending (1), In Progress (2), Completed (2)
  - Status chips color-coded
  - Due dates visible
- ✅ **Activity tab:**
  - Shows 5 activity items
  - Timeline format
  - Relative timestamps ("2 days ago")
- ✅ **Details tab:**
  - Campaign metadata
  - Start/end dates
  - Tier info

**Billing** (`/client/billing`):
- ✅ Subscription card shows:
  - Tier: Apex
  - Price: €800/month
  - Status: Active (green badge)
  - Next billing: [date]
- ✅ Payment history table shows 2 payments
- ✅ "Manage Billing" button present (may not work yet)

**Ala Carte** (`/client/ala-carte`):
- ✅ Service catalog displays 5 services
- ✅ Each service card shows:
  - Name, description, price
  - "Purchase" button
- ✅ My Purchases section shows 1 completed purchase
- ✅ Purchase shows: service name, date, status, price

**Settings** (`/client/settings`):
- ✅ Partner profile info displays
- ✅ Company name, contact name, industry
- ✅ Account status shown

### Step 5: Test Navigation

- ✅ Click between all client pages
- ✅ Navigation works smoothly
- ✅ No 404 errors
- ✅ Back button works
- ✅ Can logout and login again

---

## Scenario 4: Full Purchase Flow (Live Test)

**Goal:** Test real checkout → webhook → dashboard flow

**⚠️ Requires Stripe CLI and webhook function running**

### Setup

```bash
# Terminal 1: Serve webhook
supabase functions serve stripe-webhook --env-file .env.local

# Terminal 2: Forward webhooks
stripe listen --forward-to http://127.0.0.1:54321/functions/v1/stripe-webhook

# Terminal 3: Dev server
npm run dev
```

### Step 1: Create New User

1. Go to `/auth` → Agents tab
2. Sign up: `newcustomer@test.com` / `Password123!`
3. Complete agent onboarding (minimal profile)
4. Logout

### Step 2: Complete Purchase

1. Visit http://localhost:8080/services
2. Select a tier (e.g., Foundation - €400/month)
3. Click "Start Partnership Now"

**Expected:**
- ✅ Redirects to Stripe Checkout
- ✅ Checkout form loads

4. Fill payment info:
   - Email: `newcustomer@test.com`
   - Card: `4242 4242 4242 4242`
   - Expiry: Any future date
   - CVC: Any 3 digits
   - Name: Test Customer
   - Country: Any

5. Click "Subscribe"

**Expected:**
- ✅ Payment processes
- ✅ Redirects to `/checkout/success`
- ✅ Success message shows
- ✅ Session ID displayed

### Step 3: Verify Webhook Fired

**Check Terminal 2 (Stripe CLI):**
```
✔ checkout.session.completed [200] POST http://127.0.0.1:54321/functions/v1/stripe-webhook
```

**Check Terminal 1 (Function logs):**
```
[Checkout] Mode: subscription, Email: newcustomer@test.com
[Checkout] Found user: [uuid]
[Checkout] Created/updated stripe_customer
[Checkout] Created subscription: sub_xxx
[Checkout] Assigned partner role to user
[Checkout] Created/updated partner profile
[Checkout] Created campaign for subscription
```

### Step 4: Verify Database

Open Studio → Database, check:

**stripe_customers:**
```sql
SELECT * FROM stripe_customers WHERE email = 'newcustomer@test.com';
```
- ✅ Row exists with Stripe customer ID

**stripe_subscriptions:**
```sql
SELECT * FROM stripe_subscriptions
WHERE user_id = (SELECT id FROM auth.users WHERE email = 'newcustomer@test.com');
```
- ✅ Row exists
- ✅ Status: 'active' or 'trialing'
- ✅ tier_id matches selected tier

**partner_profiles:**
```sql
SELECT * FROM partner_profiles
WHERE user_id = (SELECT id FROM auth.users WHERE email = 'newcustomer@test.com');
```
- ✅ Row exists
- ✅ account_status: 'active'

**user_roles:**
```sql
SELECT * FROM user_roles
WHERE user_id = (SELECT id FROM auth.users WHERE email = 'newcustomer@test.com');
```
- ✅ Role changed from 'agent' to 'partner' (or has 'partner' role)

**campaigns:**
```sql
SELECT * FROM campaigns
WHERE user_id = (SELECT id FROM auth.users WHERE email = 'newcustomer@test.com');
```
- ✅ Row exists
- ✅ status: 'active'
- ✅ tier_id matches
- ✅ Linked to subscription

### Step 5: Test Partner Login

1. Go to `/auth` → Partners tab
2. Sign in: `newcustomer@test.com` / `Password123!`

**Expected:**
- ✅ Redirects to `/client/dashboard`
- ✅ Shows newly created campaign
- ✅ Billing page shows subscription
- ✅ Campaign status: Active

**This proves the full flow works!** 🎉

---

## Scenario 5: Role-Based Access Control

**Goal:** Verify RLS policies work

### Test Partner Access

**As Partner (logged in):**

1. Try to access agent portal:
   - Navigate to http://localhost:8080/portal

**Expected:**
- ✅ Redirected to `/client/dashboard`
- ✅ Cannot access `/portal` pages

2. Check can only see own data:
   - Dashboard shows only own campaigns
   - Billing shows only own payments
   - Cannot see other partners' data

### Test Agent Access

**As Agent (logged in):**

1. Try to access client portal:
   - Navigate to http://localhost:8080/client/dashboard

**Expected:**
- ✅ Redirected to `/portal`
- ✅ Cannot access `/client` pages

2. Check can see assigned campaigns:
   - If assigned to campaign, can view it
   - Cannot view unassigned campaigns (unless admin)

### Test Unauthenticated Access

**Not logged in:**

1. Try to access portals:
   - Navigate to `/portal`
   - Navigate to `/client/dashboard`

**Expected:**
- ✅ Both redirect to `/auth`
- ✅ Cannot access protected routes

---

## Scenario 6: Ala Carte Purchase (Future)

**Goal:** Test one-time service purchase

**⚠️ Requires additional implementation**

### When Implemented:

1. Partner logs in
2. Navigates to `/client/ala-carte`
3. Clicks "Purchase" on a service
4. Completes checkout
5. Webhook fires
6. Purchase status updates to 'completed'
7. Shows in purchase history

**Expected data flow:**
```
Purchase button click →
Create ala_carte_purchases (pending) →
Redirect to Stripe checkout →
Payment succeeds →
payment_intent.succeeded webhook fires →
Update purchase (completed) →
Shows in dashboard
```

---

## Test Result Checklist

### Core Functionality

- [ ] Agent signup works
- [ ] Agent login redirects to /portal
- [ ] Partner signup blocked
- [ ] Partner login redirects to /client/dashboard
- [ ] Role-based routing enforced

### Data Flow

- [ ] Webhook receives events
- [ ] Database records created correctly
- [ ] RLS policies enforced
- [ ] Test data loads without errors

### UI/UX

- [ ] All pages load without errors
- [ ] Navigation works
- [ ] Loading states display
- [ ] Empty states show correctly
- [ ] Error handling works

### Security

- [ ] Partners can't access /portal
- [ ] Agents can't access /client
- [ ] Unauthenticated redirects to /auth
- [ ] RLS prevents data leakage
- [ ] Webhook signature verified

---

## Troubleshooting

### Webhook Not Firing

**Check:**
1. Stripe CLI running? (`stripe listen`)
2. Webhook function running? (`supabase functions serve`)
3. Correct URL in Stripe CLI forward command
4. Check function logs for errors

**Fix:**
```bash
# Restart services
# Terminal 1
supabase functions serve stripe-webhook --env-file .env.local --no-verify-jwt

# Terminal 2
stripe listen --forward-to http://127.0.0.1:54321/functions/v1/stripe-webhook
```

### Database Records Not Created

**Check:**
1. Function logs show errors?
2. User exists before checkout?
3. RLS policies allow service role writes?
4. Foreign key constraints satisfied?

**Debug:**
```bash
# Check function logs
supabase functions logs stripe-webhook

# Check service role can write
# (Should be handled by service role key)
```

### Portal Not Redirecting Correctly

**Check:**
1. `useAuth` hook fetching role correctly?
2. ProtectedRoute component working?
3. User has role assigned in `user_roles`?

**Debug:**
```sql
-- Check user role
SELECT u.email, r.role
FROM auth.users u
LEFT JOIN user_roles r ON u.id = r.user_id
WHERE u.email = '[test-email]';
```

---

## Performance Testing

### Load Testing

**Test with multiple users:**
1. Create 10 test partners
2. Load test data for each
3. Login and navigate simultaneously
4. Check response times

**Expected:**
- All pages load under 2 seconds
- Database queries optimized
- No N+1 query issues

### Webhook Performance

**Test webhook processing time:**
1. Trigger multiple events rapidly
2. Monitor function execution time
3. Check database write performance

**Target:**
- Webhook processes in < 500ms
- No event loss
- Idempotent operations work

---

## Regression Testing

**After each change, re-test:**

1. Agent portal still works (no regressions)
2. Existing features functional
3. New features integrate smoothly
4. No console errors
5. No broken links

---

**Complete E2E testing before deployment!** ✅
