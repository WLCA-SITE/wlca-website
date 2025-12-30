# Supabase Development Workflow

**Best practices for database migrations, testing, and deployment**

Last Updated: December 29, 2025

---

## Table of Contents

1. [The Golden Rule](#the-golden-rule)
2. [Daily Development Workflow](#daily-development-workflow)
3. [Migration Best Practices](#migration-best-practices)
4. [Common Scenarios](#common-scenarios)
5. [Deploying to Production](#deploying-to-production)
6. [Troubleshooting](#troubleshooting)

---

## The Golden Rule

**Always develop locally first, then deploy to production.**

Never make manual changes to production database. Everything must go through migrations.

---

## Daily Development Workflow

### 1. Start Your Day

```bash
# Pull latest code
git pull origin main

# Start local Supabase
supabase start

# Start dev server
npm run dev
```

### 2. Make Schema Changes

When you need to modify the database:

**Step 1: Create Migration**
```bash
supabase migration new add_feature_name
```

This creates: `supabase/migrations/YYYYMMDDHHMMSS_add_feature_name.sql`

**Step 2: Write Migration**

Edit the new file:

```sql
-- Migration: Add feature name
-- Created: 2025-12-29
-- WHY: Explain business reason
-- WHAT: Describe the change

-- Add new column
ALTER TABLE public.agent_profiles
ADD COLUMN linkedin_url text;

-- Update RLS policy if needed
CREATE POLICY "agents_can_update_linkedin"
  ON public.agent_profiles
  FOR UPDATE
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);
```

**Step 3: Apply Locally**

```bash
supabase db reset
```

**Step 4: Test**
- Verify schema changes in Studio
- Test in React app
- Ensure RLS policies work

**Step 5: Generate Types**

```bash
supabase gen types typescript --local > src/integrations/supabase/types.ts
```

**Step 6: Commit**

```bash
git add supabase/migrations/
git add src/integrations/supabase/types.ts
git commit -m "Add LinkedIn URL to agent profiles"
```

---

## Migration Best Practices

### DO ✅

1. **Use Idempotent SQL**
   ```sql
   -- Good
   CREATE TABLE IF NOT EXISTS my_table (...);
   ALTER TABLE my_table ADD COLUMN IF NOT EXISTS my_column text;
   DROP TABLE IF EXISTS old_table;

   -- Bad (fails if run twice)
   CREATE TABLE my_table (...);
   ALTER TABLE my_table ADD COLUMN my_column text;
   ```

2. **Include Rollback Instructions**
   ```sql
   -- Migration: Add user preferences
   -- ROLLBACK PLAN:
   -- DROP TABLE IF EXISTS public.user_preferences CASCADE;

   CREATE TABLE public.user_preferences (
     id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
     user_id uuid REFERENCES auth.users(id),
     theme text DEFAULT 'light'
   );
   ```

3. **Document WHY, not just WHAT**
   ```sql
   -- Good
   -- WHY: Users requested dark mode support
   -- WHAT: Add theme preference to user_preferences table

   -- Bad
   -- Add theme column
   ```

4. **Set search_path on Functions**
   ```sql
   CREATE OR REPLACE FUNCTION my_function()
   RETURNS void AS $$
     -- function body
   $$ LANGUAGE sql
   STABLE
   SECURITY DEFINER
   SET search_path = public, pg_temp;  -- ✅ Important for security
   ```

5. **Enable RLS by Default**
   ```sql
   CREATE TABLE public.my_table (...);
   ALTER TABLE public.my_table ENABLE ROW LEVEL SECURITY;

   -- Then add policies
   ```

6. **Use Semantic Names**
   ```bash
   # Good
   supabase migration new add_linkedin_to_profiles
   supabase migration new fix_inquiry_rate_limit

   # Bad
   supabase migration new migration_1
   supabase migration new update
   ```

### DON'T ❌

1. **Modify Existing Migrations**
   - ❌ Never edit migrations after they're deployed
   - ✅ Create new migration to fix issues

2. **Deploy Untested Migrations**
   - ❌ Don't push without testing locally
   - ✅ Always test with `supabase db reset`

3. **Hardcode Secrets**
   - ❌ Don't put API keys, passwords in migrations
   - ✅ Use environment variables

4. **Use CASCADE Blindly**
   - ❌ `DROP TABLE my_table CASCADE;` (deletes dependent objects)
   - ✅ Understand what will be deleted first

5. **Skip Migration Numbering**
   - ❌ Don't create migrations manually
   - ✅ Always use `supabase migration new`

---

## Common Scenarios

### Scenario 1: Add New Column

```bash
# 1. Create migration
supabase migration new add_phone_to_profiles

# 2. Edit migration
echo "ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS phone text;" > supabase/migrations/$(ls -t supabase/migrations/ | head -1)

# 3. Test locally
supabase db reset

# 4. Verify in Studio
open http://127.0.0.1:54323

# 5. Generate types
supabase gen types typescript --local > src/integrations/supabase/types.ts

# 6. Commit
git add supabase/migrations/ src/integrations/supabase/types.ts
git commit -m "Add phone number to profiles"
```

---

### Scenario 2: Add RLS Policy

```bash
# 1. Create migration
supabase migration new update_content_pages_policy

# 2. Write migration
```

```sql
-- Drop old policy
DROP POLICY IF EXISTS "content_pages_public_read" ON public.content_pages;

-- Create new policy (more specific)
CREATE POLICY "content_pages_published_read"
  ON public.content_pages
  FOR SELECT
  USING (published = true);
```

```bash
# 3. Test
supabase db reset

# In Studio SQL Editor, verify:
# SELECT * FROM content_pages; -- should only show published

# 4. Commit
git add supabase/migrations/
git commit -m "Update content pages RLS to only show published"
```

---

### Scenario 3: Add New Table

```bash
# 1. Create migration
supabase migration new create_blog_posts_table

# 2. Write complete migration
```

```sql
-- Migration: Create blog posts table
-- WHY: Support blog feature for content marketing
-- WHAT: New table with RLS policies

CREATE TABLE IF NOT EXISTS public.blog_posts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  author_id uuid REFERENCES auth.users(id) ON DELETE CASCADE,
  title text NOT NULL,
  slug text UNIQUE NOT NULL,
  content jsonb NOT NULL,
  published boolean DEFAULT false,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.blog_posts ENABLE ROW LEVEL SECURITY;

-- Public read (published only)
CREATE POLICY "blog_posts_public_read"
  ON public.blog_posts
  FOR SELECT
  USING (published = true);

-- Authors can manage their own posts
CREATE POLICY "blog_posts_author_all"
  ON public.blog_posts
  FOR ALL
  USING (auth.uid() = author_id)
  WITH CHECK (auth.uid() = author_id);

-- Add index for slug lookups
CREATE INDEX IF NOT EXISTS idx_blog_posts_slug
  ON public.blog_posts(slug);

-- Add updated_at trigger
CREATE TRIGGER set_timestamp_blog_posts
  BEFORE UPDATE ON public.blog_posts
  FOR EACH ROW
  EXECUTE FUNCTION public.set_updated_at();

-- Add comment
COMMENT ON TABLE public.blog_posts IS
  'Blog posts for content marketing. Published posts are publicly readable.';
```

```bash
# 3. Test thoroughly
supabase db reset

# 4. Generate types
supabase gen types typescript --local > src/integrations/supabase/types.ts

# 5. Commit
git add supabase/migrations/ src/integrations/supabase/types.ts
git commit -m "Add blog posts table with RLS"
```

---

### Scenario 4: Add Database Function

```bash
# 1. Create migration
supabase migration new add_get_published_posts_function

# 2. Write function
```

```sql
-- Function to get published blog posts with author info
CREATE OR REPLACE FUNCTION public.get_published_posts(
  limit_count integer DEFAULT 10,
  offset_count integer DEFAULT 0
)
RETURNS TABLE (
  id uuid,
  title text,
  slug text,
  author_name text,
  created_at timestamptz
) AS $$
  SELECT
    bp.id,
    bp.title,
    bp.slug,
    ap.first_name || ' ' || ap.last_name as author_name,
    bp.created_at
  FROM public.blog_posts bp
  JOIN public.agent_profiles ap ON bp.author_id = ap.user_id
  WHERE bp.published = true
  ORDER BY bp.created_at DESC
  LIMIT limit_count
  OFFSET offset_count;
$$ LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public, pg_temp;

-- Grant access
GRANT EXECUTE ON FUNCTION public.get_published_posts(integer, integer)
  TO anon, authenticated;

-- Add documentation
COMMENT ON FUNCTION public.get_published_posts(integer, integer) IS
  'Returns published blog posts with author names. Paginated.';
```

```bash
# 3. Test in Studio SQL Editor
SELECT * FROM public.get_published_posts(10, 0);

# 4. Generate types
supabase gen types typescript --local > src/integrations/supabase/types.ts

# 5. Commit
git add supabase/migrations/ src/integrations/supabase/types.ts
git commit -m "Add get_published_posts() function"
```

---

### Scenario 5: Update Seed Data

```bash
# 1. Edit supabase/seed.sql
vim supabase/seed.sql

# 2. Add new test data
# (Seed data only affects local dev)

# 3. Test
supabase db reset

# 4. Verify in Studio
open http://127.0.0.1:54323

# 5. Commit
git add supabase/seed.sql
git commit -m "Add more test data for blog posts"
```

---

## Deploying to Production

### Option 1: Supabase CLI (Recommended)

```bash
# 1. Link to production project (one-time)
supabase link --project-ref xtctpbrrmfdpcaoiasdi

# 2. Review migrations to be applied
supabase db diff

# 3. Push migrations to production
supabase db push

# ⚠️ WARNING: This modifies production database!
```

### Option 2: Manual (Not Recommended)

1. Go to Supabase Dashboard → SQL Editor
2. Copy migration SQL
3. Run manually

**Risks**:
- Human error
- Hard to track what's been applied
- Can't rollback easily

---

## Migration Template

Use this template for all new migrations:

```sql
-- Migration: [Brief description]
-- Created: [YYYY-MM-DD]
-- Author: [Your name]
-- Related: [Issue/PR number if applicable]

-- ============================================
-- WHY
-- ============================================
-- [Explain the business reason for this change]
-- Example: Users requested ability to schedule posts

-- ============================================
-- WHAT
-- ============================================
-- [Describe what's being changed]
-- Example: Add scheduled_at column to blog_posts

-- ============================================
-- ROLLBACK PLAN
-- ============================================
-- To undo this migration, run:
-- [SQL commands to rollback]
-- Example: ALTER TABLE blog_posts DROP COLUMN scheduled_at;

-- ============================================
-- SCHEMA CHANGES
-- ============================================

[Your SQL here]

-- ============================================
-- RLS POLICIES (if applicable)
-- ============================================

[Policy SQL here]

-- ============================================
-- INDEXES (if applicable)
-- ============================================

[Index SQL here]

-- ============================================
-- COMMENTS
-- ============================================

COMMENT ON [TABLE/COLUMN/FUNCTION] IS '[Description]';
```

---

## Testing Migrations

### Local Testing Checklist

Before pushing to production:

- [ ] Migration applies without errors: `supabase db reset`
- [ ] Lint passes: `supabase db lint`
- [ ] RLS policies work (test with different user roles)
- [ ] TypeScript types generated: `supabase gen types...`
- [ ] React app works with new schema
- [ ] No breaking changes to existing features
- [ ] Rollback plan documented

### Testing RLS Policies

**In Studio SQL Editor:**

```sql
-- Test as anonymous user
SET request.jwt.claims.role = 'anon';
SELECT * FROM my_table;  -- Should respect RLS

-- Test as specific user
SET request.jwt.claim.sub = 'user-uuid-here';
SELECT * FROM my_table;  -- Should see user's data only

-- Reset
RESET request.jwt.claims.role;
```

---

## Troubleshooting

### Migration Fails Locally

**Error**: SQL syntax error

**Solution**:
```bash
# Check migration file for errors
cat supabase/migrations/latest-file.sql

# Try applying manually in Studio SQL Editor
# Fix errors
# Run reset
supabase db reset
```

---

### Migration Works Locally But Fails on Production

**Possible causes**:
- Production has data that violates new constraints
- Production has manual changes not in migrations
- Missing dependencies

**Solution**:
```bash
# Pull production schema to see differences
supabase db pull

# Test migration against production-like data
# Add migration to handle existing data
```

---

### Conflicting Migrations

**Error**: Migration XXX already exists

**Solution**:
- Migrations are timestamped, conflicts are rare
- If it happens: rename with later timestamp
- Or: create new migration to fix conflict

---

### RLS Policy Blocks Legitimate Access

**Symptoms**: Users can't see data they should see

**Debug**:
1. Disable RLS temporarily (local only!):
   ```sql
   ALTER TABLE my_table DISABLE ROW LEVEL SECURITY;
   ```

2. Test queries work without RLS

3. Fix policy logic

4. Re-enable RLS:
   ```sql
   ALTER TABLE my_table ENABLE ROW LEVEL SECURITY;
   ```

---

## Environment Management

### Local (.env)
```bash
VITE_SUPABASE_URL=http://127.0.0.1:54321
VITE_SUPABASE_ANON_KEY=sb_publishable_ACJWlzQHlZjBrEguHvfOxg_3BJgxAaH
```

### Production (.env)
```bash
VITE_SUPABASE_URL=https://xtctpbrrmfdpcaoiasdi.supabase.co
VITE_SUPABASE_ANON_KEY=<production-key>
```

**Switching**:
- Comment out one set, uncomment the other
- Restart dev server

---

## Useful Commands Reference

```bash
# Migrations
supabase migration new <name>           # Create new migration
supabase migration list                 # List all migrations
supabase migration up                   # Apply next migration

# Database
supabase db reset                       # Reset to latest migration + seed
supabase db lint                        # Check for errors
supabase db push                        # Push to production
supabase db pull                        # Pull from production
supabase db diff                        # Show pending changes
supabase db connect                     # Open psql

# Types
supabase gen types typescript --local > src/integrations/supabase/types.ts

# Status
supabase status                         # Show service info
supabase stop                           # Stop services
supabase start                          # Start services
```

---

## Best Practices Summary

1. **Always test locally first**
2. **One migration per logical change**
3. **Make migrations idempotent** (IF NOT EXISTS, IF EXISTS)
4. **Document WHY, not just WHAT**
5. **Enable RLS on all tables**
6. **Set search_path on functions**
7. **Test RLS policies thoroughly**
8. **Generate types after schema changes**
9. **Never modify deployed migrations**
10. **Use semantic migration names**

---

## Resources

- [Supabase Migration Docs](https://supabase.com/docs/guides/cli/local-development)
- [Row Level Security Guide](https://supabase.com/docs/guides/auth/row-level-security)
- [SQL Best Practices](https://supabase.com/docs/guides/database/database-best-practices)
- [LOCAL_DEVELOPMENT.md](LOCAL_DEVELOPMENT.md) - Setup guide

---

**Follow this workflow and you'll have a reliable, version-controlled database!** 🎯
