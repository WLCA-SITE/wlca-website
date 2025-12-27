# Supabase Setup & Local Development Guide

## Overview
This guide covers setting up your local development environment for working with the Supabase backend, including RLS policies, migrations, and AI assistant integration.

## Quick Start

### Prerequisites
- Node.js 18+ installed
- Access to Supabase Dashboard: https://supabase.com/dashboard/project/ucvlyxuklujmpgfvqvag
- Git repository cloned locally

### Environment Setup

1. **Copy the environment template:**
   ```bash
   cp env.example .env
   ```

2. **Get your Supabase keys from the dashboard:**
   - Go to: **Settings** → **API**
   - Copy the following keys:
     - `anon` key (public, safe to commit in env.example)
     - `service_role` key (⚠️ NEVER commit this!)

3. **Update your `.env` file:**
   ```bash
   VITE_SUPABASE_URL=https://ucvlyxuklujmpgfvqvag.supabase.co
   VITE_SUPABASE_ANON_KEY=your-anon-key-here
   VITE_SUPABASE_SERVICE_ROLE_KEY=your-service-role-key-here  # Optional, for admin operations
   ```

4. **Verify `.gitignore` excludes sensitive files:**
   ```gitignore
   .env
   .env.*
   env_bu
   *.env.backup
   ```

## Database Migrations

### Applying Migrations

**Via Supabase Dashboard (Recommended for now):**

1. Go to: **SQL Editor** → **New Query**
2. Copy the contents of a migration file from `supabase/migrations/`
3. Paste and click **Run**
4. Verify success message

**Migration Order (if starting fresh):**
1. `20251226143933_*.sql` - Core tables and initial RLS
2. `20251226143959_*.sql` - Schema updates
3. `20251226150000_add_honorific.sql` - Honorific field
4. `20260209122000_phase1_additions.sql` - CMS, inquiries, portfolio
5. `20251227002400_add_is_admin_helper.sql` - Admin helper function
6. `20251227002500_fix_rls_performance.sql` - RLS optimization (baseline)
7. `20251227002600_fix_storage_rls.sql` - Storage policies
8. **`20251227003000_fix_duplicate_rls_policies.sql`** - ✨ **NEW: Duplicate policy fixes**

### Creating New Migrations

**Naming convention:**
```
YYYYMMDDHHmmss_descriptive_name.sql
```

**Example:**
```
20251227120000_add_user_preferences_table.sql
```

**Template:**
```sql
-- =====================================================
-- MIGRATION: Description Here
-- =====================================================
-- What this migration does and why
-- =====================================================

BEGIN;

-- Your DDL statements here
CREATE TABLE IF NOT EXISTS public.example (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at TIMESTAMPTZ DEFAULT now()
);

-- Add RLS policies
ALTER TABLE public.example ENABLE ROW LEVEL SECURITY;

CREATE POLICY "example_public_read"
  ON public.example FOR SELECT
  USING (true);

COMMIT;
```

## RLS Policy Best Practices

### Performance Optimization

1. **Avoid duplicate permissive policies**
   - ❌ Bad: Multiple UPDATE policies for same role
   - ✅ Good: One consolidated UPDATE policy

2. **Use targeted policies instead of FOR ALL**
   - ❌ Bad: `FOR ALL USING (is_admin())`
   - ✅ Good: Separate policies for SELECT, INSERT, UPDATE, DELETE

3. **Always wrap auth.uid() in SELECT**
   - ❌ Bad: `auth.uid() = user_id`
   - ✅ Good: `(select auth.uid()) = user_id`

4. **Create indexes for policy columns**
   - Always index: `user_id`, `agent_id`, `is_published`
   - Use partial indexes for boolean filters:
     ```sql
     CREATE INDEX idx_name ON table(column) WHERE column = true;
     ```

### Policy Naming Convention

Use descriptive snake_case names:
```sql
{table}_{operation}_{qualifier}

Examples:
- agent_profiles_published_view    (SELECT for public)
- agent_profiles_own_update         (UPDATE for owners)
- agent_profiles_admin_delete       (DELETE for admins)
```

## Working with AI Assistants (Claude Code, ChatGPT, etc.)

### Option 1: Manual Query Workflow (Recommended)

**How it works:**
1. AI creates SQL queries and migration files
2. You run them in Supabase Dashboard → SQL Editor
3. You share results with AI for analysis
4. Repeat as needed

**Pros:**
- ✅ No setup required
- ✅ Full control over what runs
- ✅ Easy to review before executing

**Cons:**
- ❌ Requires manual copy/paste

### Option 2: Supabase MCP Server (Advanced)

**For direct AI access:**

1. **Install the Supabase MCP server:**
   ```bash
   npm install -g @supabase/mcp-server
   ```

