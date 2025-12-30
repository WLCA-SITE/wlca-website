# Frontend Build Tasks for Codex

## Context

The backend is 100% complete with all migrations, edge functions, and RLS policies tested locally. You need to build the frontend for the dual-portal system that allows:
- **Partners** (paying clients) to view campaigns, billing, and purchase services
- **Agents** (team members) to continue using existing portal

## Your Tasks

### 1. Update Authentication System

#### File: `src/pages/Auth.tsx`
**Current:** Single auth page with Sign In/Sign Up tabs
**Update to:** Dual-portal auth with Partners/Agents top-level tabs

**Requirements:**
- Add a top-level tab selector: "Partners" and "Agents"
- Use Tabs component from shadcn/ui (already in project)
- **Partners tab:**
  - Show Sign In form only
  - Hide/disable Sign Up
  - Display message: "Partner accounts are invitation-only. Contact us at hello@westlevy.com"
- **Agents tab:**
  - Keep existing Sign In/Sign Up functionality unchanged
  - This should work exactly as it does now
- Match existing design system (check current Auth.tsx for styling)

**UI Structure:**
```tsx
<Tabs value={userType} onValueChange={setUserType}>
  <TabsList>
    <TabsTrigger value="partner">Partners</TabsTrigger>
    <TabsTrigger value="agent">Agents</TabsTrigger>
  </TabsList>

  <TabsContent value="partner">
    {/* Sign in form only + invitation message */}
  </TabsContent>

  <TabsContent value="agent">
    {/* Existing sign in/up forms */}
  </TabsContent>
</Tabs>
```

---

#### File: `src/hooks/useAuth.ts`
**Current:** Returns user, session, loading
**Add:** Role detection and helper flags

**New functionality:**
```typescript
export function useAuth() {
  const [user, setUser] = useState<User | null>(null);
  const [userRole, setUserRole] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Existing auth listener...

    // NEW: Fetch user role after auth
    if (session?.user) {
      fetchUserRole(session.user.id).then(role => {
        setUserRole(role);
      });
    }
  }, [session]);

  return {
    user,
    userRole,
    loading,
    isAuthenticated: !!session,
    isPartner: userRole === 'partner',
    isAgent: ['agent', 'admin', 'super_admin'].includes(userRole || ''),
  };
}

async function fetchUserRole(userId: string): Promise<string> {
  const { data } = await supabase
    .from('user_roles')
    .select('role')
    .eq('user_id', userId)
    .single();

  return data?.role || 'user';
}
```

---

### 2. Create Protected Routing

#### File: `src/components/ProtectedRoute.tsx` (NEW)
**Purpose:** Enforce role-based access and redirect to correct dashboard

**Implementation:**
```typescript
import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';

interface ProtectedRouteProps {
  children: React.ReactNode;
  requireRole?: string[];
}

export function ProtectedRoute({ children, requireRole }: ProtectedRouteProps) {
  const { user, userRole, loading } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (!loading && !user) {
      navigate('/auth');
    }

    if (!loading && user && requireRole && !requireRole.includes(userRole || '')) {
      // Redirect to appropriate dashboard
      if (userRole === 'partner') {
        navigate('/client/dashboard');
      } else {
        navigate('/portal');
      }
    }
  }, [user, userRole, loading, requireRole, navigate]);

  if (loading) {
    return <div>Loading...</div>; // Or your loading component
  }

  return <>{children}</>;
}
```

---

#### File: `src/App.tsx`
**Update routing to use ProtectedRoute:**

