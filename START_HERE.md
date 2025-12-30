# West Levy Creative - Start Here

**Last Updated**: December 29, 2025, 19:30 CET
**Project Location**: `/Volumes/NHB_Workspace/westlevy-website`
**Current Phase**: Local Supabase Development Setup

---

## What This Project Is

West Levy Creative is a **next-generation PR and creative communications agency platform**. This repository powers:

1. **Public Website** - Editorial-first digital presence for the agency
2. **Agent Portal** - Internal tool for team members to manage profiles, inquiries, and content
3. **Inquiry System** - Lead capture and routing system
4. **Future Features** - Stripe integration, booking system, content management

This is a **bespoke, editorial-grade system** designed for clarity, control, and longevity.

---

## Tech Stack

**Frontend**:
- React 18 + TypeScript
- Vite (build tool)
- Tailwind CSS + shadcn/ui
- TanStack Query (data fetching)
- React Router (routing)

**Backend**:
- Supabase (PostgreSQL + Auth + Storage)
- Row Level Security (RLS) enforced
- 8 database migrations (schema, security, performance)

**Development Environment**:
- Docker via Colima (macOS)
- Supabase CLI for local development
- Node.js 18+

---

## Current Status

### ✅ Completed

1. **Environment Setup**
   - `.env.local` created with local Supabase URLs
   - `.env.example` updated with setup instructions
   - `.gitignore` updated to protect environment files

2. **Database Migrations** (8 total)
   - 0001: Core schema (tables, RLS, storage)
   - 0002: Security fixes (search_path, RLS hardening)
   - 0003: Complete schema consolidation
   - 0004: Function security warnings fix
   - 0005: Performance optimizations (indexes, policy improvements)
   - 0006: Content pages policy refinement
   - 0007: Storage bucket configuration
   - 0008: Utility functions (`get_agent_profile_id`, `has_role`) ✨ **NEW**

3. **Seed Data**
   - `supabase/seed.sql` created with content pages and inquiries
   - Simplified to exclude user-dependent data (added as comments for manual setup)

4. **Database Schema**
   - Tables: user_roles, agent_profiles, agent_media, agent_sections, agent_socials, inquiries, content_pages, profiles
   - Functions: get_agent_profile_id(), has_role(), set_updated_at(), enforce_inquiry_rate_limit()
   - Storage: agent-images bucket with RLS policies
   - All tables have RLS enabled

### 🚧 In Progress

**Local Supabase Startup** - BLOCKER
- Issue: Docker socket error with Colima
- Error: `Error while creating mount source path '/Users/cognivicer/.colima/default/docker.sock'`
- Status: Known compatibility issue between Supabase CLI and Colima on macOS
- Workaround needed: See "Current Blockers" section below

### ❌ Not Started

1. **Documentation**
   - LOCAL_DEVELOPMENT.md (setup guide)
   - SUPABASE_WORKFLOW.md (workflow best practices)

2. **Stripe Integration** (future)
   - Payment processing
   - Subscription management
   - Checkout flow

3. **Advanced Features** (future)
   - Calendly integration
   - Advanced inquiry routing
   - Analytics dashboard

---

## Current Blockers

### 🔴 Critical: Supabase Won't Start on Colima

**Problem**: Supabase CLI fails to start with Colima Docker runtime

**Error**:
```
failed to start docker container: Error response from daemon:
error while creating mount source path '/Users/cognivicer/.colima/default/docker.sock':
mkdir /Users/cognivicer/.colima/default/docker.sock: operation not supported
```

**What We've Tried**:
1. ✅ Fixed migration 0002 to handle missing auth_email_outbox table
2. ✅ Simplified seed.sql to exclude user-dependent data
3. ✅ Restarted Colima
4. ❌ Supabase still fails to start

**Possible Solutions**:
1. **Switch to Docker Desktop** (recommended)
   - Stop Colima: `colima stop`
   - Install Docker Desktop from https://www.docker.com/products/docker-desktop/
   - Switch Docker context: `docker context use default`
   - Try `supabase start` again

2. **Use Remote Supabase** (temporary workaround)
   - Connect to production Supabase instance
   - Apply migrations: `supabase db push --linked`
   - Use remote for development (not ideal)

3. **Debug Colima Issue**
   - Check Colima version: `colima version`
   - Try Colima with different settings
   - Check Supabase CLI compatibility: `supabase --version`

**Next Action**: Try Solution #1 (Docker Desktop) for fastest resolution

---

## Project Structure

```
westlevy-website/
├── src/
│   ├── components/         # Reusable UI components
│   │   ├── portal/        # Portal-specific components
│   │   ├── ui/            # shadcn/ui components
│   │   └── ...
│   ├── pages/             # Page components
│   │   ├── public/        # Public website pages
│   │   └── portal/        # Portal pages (auth required)
│   ├── hooks/             # Custom React hooks
│   │   ├── useAuth.ts     # Authentication hook
│   │   └── ...
│   ├── integrations/
│   │   └── supabase/      # Supabase client & types
│   ├── lib/               # Utilities
│   └── App.tsx            # Main app with routing
├── supabase/
│   ├── config.toml        # Supabase configuration
│   ├── migrations/        # 8 database migrations
│   └── seed.sql           # Test data (content + inquiries)
├── public/                # Static assets
├── docs/                  # Documentation
│   ├── TODO.md           # Deployment todos
│   ├── context-notes.md  # Working context
│   └── supabase-apply.md # Migration guide
├── .env                   # Environment (gitignored)
├── .env.local             # Local dev environment
├── .env.example           # Environment template
└── package.json           # Dependencies & scripts
```

