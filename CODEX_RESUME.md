# Codex AI - Resume Point
## Quick Reference to Continue Frontend Work

**Status:** You've completed ~40% of the frontend. Time to finish the data integration!

---

## 📍 Where You Left Off

According to `docs/CODEX_FRONTEND_TASKS.md` (lines 603-608):

✅ **Done:**
1. Auth system basics (partner tab = sign-in only)
2. ClientDashboard stub + mock data
3. CampaignDetail stub page
4. Billing stub page
5. AlaCarte stub page
6. Settings stub page

🚧 **Next:** Replace mock data with real Supabase queries

---

## 🎯 Your Mission

**Goal:** Complete the client portal data integration (2-4 hours)

**Priority:**
1. **ClientDashboard** - Real campaign data from database
2. **CampaignDetail** - Real milestone & activity data
3. **Billing** - Real subscription & payment data
4. **AlaCarte** - Real services & purchases
5. **Settings** - Real partner profile data
6. **ProtectedRoute** - Role-based access control
7. **Polish** - Loading, error, empty states

---

## 📋 Quick Checklist

### Step 1: Update useAuth Hook (15 mins)

**File:** `src/hooks/useAuth.ts`

Add role detection:
```typescript
const [userRole, setUserRole] = useState<string | null>(null);

useEffect(() => {
  if (session?.user) {
    supabase
      .from('user_roles')
      .select('role')
      .eq('user_id', session.user.id)
      .single()
      .then(({ data }) => setUserRole(data?.role || 'user'));
  }
}, [session]);

return {
  user,
  userRole,
  isPartner: userRole === 'partner',
  isAgent: ['agent', 'admin', 'super_admin'].includes(userRole || ''),
  // ... existing returns
};
```

### Step 2: Create ProtectedRoute Component (10 mins)

**File:** `src/components/ProtectedRoute.tsx` (create new)

See `docs/CODEX_FRONTEND_TASKS.md` lines 106-133 for full code.

### Step 3: Update ClientDashboard with Real Data (30 mins)

**File:** `src/pages/client/ClientDashboard.tsx`

Replace mock data with:
```typescript
// Real campaigns query
const { data: campaigns } = useQuery({
  queryKey: ['campaigns', user?.id],
  queryFn: async () => {
    const { data } = await supabase
      .from('campaigns')
      .select(`
        *,
        assigned_agent:agent_profiles(first_name, last_name, email),
        milestones:campaign_milestones(id, status)
      `)
      .eq('user_id', user.id)
      .eq('status', 'active');
    return data;
  },
});
```

See `docs/CODEX_FRONTEND_TASKS.md` lines 231-260 for complete queries.

### Step 4: Build Campaign Components (45 mins)

Create these in `src/components/client/`:

**CampaignCard.tsx:**
- Shows campaign name, status, progress bar
- Assigned agent info
- Link to detail page

**ActivityFeed.tsx:**
- Timeline of events
- Relative timestamps
- Activity icons

**MilestoneList.tsx:**
- Grouped by status
- Checkboxes for completed
- Due dates

See `docs/CODEX_FRONTEND_TASKS.md` lines 396-439 for specs.

### Step 5: Complete Other Pages (1 hour)

**CampaignDetail** (lines 279-311):
- Fetch single campaign with relations
- Show milestones, activity, details tabs

**Billing** (lines 313-353):
- Fetch active subscription
- Fetch payment history
- Display in cards/tables

**AlaCarte** (lines 355-392):
- Fetch service catalog
- Fetch user's purchases
- Purchase button handler

**Settings** (lines 394-409):
- Fetch partner profile
- Display read-only for now

### Step 6: Update Routing (20 mins)

**File:** `src/App.tsx`

Add client routes with ProtectedRoute wrapper.

See `docs/CODEX_FRONTEND_TASKS.md` lines 135-170 for routing code.

### Step 7: Add States (30 mins)

For each page, add:
- Loading skeletons (use shadcn Skeleton)
- Empty states (friendly message + icon)
- Error states (error message + retry)

Example in `docs/CODEX_FRONTEND_TASKS.md` lines 447-458.

---

## 🗂️ Files You'll Touch

**Modify (exist, need updates):**
- `src/hooks/useAuth.ts` - Add role detection
- `src/pages/Auth.tsx` - Already done, verify dual-tabs work
- `src/App.tsx` - Add client routes
- `src/pages/client/ClientDashboard.tsx` - Replace mock data
- `src/pages/client/CampaignDetail.tsx` - Add real queries
- `src/pages/client/Billing.tsx` - Add real queries
- `src/pages/client/AlaCarte.tsx` - Add real queries
- `src/pages/client/Settings.tsx` - Add real queries