```typescript
import { ProtectedRoute } from '@/components/ProtectedRoute';

// Add client routes
<Routes>
  {/* Existing public routes unchanged */}

  {/* Auth page */}
  <Route path="/auth" element={<Auth />} />

  {/* Agent Portal - existing, now protected */}
  <Route
    path="/portal/*"
    element={
      <ProtectedRoute requireRole={['agent', 'admin', 'super_admin']}>
        {/* Existing portal routes */}
      </ProtectedRoute>
    }
  />

  {/* NEW: Client Dashboard - partner-only */}
  <Route
    path="/client/*"
    element={
      <ProtectedRoute requireRole={['partner']}>
        <Routes>
          <Route path="dashboard" element={<ClientDashboard />} />
          <Route path="campaigns/:id" element={<CampaignDetail />} />
          <Route path="billing" element={<Billing />} />
          <Route path="ala-carte" element={<AlaCarte />} />
          <Route path="settings" element={<Settings />} />
        </Routes>
      </ProtectedRoute>
    }
  />
</Routes>
```

---

### 3. Build Client Dashboard Pages

All pages go in: `src/pages/client/`

#### 3.1 File: `src/pages/client/ClientDashboard.tsx`
**Main overview page**

**Layout:**
- Header: "Welcome back, [Partner Name]"
- 3-column metrics cards (active campaigns, completed deliverables, this month's activity)
- Campaign cards grid (2 columns on desktop, 1 on mobile)
- Recent activity feed sidebar

**Data to fetch:**
```typescript
// Active campaigns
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
      .eq('status', 'active')
      .order('created_at', { ascending: false });
    return data;
  },
});

// Recent activity
const { data: activity } = useQuery({
  queryKey: ['activity', user?.id],
  queryFn: async () => {
    // Get user's campaign IDs first
    const { data: userCampaigns } = await supabase
      .from('campaigns')
      .select('id')
      .eq('user_id', user.id);

    const campaignIds = userCampaigns?.map(c => c.id) || [];

    const { data } = await supabase
      .from('campaign_activity')
      .select('*, campaign:campaigns(name)')
      .in('campaign_id', campaignIds)
      .order('created_at', { ascending: false })
      .limit(10);
    return data;
  },
});
```

**Components needed:**
- MetricCard (count display with icon)
- CampaignCard (see below)
- ActivityFeed (timeline list)

---

#### 3.2 File: `src/pages/client/CampaignDetail.tsx`
**Single campaign view - route: `/client/campaigns/:id`**

**Layout:**
- Campaign header (name, tier, status badge, dates)
- Assigned agent card (avatar, name, contact button)
- Tabs:
  - Milestones (list with status chips, due dates, descriptions)
  - Activity (timeline of all events)
  - Details (campaign metadata, start/end dates)

**Data to fetch:**
```typescript
const { id } = useParams();

const { data: campaign } = useQuery({
  queryKey: ['campaign', id],
  queryFn: async () => {
    const { data } = await supabase
      .from('campaigns')
      .select(`
        *,
        assigned_agent:agent_profiles(*),
        milestones:campaign_milestones(*),
        activity:campaign_activity(*),
        subscription:stripe_subscriptions(*)
      `)
      .eq('id', id)
      .single();
    return data;
  },
});
```

---

#### 3.3 File: `src/pages/client/Billing.tsx`
**Subscription and payment management**

**Layout:**
- Active subscription card (tier, price, next billing date, status badge)
- "Manage Billing" button (links to Stripe Customer Portal - TODO)
- Payment history table (date, amount, status, invoice link)

**Data to fetch:**
```typescript
// Active subscription
const { data: subscription } = useQuery({
  queryKey: ['subscription', user?.id],
  queryFn: async () => {
    const { data } = await supabase
      .from('stripe_subscriptions')
      .select('*')
      .eq('user_id', user.id)
      .in('status', ['active', 'trialing'])
      .order('created_at', { ascending: false })
      .limit(1)
      .single();
    return data;
  },
});

// Payment history
const { data: payments } = useQuery({
  queryKey: ['payments', user?.id],
  queryFn: async () => {
    const { data } = await supabase
      .from('stripe_payments')
      .select('*')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false });
    return data;
  },
});
```

---

#### 3.4 File: `src/pages/client/AlaCarte.tsx`
**One-time service purchases**

**Layout:**
- Service catalog grid (cards with name, description, price, "Purchase" button)
- My purchases section (table with service name, date, status, price)

**Data to fetch:**
```typescript
// Available services
const { data: services } = useQuery({
  queryKey: ['ala_carte_services'],
  queryFn: async () => {
    const { data } = await supabase
      .from('ala_carte_services')
      .select('*')
      .eq('is_active', true)
      .order('price_amount');
    return data;
  },
});

// User's purchases
const { data: purchases } = useQuery({
  queryKey: ['purchases', user?.id],
  queryFn: async () => {
    const { data } = await supabase
      .from('ala_carte_purchases')
      .select('*, service:ala_carte_services(*)')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false });
    return data;
  },
});
```

**Purchase flow:**
```typescript
const handlePurchase = async (service) => {
  // 1. Create purchase record
  const { data: purchase } = await supabase
    .from('ala_carte_purchases')
    .insert({
      user_id: user.id,
      service_id: service.id,
      amount_paid: service.price_amount,
      currency: service.currency,
      status: 'pending',
    })
    .select()
    .single();

  // 2. Create Stripe checkout
  const response = await fetch(`${SUPABASE_URL}/functions/v1/create-ala-carte-checkout`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${ANON_KEY}`,
    },
    body: JSON.stringify({
      priceId: service.stripe_price_id,
      purchaseId: purchase.id,
      successUrl: `${window.location.origin}/client/ala-carte?success=true`,
      cancelUrl: `${window.location.origin}/client/ala-carte`,
    }),
  });

  const { url } = await response.json();
  window.location.href = url;
};
```

---

#### 3.5 File: `src/pages/client/Settings.tsx`
**Account preferences**

**Layout:**
- Profile information (read-only display of partner_profiles data)
- Company name, contact name, industry
- Email preferences (placeholder for now)
- Account status display

**Data to fetch:**
```typescript
const { data: profile } = useQuery({
  queryKey: ['partner_profile', user?.id],
  queryFn: async () => {
    const { data } = await supabase
      .from('partner_profiles')
      .select('*')
      .eq('user_id', user.id)
      .single();
    return data;
  },
});
```

---

### 4. Create Reusable Components

All components go in: `src/components/client/`

#### File: `src/components/client/CampaignCard.tsx`
**Campaign overview card with progress**

**Props:**
```typescript
interface CampaignCardProps {
  campaign: {
    id: string;
    name: string;
    status: string;
    tier_id: string;
    assigned_agent?: {
      first_name: string;
      last_name: string;
    };
    milestones: Array<{ status: string }>;
  };
}
```

**Display:**
- Campaign name (h3)
- Status badge (colored by status: active=green, paused=yellow, completed=gray, canceled=red)
- Progress bar (% of milestones completed)
- Assigned agent avatar + name
- "View Details" link to `/client/campaigns/:id`

---

#### File: `src/components/client/ActivityFeed.tsx`
**Timeline of campaign events**

**Props:**
```typescript
interface ActivityFeedProps {
  activities: Array<{
    id: string;
    activity_type: string;
    title: string;
    description?: string;
    created_at: string;
  }>;
}
```

**Display:**
- Vertical timeline with dots
- Each item: icon (based on type), title, description, relative time
- Use `date-fns` for "2 hours ago" formatting

---

#### File: `src/components/client/MilestoneList.tsx`
**List of deliverables with status**

**Props:**
```typescript
interface MilestoneListProps {
  milestones: Array<{
    id: string;
    title: string;
    description?: string;
    status: string;
    due_date?: string;
    completed_at?: string;
  }>;
}
```

**Display:**
- Group by status: Pending, In Progress, Completed
- Each item: checkbox icon (checked if completed), title, description, due date
- Status chip with color coding

---

### 5. Design System Guidelines

**Match existing portal style:**
- Use shadcn/ui components (Card, Badge, Button, Tabs, etc.)
- Color scheme: Neutral grays with accent colors from existing portal
- Typography: Same font stack as portal pages
- Spacing: Use Tailwind spacing scale (p-4, gap-6, etc.)
- Responsive: Mobile-first, stack on small screens

**Check these existing files for reference:**
- `src/pages/Portal.tsx` - Main portal page styling
- `src/pages/PortalProfile.tsx` - Card layout patterns
- `src/components/portal/` - Existing component styles

**Status badge colors:**
```typescript
const statusColors = {
  active: 'bg-green-100 text-green-800',
  pending: 'bg-yellow-100 text-yellow-800',
  in_progress: 'bg-blue-100 text-blue-800',
  completed: 'bg-gray-100 text-gray-800',
  canceled: 'bg-red-100 text-red-800',
  paused: 'bg-orange-100 text-orange-800',
};
```

---

### 6. States to Handle

**All pages need:**
- Loading skeletons (use shadcn Skeleton component)
- Empty states (friendly message + illustration or icon)
- Error states (error message + retry button)
- Responsive layout (mobile stacked, desktop grid)

**Example empty state:**
```tsx
{campaigns?.length === 0 && (
  <div className="text-center py-12">
    <Briefcase className="mx-auto h-12 w-12 text-gray-400" />
    <h3 className="mt-2 text-sm font-semibold text-gray-900">No campaigns yet</h3>
    <p className="mt-1 text-sm text-gray-500">
      Your campaigns will appear here once your subscription is active.
    </p>
  </div>
)}
```

---

### 7. Navigation

**Add client navigation (in ClientDashboard and all client pages):**
```tsx
<nav className="flex gap-4 border-b mb-6">
  <NavLink to="/client/dashboard">Dashboard</NavLink>
  <NavLink to="/client/billing">Billing</NavLink>
  <NavLink to="/client/ala-carte">Services</NavLink>
  <NavLink to="/client/settings">Settings</NavLink>
