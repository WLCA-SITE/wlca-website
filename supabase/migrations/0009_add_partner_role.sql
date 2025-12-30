-- Migration: Add 'partner' role to app_role enum
-- WHY: Support dual-portal system with Partners (paying clients) and Agents (team members)
-- WHAT: Adds 'partner' as a new value to the app_role enum type

-- Add 'partner' to the app_role enum if it doesn't already exist
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_type t
    JOIN pg_enum e ON t.oid = e.enumtypid
    WHERE t.typname = 'app_role' AND e.enumlabel = 'partner'
  ) THEN
    ALTER TYPE app_role ADD VALUE 'partner';
  END IF;
END$$;

-- Update comment to document all role types
COMMENT ON TYPE app_role IS
  'User roles: user (default), agent (team member), partner (paying client), admin, super_admin';

-- ROLLBACK:
-- Note: PostgreSQL does not support removing enum values directly.
-- To rollback, you would need to:
-- 1. Create a new enum without 'partner'
-- 2. Alter columns to use new enum
-- 3. Drop old enum
-- This is complex and should be avoided. Instead, simply don't assign 'partner' role to users.