**Create (don't exist yet):**
- `src/components/ProtectedRoute.tsx` - New
- `src/components/client/CampaignCard.tsx` - New
- `src/components/client/ActivityFeed.tsx` - New
- `src/components/client/MilestoneList.tsx` - New
- `src/components/client/MetricCard.tsx` - New (optional)

---

## 🎨 Design Reference

**Match existing portal style:**
- Check `src/pages/Portal.tsx` for card layouts
- Check `src/pages/PortalProfile.tsx` for form patterns
- Use existing shadcn/ui components
- Same color scheme, fonts, spacing

**Status badge colors:**
```typescript
const statusColors = {
  active: 'bg-green-100 text-green-800',
  pending: 'bg-yellow-100 text-yellow-800',
  in_progress: 'bg-blue-100 text-blue-800',
  completed: 'bg-gray-100 text-gray-800',
  canceled: 'bg-red-100 text-red-800',
};
```

---

## 🧪 How to Test Your Work

### 1. Create Test User & Data

```bash
# 1. Sign up at http://localhost:8080/auth
#    Email: testpartner@westlevy.com
#    Password: Test123!

# 2. Load test data
docker exec -i supabase_db_westlevy-website \
  psql -U postgres -d postgres < supabase/test-data.sql

# This creates:
# - Partner profile
# - Campaign with 5 milestones
# - Activity feed with 5 events
# - Subscription (Apex, €800/mo)
# - 2 payments
# - Ala carte services
```

### 2. Test Partner Login

```bash
# 1. Go to /auth
# 2. Click "Partners" tab
# 3. Sign in with testpartner@westlevy.com
# 4. Should redirect to /client/dashboard
# 5. Should see campaign card
# 6. Click campaign → should show details
# 7. Check /client/billing → should show subscription
```

### 3. Verify Data Loads

Open browser console, check:
- No errors
- Queries fetching from Supabase
- Data rendering correctly
- Loading states show first
- Empty states when no data

---

## 🔍 Database Reference

**Tables you'll query:**

| Table | Purpose | Key Columns |
|-------|---------|-------------|
| campaigns | Partner's service projects | id, name, status, tier_id, assigned_agent_id |
| campaign_milestones | Deliverables/tasks | campaign_id, title, status, due_date |
| campaign_activity | Event timeline | campaign_id, title, description, created_at |
| stripe_subscriptions | Subscription info | user_id, tier_id, status, current_period_end |
| stripe_payments | Payment history | user_id, amount_total, status, created_at |
| partner_profiles | Partner account | user_id, company_name, contact_name, account_status |
| ala_carte_services | Service catalog | service_id, name, price_amount, is_active |
| ala_carte_purchases | Purchase orders | user_id, service_id, status, fulfilled_at |
| agent_profiles | Assigned agents | id, first_name, last_name, email |

**Full TypeScript types:** `src/integrations/supabase/types.ts`

---

## 🆘 Stuck? Quick Fixes

**Problem:** Type errors with Supabase queries
**Solution:** Check `src/integrations/supabase/types.ts` for exact table/column names

**Problem:** Data not showing
**Solution:**
1. Check browser console for errors
2. Verify test data loaded: `http://127.0.0.1:54323` → Database → Tables
3. Check query in Supabase Studio SQL editor

**Problem:** Routing not working
**Solution:** Make sure ProtectedRoute component is wrapping routes in App.tsx

**Problem:** Can't find existing patterns
**Solution:** Look at:
- `src/pages/PortalProfile.tsx` - Tabs, forms, cards
- `src/components/portal/` - Existing components
- `src/pages/Portal.tsx` - Dashboard layout

---

## ✅ Done Criteria

**You're done when:**
- [ ] All pages load without errors
- [ ] Real data displays (no more mock data)
- [ ] Partner login → /client/dashboard redirect works
- [ ] Agent login → /portal redirect works
- [ ] Campaign card shows test campaign
- [ ] Campaign detail shows milestones & activity
- [ ] Billing shows subscription & payments
- [ ] Ala carte shows services
- [ ] Loading states present
- [ ] Empty states present
- [ ] No console errors

**Then:** Update `docs/CODEX_FRONTEND_TASKS.md` lines 603-608 with ✅

---

## 📞 Resources

**Your main guide:** `docs/CODEX_FRONTEND_TASKS.md` (complete specs)

**Quick reference:**
- Database types: `src/integrations/supabase/types.ts`
- Existing portal: `src/pages/Portal*.tsx`
- Components: `src/components/portal/`
- Test data: `supabase/test-data.sql`

**Test everything:** `docs/E2E_TESTING_GUIDE.md` (use after you're done)

---

**You got this! Focus on data integration first, polish later.** 🚀

**Estimated time:** 2-4 hours to completion
**Last checkpoint:** Basic structure done, mock data present
**Next checkpoint:** Real data integrated, components built