</nav>
```

---

## Testing Checklist

After building, verify:
- [ ] Partners see "invitation only" message, cannot signup
- [ ] Agents can signup/signin as before
- [ ] Login redirects: Partner → `/client/dashboard`, Agent → `/portal`
- [ ] Protected routes block wrong roles
- [ ] All client pages load without errors
- [ ] Campaign data displays correctly (after webhook creates test data)
- [ ] Billing page shows subscription info
- [ ] Ala carte purchase flow reaches checkout
- [ ] All components responsive on mobile
- [ ] Loading/empty/error states work

---

## Database Schema Reference

**Tables you'll query:**
- `campaigns` - Service projects for partners
- `campaign_milestones` - Deliverables/tasks
- `campaign_activity` - Event timeline
- `stripe_subscriptions` - Subscription status
- `stripe_payments` - Payment history
- `partner_profiles` - Partner account data
- `ala_carte_services` - Available one-time services
- `ala_carte_purchases` - Purchase orders
- `agent_profiles` - For assigned agent info

**Check:** `src/integrations/supabase/types.ts` for exact TypeScript types

---

## Priority Order

1. Auth system (dual-tabs, role detection, protected routes) ✅ basics done (partner tab = sign-in only)
2. ClientDashboard (main page with campaigns) 🚧 stubs + mock data present
3. CampaignDetail (single campaign view) 🚧 stub page present
4. Billing (subscription display) 🚧 stub page present
5. AlaCarte (service purchases) 🚧 stub page present
6. Settings (account info) 🚧 stub page present

---

## Questions?

If anything is unclear:
- Check existing portal pages for design patterns
- TypeScript types are in `src/integrations/supabase/types.ts`
- All tables have RLS policies configured
- Use `useAuth()` hook for user/role info
- Match shadcn/ui component usage from existing code

Good luck! 🚀
