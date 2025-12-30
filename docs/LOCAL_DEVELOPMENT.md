# Local Development Setup Guide

**Complete guide for setting up West Levy Creative platform locally**

Last Updated: December 29, 2025

---

## Table of Contents

1. [Prerequisites](#prerequisites)
2. [Quick Start](#quick-start)
3. [Detailed Setup](#detailed-setup)
4. [Development Workflow](#development-workflow)
5. [Troubleshooting](#troubleshooting)
6. [Common Tasks](#common-tasks)

---

## Prerequisites

### Required Software

- **Node.js** 18+ and npm
  - Check: `node --version` and `npm --version`
  - Install from: https://nodejs.org/

- **Docker Desktop**
  - Download from: https://www.docker.com/products/docker-desktop/
  - **Important**: Use Docker Desktop, NOT Colima (compatibility issues)
  - Verify: `docker ps` should work

- **Supabase CLI**
  - Install: `brew install supabase/tap/supabase`
  - Verify: `supabase --version`

### Recommended (Optional)

- **Git** for version control
- **VS Code** with extensions:
  - ES Lint
  - Prettier
  - Tailwind CSS IntelliSense

---

## Quick Start

**Get running in 5 minutes:**

```bash
# 1. Clone and install
cd /Volumes/NHB_Workspace/westlevy-website
npm install

# 2. Start Supabase (first time takes ~1 minute)
supabase start

# 3. Start dev server
npm run dev
```

**You're ready!**
- App: http://localhost:8080/
- Studio: http://127.0.0.1:54323
- API: http://127.0.0.1:54321

---

## Detailed Setup

### Step 1: Environment Configuration

Your `.env` file should already be configured for local development:

```bash
# Check your .env file
cat .env
```

**Should contain:**
```bash
VITE_SUPABASE_URL=http://127.0.0.1:54321
VITE_SUPABASE_ANON_KEY=sb_publishable_ACJWlzQHlZjBrEguHvfOxg_3BJgxAaH
```

**If not**, copy from template:
```bash
cp .env.local .env
```

### Step 2: Install Dependencies

```bash
npm install
```

**What this installs:**
- React 18 + TypeScript
- Vite (build tool)
- Tailwind CSS + shadcn/ui components
- Supabase client
- TanStack Query
- React Router
- And more... (see package.json)

### Step 3: Start Supabase

```bash
supabase start
```

**What happens:**
1. Downloads Docker images (first time only, ~2GB)
2. Starts PostgreSQL database
3. Applies all 8 migrations
4. Loads seed data (2 content pages, 4 inquiries)
5. Starts auth, storage, and API services

**Output:**
```
Started supabase local development setup.

╭──────────────────────────────────────╮
│ Studio  │ http://127.0.0.1:54323     │
│ API     │ http://127.0.0.1:54321     │
│ DB      │ postgresql://postgres...   │
╰─────────┴────────────────────────────╯
```

### Step 4: Verify Setup

```bash
# Check all services are running
supabase status

# Lint database for errors
supabase db lint
# Should output: "No schema errors found"
```

### Step 5: Start React App

```bash
npm run dev
```

**Output:**
```
VITE v6.4.1  ready in 150 ms
➜  Local:   http://localhost:8080/
```

Open http://localhost:8080/ in your browser. You should see the West Levy Creative homepage.

---

## Development Workflow

### Daily Workflow

```bash
# Morning routine
cd /Volumes/NHB_Workspace/westlevy-website
git pull                # Get latest changes
supabase start          # Start database
npm run dev             # Start app

# Work on features...

# End of day
supabase stop           # Stop database (optional - keeps data)
```

### Creating Test Users

Since auth users can't be created via SQL, use Supabase Studio:

1. **Open Studio**: http://127.0.0.1:54323

2. **Navigate**: Authentication → Users → Add User

3. **Create test users**:
   - Email: `agent@westlevy.com`
   - Password: `TestPassword123!`
   - Auto-confirm user: ✅ YES

   - Email: `admin@westlevy.com`
   - Password: `AdminPassword123!`
   - Auto-confirm user: ✅ YES

4. **Link to profiles** (run in Studio SQL Editor):

```sql
-- Get the user UUIDs first
SELECT id, email FROM auth.users;

-- Then insert user roles (replace UUIDs)
INSERT INTO public.user_roles (user_id, role) VALUES
  ('PASTE_AGENT_UUID', 'agent'),
  ('PASTE_ADMIN_UUID', 'admin');

-- Create agent profiles (see supabase/seed.sql for full template)
INSERT INTO public.agent_profiles (
  user_id, slug, first_name, last_name, role_title, short_bio,
  is_published, profile_completeness
) VALUES (
  'PASTE_AGENT_UUID',
  'test-agent',
  'Test',
  'Agent',
  'PR Strategist',
  'A test agent for development',
  true,
  100
);
```

### Testing Features

**Portal Onboarding**:
1. Sign up with new email
2. Go to http://localhost:8080/portal/onboarding
3. Fill out profile
4. Upload image (stored in local Supabase storage)
5. Publish

**Contact Form**:
1. Go to Contact page
2. Submit inquiry
3. Check inquiries in Studio: `SELECT * FROM public.inquiries;`

**Image Upload**:
1. Login to portal
2. Go to Profile
3. Upload images
4. Check storage in Studio → Storage → agent-images bucket

---

## Project Structure

```
westlevy-website/
├── src/
│   ├── components/          # React components
│   │   ├── portal/         # Portal-specific components
│   │   ├── ui/             # shadcn/ui components
│   │   └── ...
│   ├── pages/              # Page components
│   │   ├── public/         # Public pages (Home, About, etc.)
│   │   └── portal/         # Portal pages (requires auth)
│   ├── hooks/              # Custom React hooks
│   │   ├── useAuth.ts     # Authentication
│   │   └── ...
│   ├── integrations/
│   │   └── supabase/      # Supabase client & types
│   ├── lib/               # Utilities
│   └── App.tsx            # Main app + routing
├── supabase/
│   ├── config.toml        # Supabase config
│   ├── migrations/        # 8 database migrations
│   └── seed.sql           # Test data
├── public/                # Static assets
├── docs/                  # Documentation (you are here!)
├── .env                   # Environment (local development)
├── .env.example           # Template
└── package.json           # Dependencies
```

---

## Database Schema

### Tables

All tables have Row Level Security (RLS) enabled:

1. **user_roles** - Maps auth.users to app roles
   - Roles: user, agent, admin, super_admin

2. **agent_profiles** - Team member profiles
   - Fields: name, bio, contact, specialties, etc.
   - RLS: Users can only edit their own profile

3. **agent_media** - Images/videos for agents
   - Primary image flag
   - Sort order

4. **agent_sections** - Custom content blocks
   - Title, subtitle, content
   - Sort order

5. **agent_socials** - Social media links
   - Platform, handle, URL

6. **inquiries** - Contact form submissions
   - Rate limited: max 10/hour per email
   - Can be assigned to specific agents

7. **content_pages** - CMS content
   - Stored as JSONB
   - Published flag

8. **profiles** - General user profiles
   - Basic user info

### Functions

- `get_agent_profile_id(user_id)` - Get agent profile for user
- `has_role(user_id, role)` - Check if user has role
- `set_updated_at()` - Trigger for timestamps
- `enforce_inquiry_rate_limit()` - Rate limiting

### Storage

- **agent-images** bucket
  - Max file size: 5MB
  - Allowed types: JPEG, PNG, WebP, GIF
  - Public read, authenticated write
  - User-scoped paths: `{user_id}/filename.jpg`

---

## Common Tasks

### Reset Database

**Rerun all migrations and seed data:**

```bash
supabase db reset
```

This will:
- Drop all tables
- Reapply all 8 migrations
- Load seed data
- **Warning**: Deletes all local data!

### Generate TypeScript Types

After schema changes:

```bash
supabase gen types typescript --local > src/integrations/supabase/types.ts
```

This auto-generates TypeScript types from your database schema.

### View Logs

```bash
# Database logs
supabase db logs

# All services
docker logs supabase_db_westlevy-website
docker logs supabase_auth_westlevy-website
```

### Access Database CLI

```bash
supabase db connect
```

Then run SQL:
```sql
\dt public.*              -- List tables
SELECT * FROM inquiries;  -- Query data
\q                        -- Exit
```

### Stop Supabase

```bash
supabase stop
```

**Keeps data**: You can restart with `supabase start` and data persists.

**Full reset**:
```bash
supabase stop --no-backup
```

### Run Tests

```bash
npm run lint              # ESLint
npm run build             # Production build test
```

---

## Troubleshooting

### Issue: Supabase won't start

**Error**: `Cannot connect to Docker daemon`

**Solution**: Make sure Docker Desktop is running
```bash
docker ps  # Should show running containers
```

---

### Issue: Port already in use

**Error**: `Port 54321 is already allocated`

**Solution**: Another Supabase instance is running
```bash
supabase stop
supabase start
```

Or kill the process using the port:
```bash
lsof -i :54321
kill -9 <PID>
```

---

### Issue: Migrations fail

**Error**: SQL syntax error in migration

**Solution**: Check migration files in `supabase/migrations/`
```bash
supabase db reset  # Rerun all migrations
supabase db lint   # Check for errors
```

---

### Issue: React app can't connect to Supabase

**Symptoms**: Network errors, authentication fails

**Check**:
1. Verify Supabase is running: `supabase status`
2. Check `.env` file has local URLs:
   ```bash
   cat .env | grep VITE_SUPABASE_URL
   # Should output: http://127.0.0.1:54321
   ```
3. Restart dev server: `npm run dev`

---

### Issue: Images won't upload

**Error**: Storage bucket not found

**Solution**: Check bucket exists in Studio
1. Open http://127.0.0.1:54323
2. Go to Storage
3. Verify `agent-images` bucket exists
4. If not, run migration 0007 again: `supabase db reset`

---

### Issue: Authentication fails

**Check**:
1. User exists in Studio → Authentication → Users
2. User has correct role in `user_roles` table
3. Email is confirmed (Auto-confirm during creation)

---

## Environment Variables

### Local Development (.env)

```bash
VITE_SUPABASE_URL=http://127.0.0.1:54321
VITE_SUPABASE_ANON_KEY=sb_publishable_ACJWlzQHlZjBrEguHvfOxg_3BJgxAaH
```

### Production (.env - commented out while local)

```bash
# VITE_SUPABASE_URL=https://xtctpbrrmfdpcaoiasdi.supabase.co
# VITE_SUPABASE_ANON_KEY=<production-key>
```

### Switching Environments

**To Production:**
```bash
# Edit .env - uncomment production URLs, comment local URLs
npm run dev
```

**To Local:**
```bash
# Edit .env - uncomment local URLs, comment production URLs
supabase start
npm run dev
```

---

## Useful Commands Reference

```bash
# Supabase
supabase start                # Start local dev
supabase stop                 # Stop (keeps data)
supabase status               # Show service URLs
supabase db reset             # Reset database
supabase db lint              # Check for errors
supabase db connect           # Open psql CLI

# Development
npm install                   # Install dependencies
npm run dev                   # Start dev server
npm run build                 # Production build
npm run lint                  # Run ESLint
npm run preview               # Preview production build

# Docker
docker ps                     # List running containers
docker logs <container>       # View logs
docker system prune           # Clean up (when needed)

# Generate Types
supabase gen types typescript --local > src/integrations/supabase/types.ts
```

---

## Dual-Portal System

The West Levy platform supports **two separate portals** for different user types:

### Portal Types

**1. Agent Portal** (`/portal/*`)
- For West Levy team members
- Manage profiles, inquiries, bookings
- Open signup (agents can self-register)
- Routes:
  - `/portal` - Dashboard
  - `/portal/onboarding` - Profile setup
  - `/portal/profile` - Edit profile
  - `/portal/settings` - Calendly & preferences
  - `/portal/inquiries` - View contact submissions
  - `/portal/calendar` - Booking analytics

**2. Client Portal** (`/client/*`)
- For paying Partners (customers)
- View campaigns, billing, purchase services
- Invitation-only (no self-signup)
- Routes:
  - `/client/dashboard` - Campaign overview
  - `/client/campaigns/:id` - Campaign details
  - `/client/billing` - Subscription & payments
  - `/client/ala-carte` - Purchase one-time services
  - `/client/settings` - Account preferences

### Authentication Flow

**Login Page** (`/auth`):
- Two tabs: "Partners" and "Agents"
- Partners: Sign in only (signup blocked with invitation message)
- Agents: Sign in + Sign up (open registration)

**Role-Based Routing**:
- After login, users redirect based on role:
  - Partner role → `/client/dashboard`
  - Agent/Admin role → `/portal`

### Testing the Dual-Portal

#### 1. Test Agent Flow (Works Today)
```bash
# 1. Go to http://localhost:8080/auth
# 2. Click "Agents" tab
# 3. Sign up with: agent@test.com / password123
# 4. Should redirect to /portal
```

#### 2. Test Partner Flow (New)
First, create test data:
```bash
# 1. Create a test partner user at /auth
#    Use email: testpartner@westlevy.com
# 2. Load test data (creates campaign, billing, etc.)
psql postgresql://postgres:postgres@127.0.0.1:54322/postgres -f supabase/test-data.sql
```

Then test:
```bash
# 1. Go to http://localhost:8080/auth
# 2. Click "Partners" tab
# 3. Notice signup is disabled (invitation message shows)
# 4. Sign in with testpartner@westlevy.com
# 5. Should redirect to /client/dashboard
# 6. You'll see campaign cards, billing info, activity feed
```

### Stripe Integration (The Bridge)

The dual-portal system includes Stripe integration that syncs payment data:

**How it works:**
```
Stripe Checkout → Webhook → Database → Client Dashboard
```

**What gets synced:**
- Customer records (`stripe_customers`)
- Subscriptions (`stripe_subscriptions`)
- Payments (`stripe_payments`)
- Partner profiles (`partner_profiles`)
- Campaigns (`campaigns`)
- Activity feed (`campaign_activity`)

**Testing Webhooks Locally:**

See [WEBHOOK_SETUP.md](WEBHOOK_SETUP.md) for full guide. Quick test:

```bash
# Terminal 1: Serve webhook function
supabase functions serve stripe-webhook --env-file .env.local

# Terminal 2: Forward Stripe events (requires Stripe CLI)
stripe listen --forward-to http://127.0.0.1:54321/functions/v1/stripe-webhook

# Terminal 3: Trigger test event
stripe trigger checkout.session.completed
```

**Verify data created:**
```bash
# Open Studio
open http://127.0.0.1:54323

# Check tables:
# - stripe_customers
# - stripe_subscriptions
# - partner_profiles
# - campaigns
```

### Database Schema

New tables for dual-portal:

**Partner System:**
- `partner_profiles` - Partner account data
- `user_roles` - Role assignments (added 'partner' role)

**Stripe Tracking:**
- `stripe_customers` - Stripe customer mapping
- `stripe_subscriptions` - Subscription lifecycle
- `stripe_payments` - Payment history

**Campaign Management:**
- `campaigns` - Service delivery projects
- `campaign_milestones` - Deliverables/tasks
- `campaign_activity` - Event timeline

**Ala Carte:**
- `ala_carte_services` - Service catalog
- `ala_carte_purchases` - One-time purchases

All schemas have RLS policies:
- Partners: Read/write own data only
- Agents: Read assigned campaigns
- Admins: Full access

---

## Next Steps

Once you have local development working:

1. **Test all features**
   - Portal onboarding
   - Image uploads
   - Contact form
   - Authentication

2. **Explore the code**
   - Read [src/App.tsx](../src/App.tsx) - Routing
   - Read [src/integrations/supabase/client.ts](../src/integrations/supabase/client.ts) - API client
   - Read [src/pages/PortalOnboarding.tsx](../src/pages/PortalOnboarding.tsx) - Onboarding flow

3. **Make your first change**
   - Update a component
   - Add a new field
   - Modify styling

4. **Learn the workflow**
   - Read [SUPABASE_WORKFLOW.md](SUPABASE_WORKFLOW.md)
   - Understand migrations
   - Practice schema changes

---

## Getting Help

**Documentation**:
- [START_HERE.md](../START_HERE.md) - Project overview
- [SUPABASE_WORKFLOW.md](SUPABASE_WORKFLOW.md) - Migration workflow
- [STATUS.md](../STATUS.md) - Current project status

**External Resources**:
- [Supabase Docs](https://supabase.com/docs)
- [React Router](https://reactrouter.com/)
- [Tailwind CSS](https://tailwindcss.com/)
- [shadcn/ui](https://ui.shadcn.com/)

**Stuck?**
- Check [Troubleshooting](#troubleshooting) section above
- Review error messages carefully
- Check Supabase Studio for data issues
- Try `supabase db reset` for database problems

---

**You're all set! Happy coding! 🚀**
