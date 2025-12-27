-- =====================================================
-- FIX DUPLICATE RLS POLICIES & ADD PERFORMANCE INDEXES
-- =====================================================
-- Addresses performance warnings from duplicate permissive policies
-- Consolidates overlapping UPDATE policies into single policies
-- Adds targeted admin policies for INSERT/DELETE operations
-- Creates performance indexes on commonly queried columns
-- =====================================================

BEGIN;

-- =====================================================
-- PART 1: FIX AGENT_PROFILES DUPLICATE UPDATE POLICIES
-- =====================================================
-- Issue: agent_profiles_admin_manage (FOR ALL) + agent_profiles_own_update (FOR UPDATE)
--        causes two UPDATE policies to evaluate for every UPDATE query
-- Fix: Drop both, create single consolidated UPDATE policy + targeted admin policies

-- Drop the overlapping policies
DROP POLICY IF EXISTS "agent_profiles_admin_manage" ON public.agent_profiles;
DROP POLICY IF EXISTS "agent_profiles_own_update" ON public.agent_profiles;

-- Create consolidated UPDATE policy (admin OR owner)
CREATE POLICY "agent_profiles_update"
  ON public.agent_profiles FOR UPDATE
  USING (
    public.is_admin()
    OR ((select auth.uid()) = user_id)
  )
  WITH CHECK (
    public.is_admin()
    OR ((select auth.uid()) = user_id)
  );

-- Add targeted admin policies for INSERT and DELETE
CREATE POLICY "agent_profiles_admin_insert"
  ON public.agent_profiles FOR INSERT
  WITH CHECK (public.is_admin());

CREATE POLICY "agent_profiles_admin_delete"
  ON public.agent_profiles FOR DELETE
  USING (public.is_admin());

-- =====================================================
-- PART 2: FIX PORTFOLIO_ITEMS DUPLICATE POLICIES
-- =====================================================
-- Issue: portfolio_items_admin_manage (FOR ALL) overlaps with owner policies
-- Fix: Drop FOR ALL policy, create targeted admin policies per operation

DROP POLICY IF EXISTS "portfolio_items_admin_manage" ON public.portfolio_items;

-- Admins can view all portfolio items
CREATE POLICY "portfolio_items_admin_select"
  ON public.portfolio_items FOR SELECT
  USING (public.is_admin());

-- Admins can insert portfolio items for any agent
CREATE POLICY "portfolio_items_admin_insert"
  ON public.portfolio_items FOR INSERT
  WITH CHECK (public.is_admin());

-- Admins can update any portfolio item
CREATE POLICY "portfolio_items_admin_update"
  ON public.portfolio_items FOR UPDATE
  USING (public.is_admin());

-- Admins can delete any portfolio item
CREATE POLICY "portfolio_items_admin_delete"
  ON public.portfolio_items FOR DELETE
  USING (public.is_admin());

-- =====================================================
-- PART 3: ADD PERFORMANCE INDEXES
-- =====================================================
-- These indexes speed up policy evaluation and common queries

-- Agent profiles - user_id is checked in every owner policy
CREATE INDEX IF NOT EXISTS idx_agent_profiles_user_id
  ON public.agent_profiles(user_id);

-- Agent profiles - is_published is checked for public viewing
CREATE INDEX IF NOT EXISTS idx_agent_profiles_is_published
  ON public.agent_profiles(is_published)
  WHERE is_published = true;

-- Agent media - agent_id is used in FK joins and policy checks
CREATE INDEX IF NOT EXISTS idx_agent_media_agent_id
  ON public.agent_media(agent_id);

-- Agent socials - agent_id FK and policy checks
CREATE INDEX IF NOT EXISTS idx_agent_socials_agent_id
  ON public.agent_socials(agent_id);

-- Agent sections - agent_id FK and policy checks
CREATE INDEX IF NOT EXISTS idx_agent_sections_agent_id
  ON public.agent_sections(agent_id);

-- Portfolio items - agent_id FK and policy checks
CREATE INDEX IF NOT EXISTS idx_portfolio_items_agent_id
  ON public.portfolio_items(agent_id);

-- User roles - composite index for role lookups (used by has_role function)
CREATE INDEX IF NOT EXISTS idx_user_roles_user_id_role
  ON public.user_roles(user_id, role);

-- Inquiries - agent_id for assigned agent view policy
CREATE INDEX IF NOT EXISTS idx_inquiries_agent_id
  ON public.inquiries(agent_id);

COMMIT;

-- =====================================================
-- VERIFICATION QUERIES (Run these after applying)
-- =====================================================

-- 1. Check agent_profiles policies (should have no duplicates)
-- SELECT policyname, cmd, roles::text FROM pg_policies
-- WHERE schemaname = 'public' AND tablename = 'agent_profiles'
-- ORDER BY cmd, policyname;

-- 2. Check portfolio_items policies (should have no duplicates)
-- SELECT policyname, cmd, roles::text FROM pg_policies
-- WHERE schemaname = 'public' AND tablename = 'portfolio_items'
-- ORDER BY cmd, policyname;

-- 3. Verify all new indexes exist
-- SELECT schemaname, tablename, indexname
-- FROM pg_indexes
-- WHERE schemaname = 'public'
--   AND indexname LIKE 'idx_%'
-- ORDER BY tablename, indexname;