---

## Database Schema

### Tables

1. **user_roles** - Maps auth.users to app roles (user, agent, admin, super_admin)
2. **agent_profiles** - Team member profiles with bio, contact, specialties
3. **agent_media** - Images/videos for agent pages
4. **agent_sections** - Custom content sections for agents
5. **agent_socials** - Social media links
6. **inquiries** - Contact form submissions with rate limiting
7. **content_pages** - CMS content (stored as JSONB)
8. **profiles** - General user profiles

### Functions

- `get_agent_profile_id(user_id)` - Returns agent profile ID for a user
- `has_role(user_id, role)` - Checks if user has specific role
- `set_updated_at()` - Trigger function for auto-updating timestamps
- `enforce_inquiry_rate_limit()` - Prevents spam (max 10/hour/email)

### Storage

- **agent-images** bucket: Public read, authenticated write with user-scoped paths

---

## How to Get Started

### Prerequisites

- Node.js 18+
- Docker Desktop OR Colima
- Supabase CLI: `brew install supabase/tap/supabase`

### Quick Start (Once Supabase Works)

```bash
# 1. Install dependencies
npm install

# 2. Start local Supabase
supabase start

# 3. Start dev server
npm run dev

# 4. Open Studio
open http://127.0.0.1:54323
```

### Create Test Users

1. Open Supabase Studio: http://127.0.0.1:54323
2. Go to Authentication → Users → Add User
3. Create:
   - `agent@westlevy.com` (password: TestPassword123!)
   - `admin@westlevy.com` (password: AdminPassword123!)
4. Run the setup queries in `supabase/seed.sql` (bottom of file)

---

## Environment Variables

**Local Development** (`.env.local`):
```bash
VITE_SUPABASE_URL=http://127.0.0.1:54321
VITE_SUPABASE_ANON_KEY=eyJhbGci... (demo key)
```

**Production** (`.env`):
```bash
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key
```

**Security**: Never commit `.env`. Only `.env.example` should be in git.

---

## Common Commands

```bash
# Development
npm run dev                    # Start dev server
npm run build                  # Production build
npm run lint                   # Run linter

# Supabase
supabase start                 # Start local Supabase
supabase stop                  # Stop local Supabase
supabase status                # Check status
supabase db reset              # Reset DB (rerun migrations + seed)
supabase db push               # Push migrations to remote

# Generate TypeScript types from schema
supabase gen types typescript --local > src/integrations/supabase/types.ts
```

---

## What's Next

### Immediate Priority

1. **Resolve Supabase Startup Issue**
   - Try Docker Desktop instead of Colima
   - OR connect to remote Supabase temporarily

2. **Complete Documentation**
   - Create LOCAL_DEVELOPMENT.md
   - Create SUPABASE_WORKFLOW.md

3. **Verify Setup Works**
   - Test migrations apply correctly
   - Test seed data loads
   - Test authentication flow
   - Test portal onboarding

### Future Features

1. **Stripe Integration**
   - Payment processing
   - Subscription plans
   - Checkout flow
   - Webhook handling

2. **Booking System**
   - Calendly integration
   - Appointment scheduling
   - Email notifications

3. **Analytics**
   - Inquiry tracking
   - Conversion metrics
   - Agent performance

---

## Important Files to Know

- **[src/integrations/supabase/client.ts](src/integrations/supabase/client.ts)** - Supabase client initialization
- **[src/integrations/supabase/types.ts](src/integrations/supabase/types.ts)** - Auto-generated TypeScript types
- **[src/hooks/useAuth.ts](src/hooks/useAuth.ts)** - Authentication hook
- **[src/pages/PortalOnboarding.tsx](src/pages/PortalOnboarding.tsx)** - Agent onboarding flow
- **[supabase/migrations/](supabase/migrations/)** - All database schema changes
- **[supabase/seed.sql](supabase/seed.sql)** - Test data + setup queries

---

## Key Decisions & Context

1. **Why Supabase?**
   - PostgreSQL with built-in auth
   - Row Level Security for multi-tenant data
   - Storage for media files
   - Auto-generated REST API

2. **Why Local Development?**
   - Fast iteration without affecting production
   - Test migrations before deploying
   - Realistic test data
   - Free (no Supabase costs)

3. **Why Simplified Seed Data?**
   - Can't create auth.users via SQL (managed by GoTrue)
   - Seed file must work on fresh `supabase start`
   - User-dependent data added manually after user creation

4. **Security Approach**
   - All tables have RLS enabled
   - Public can read published agent profiles
   - Users can only modify their own data
   - Service role key never exposed to frontend

---

## Getting Help

**Documentation**:
- [Supabase Docs](https://supabase.com/docs)
- [React Router](https://reactrouter.com/)
- [Tailwind CSS](https://tailwindcss.com/)
- [shadcn/ui](https://ui.shadcn.com/)

**Project Docs**:
- [README.md](README.md) - Project overview
- [docs/TODO.md](docs/TODO.md) - Deployment checklist
- [docs/context-notes.md](docs/context-notes.md) - Working context
- [STATUS.md](STATUS.md) - Current status (updated)

---

## Questions to Ask

When you return to this project, consider:

1. Did the Supabase startup issue get resolved? How?
2. Are there test users created in Studio?
3. Has the documentation been completed?
4. Is the React app connecting to Supabase successfully?
5. What's the next feature to build (Stripe? Calendly? Analytics)?