2. **Configure with your service role key:**
   ```bash
   supabase-mcp configure
   # Follow prompts, provide:
   # - Supabase URL: https://ucvlyxuklujmpgfvqvag.supabase.co
   # - Service role key: (from dashboard)
   ```

3. **Connect Claude Code or compatible AI:**
   - AI can now query database directly
   - Faster iteration
   - Still need approval for destructive operations

**Pros:**
- ✅ Fast iteration
- ✅ AI can explore schema automatically
- ✅ No copy/paste needed

**Cons:**
- ❌ Requires setup
- ❌ Service role key exposed to AI tool

## Security Checklist

### ✅ Before Committing

- [ ] `.env` file is in `.gitignore`
- [ ] No service role keys in committed files
- [ ] No API keys in code comments
- [ ] Migration files contain no sensitive data (emails, passwords, etc.)

### ✅ File Cleanup

**Remove these files from workspace:**
- `env_bu` - Contains exposed credentials
- `CHATGPT_SUPABASE_SETUP_PROMPT.md` - Temporary notes
- `"Supabase Performance Security Lints (*.csv)"` - One-time reports

**Keep in docs/ folder:**
- Migration instructions
- Setup guides (this file)
- Architecture documentation

### ✅ RLS Security

- [ ] All tables have RLS enabled: `ALTER TABLE x ENABLE ROW LEVEL SECURITY;`
- [ ] Public INSERT policies use `WITH CHECK (true)` only for forms/inquiries
- [ ] Admin policies check `is_admin()` function, not hardcoded emails
- [ ] Service role key only used for schema changes, not app logic

## Common Tasks

### Check Current RLS Policies

```sql
SELECT
  schemaname,
  tablename,
  policyname,
  cmd,
  qual,
  with_check
FROM pg_policies
WHERE schemaname = 'public'
ORDER BY tablename, cmd, policyname;
```

### Find Duplicate Policies

```sql
-- Tables with multiple permissive policies for same role+action
SELECT
  tablename,
  cmd,
  COUNT(*) as policy_count
FROM pg_policies
WHERE schemaname = 'public'
  AND permissive = 'PERMISSIVE'
GROUP BY tablename, cmd, roles
HAVING COUNT(*) > 1;
```

### List All Indexes

```sql
SELECT
  schemaname,
  tablename,
  indexname,
  indexdef
FROM pg_indexes
WHERE schemaname = 'public'
ORDER BY tablename, indexname;
```

### Check Missing Indexes on Foreign Keys

```sql
SELECT
  conrelid::regclass AS table_name,
  conname AS constraint_name,
  pg_get_constraintdef(oid) AS constraint_definition
FROM pg_constraint
WHERE contype = 'f'
  AND connamespace = 'public'::regnamespace
ORDER BY conrelid::regclass;
```

## Super Admin Setup

### Assigning Super Admin Role

1. **Sign up with your admin email** (brendenwing@gmail.com) via the app

2. **Find your user ID:**
   - Go to: **Authentication** → **Users** in Supabase Dashboard
   - Copy your UUID

3. **Assign super_admin role:**
   ```sql
   INSERT INTO public.user_roles (user_id, role)
   VALUES ('your-user-id-here', 'super_admin')
   ON CONFLICT (user_id, role) DO NOTHING;
   ```

4. **Verify admin access:**
   ```sql
   -- Should return true when signed in as admin
   SELECT public.is_admin();
   ```

### Checking Role Permissions

```sql
-- See all roles for a user
SELECT role
FROM public.user_roles
WHERE user_id = auth.uid();

-- Check specific role
SELECT public.has_role(auth.uid(), 'super_admin');
```

## Troubleshooting

### Migration Fails with "syntax error at or near"

**Cause:** PostgreSQL doesn't support `IF NOT EXISTS` for policies

**Fix:** Use DO blocks:
```sql
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies WHERE policyname = 'policy_name'
  ) THEN
    EXECUTE 'CREATE POLICY ...';
  END IF;
END $$;
```

### "permission denied for schema public"

**Cause:** RLS is blocking your query

**Fix:** Use service role key in Dashboard SQL Editor, not anon key

### Slow Query Performance

**Check:**
1. Missing indexes on policy columns
2. Duplicate permissive policies
3. Inefficient EXISTS subqueries

**Run:**
```sql
EXPLAIN ANALYZE SELECT * FROM your_table WHERE conditions;
```

## Resources

- [Supabase RLS Documentation](https://supabase.com/docs/guides/auth/row-level-security)
- [PostgreSQL Policy Documentation](https://www.postgresql.org/docs/current/sql-createpolicy.html)
- [Performance Best Practices](https://supabase.com/docs/guides/database/postgres/row-level-security#performance)

## Support

For questions or issues:
1. Check Supabase Dashboard → **Logs** → **Postgres Logs**
2. Review migration files in `supabase/migrations/`
3. Consult this documentation
4. Contact project maintainer: brendenwing@gmail.com
