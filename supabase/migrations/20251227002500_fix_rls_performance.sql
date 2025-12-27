-- =====================================================
-- RLS POLICY PERFORMANCE OPTIMIZATION
-- =====================================================
-- Drops all existing policies and recreates with:
-- 1. (select auth.uid()) wrappers for performance
-- 2. Snake_case naming convention
-- 3. No duplicates
-- 4. is_admin() helper function usage
-- =====================================================

BEGIN;

-- =====================================================
-- STEP 1: DROP ALL EXISTING POLICIES
-- =====================================================

-- Profiles table
DROP POLICY IF EXISTS "Users can view their own profile" ON public.profiles;
DROP POLICY IF EXISTS "Users can update their own profile" ON public.profiles;
DROP POLICY IF EXISTS "Users can insert their own profile" ON public.profiles;
DROP POLICY IF EXISTS "profiles_users_can_view_own" ON public.profiles;
DROP POLICY IF EXISTS "profiles_users_can_update_own" ON public.profiles;
DROP POLICY IF EXISTS "profiles_users_can_insert_own" ON public.profiles;

-- User roles table
DROP POLICY IF EXISTS "Users can view their own roles" ON public.user_roles;
DROP POLICY IF EXISTS "Admins can manage roles" ON public.user_roles;
DROP POLICY IF EXISTS "user_roles_users_can_view_own" ON public.user_roles;
DROP POLICY IF EXISTS "user_roles_admins_manage" ON public.user_roles;

-- Agent profiles table
DROP POLICY IF EXISTS "Published agent profiles are viewable by everyone" ON public.agent_profiles;
DROP POLICY IF EXISTS "Agents can view their own profile" ON public.agent_profiles;
DROP POLICY IF EXISTS "Agents can update their own profile" ON public.agent_profiles;
DROP POLICY IF EXISTS "Agents can insert their own profile" ON public.agent_profiles;
DROP POLICY IF EXISTS "Admins can view all agent profiles" ON public.agent_profiles;
DROP POLICY IF EXISTS "Admins can manage all agent profiles" ON public.agent_profiles;
DROP POLICY IF EXISTS "agent_profiles_published_view" ON public.agent_profiles;
DROP POLICY IF EXISTS "agent_profiles_own_view" ON public.agent_profiles;
DROP POLICY IF EXISTS "agent_profiles_own_update" ON public.agent_profiles;
DROP POLICY IF EXISTS "agent_profiles_own_insert" ON public.agent_profiles;
DROP POLICY IF EXISTS "agent_profiles_admin_view" ON public.agent_profiles;
DROP POLICY IF EXISTS "agent_profiles_admin_manage" ON public.agent_profiles;

-- Agent media table
DROP POLICY IF EXISTS "Media for published agents is viewable" ON public.agent_media;
DROP POLICY IF EXISTS "Agents can manage their own media" ON public.agent_media;
DROP POLICY IF EXISTS "agent_media_published_view" ON public.agent_media;
DROP POLICY IF EXISTS "agent_media_owners_manage" ON public.agent_media;
DROP POLICY IF EXISTS "agent_media_owners_insert" ON public.agent_media;
DROP POLICY IF EXISTS "agent_media_owners_update" ON public.agent_media;
DROP POLICY IF EXISTS "agent_media_owners_delete" ON public.agent_media;

-- Agent socials table
DROP POLICY IF EXISTS "Socials for published agents are viewable" ON public.agent_socials;
DROP POLICY IF EXISTS "Agents can manage their own socials" ON public.agent_socials;
DROP POLICY IF EXISTS "agent_socials_published_view" ON public.agent_socials;
DROP POLICY IF EXISTS "agent_socials_owners_manage" ON public.agent_socials;
DROP POLICY IF EXISTS "agent_socials_owners_insert" ON public.agent_socials;
DROP POLICY IF EXISTS "agent_socials_owners_update" ON public.agent_socials;
DROP POLICY IF EXISTS "agent_socials_owners_delete" ON public.agent_socials;

-- Agent sections table
DROP POLICY IF EXISTS "Sections for published agents are viewable" ON public.agent_sections;
DROP POLICY IF EXISTS "Agents can manage their own sections" ON public.agent_sections;
DROP POLICY IF EXISTS "agent_sections_published_view" ON public.agent_sections;
DROP POLICY IF EXISTS "agent_sections_owners_manage" ON public.agent_sections;
DROP POLICY IF EXISTS "agent_sections_owners_insert" ON public.agent_sections;
DROP POLICY IF EXISTS "agent_sections_owners_update" ON public.agent_sections;
DROP POLICY IF EXISTS "agent_sections_owners_delete" ON public.agent_sections;

-- Content pages table
DROP POLICY IF EXISTS "Public can read content pages" ON public.content_pages;
DROP POLICY IF EXISTS "Admins manage content pages" ON public.content_pages;
DROP POLICY IF EXISTS "content_pages_public_read" ON public.content_pages;
DROP POLICY IF EXISTS "content_pages_admin_manage" ON public.content_pages;

-- Portfolio items table
DROP POLICY IF EXISTS "Portfolio for published agents is viewable" ON public.portfolio_items;
DROP POLICY IF EXISTS "Agents manage their own portfolio" ON public.portfolio_items;
DROP POLICY IF EXISTS "Admins manage all portfolio items" ON public.portfolio_items;
DROP POLICY IF EXISTS "portfolio_items_published_view" ON public.portfolio_items;
DROP POLICY IF EXISTS "portfolio_items_owners_insert" ON public.portfolio_items;
DROP POLICY IF EXISTS "portfolio_items_owners_update" ON public.portfolio_items;
DROP POLICY IF EXISTS "portfolio_items_owners_delete" ON public.portfolio_items;
DROP POLICY IF EXISTS "portfolio_items_admin_manage" ON public.portfolio_items;

-- Inquiries table
DROP POLICY IF EXISTS "Public can submit inquiries" ON public.inquiries;
DROP POLICY IF EXISTS "Admins can view inquiries" ON public.inquiries;
DROP POLICY IF EXISTS "Agents can view inquiries assigned to them" ON public.inquiries;
DROP POLICY IF EXISTS "inquiries_public_insert" ON public.inquiries;
DROP POLICY IF EXISTS "inquiries_admin_view" ON public.inquiries;
DROP POLICY IF EXISTS "inquiries_assigned_agent_view" ON public.inquiries;

-- =====================================================
-- STEP 2: CREATE OPTIMIZED POLICIES
-- =====================================================

-- -----------------------------------------------------
-- PROFILES TABLE
-- -----------------------------------------------------
CREATE POLICY "profiles_users_can_view_own"
  ON public.profiles FOR SELECT
  USING ((select auth.uid()) = user_id);

CREATE POLICY "profiles_users_can_update_own"
  ON public.profiles FOR UPDATE
  USING ((select auth.uid()) = user_id);

CREATE POLICY "profiles_users_can_insert_own"
  ON public.profiles FOR INSERT
  WITH CHECK ((select auth.uid()) = user_id);

-- -----------------------------------------------------
-- USER_ROLES TABLE
-- -----------------------------------------------------
CREATE POLICY "user_roles_users_can_view_own"
  ON public.user_roles FOR SELECT
  USING ((select auth.uid()) = user_id);

CREATE POLICY "user_roles_admins_manage"
  ON public.user_roles FOR ALL
  USING (public.is_admin());

-- -----------------------------------------------------
-- AGENT_PROFILES TABLE
-- -----------------------------------------------------
CREATE POLICY "agent_profiles_published_view"
  ON public.agent_profiles FOR SELECT
  USING (is_published = true);

CREATE POLICY "agent_profiles_own_view"
  ON public.agent_profiles FOR SELECT
  USING ((select auth.uid()) = user_id);

CREATE POLICY "agent_profiles_own_update"
  ON public.agent_profiles FOR UPDATE
  USING ((select auth.uid()) = user_id);

CREATE POLICY "agent_profiles_own_insert"
  ON public.agent_profiles FOR INSERT
  WITH CHECK ((select auth.uid()) = user_id);

CREATE POLICY "agent_profiles_admin_view"
  ON public.agent_profiles FOR SELECT
  USING (public.is_admin());

CREATE POLICY "agent_profiles_admin_manage"
  ON public.agent_profiles FOR ALL
  USING (public.is_admin());

-- -----------------------------------------------------
-- AGENT_MEDIA TABLE
-- -----------------------------------------------------
CREATE POLICY "agent_media_published_view"
  ON public.agent_media FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.agent_profiles ap
      WHERE ap.id = agent_id AND ap.is_published = true
    )
  );

CREATE POLICY "agent_media_owners_insert"
  ON public.agent_media FOR INSERT
  WITH CHECK (
    agent_id = public.get_agent_profile_id((select auth.uid()))
  );

CREATE POLICY "agent_media_owners_update"
  ON public.agent_media FOR UPDATE
  USING (
    agent_id = public.get_agent_profile_id((select auth.uid()))
  );

CREATE POLICY "agent_media_owners_delete"
  ON public.agent_media FOR DELETE
  USING (
    agent_id = public.get_agent_profile_id((select auth.uid()))
  );

-- -----------------------------------------------------
-- AGENT_SOCIALS TABLE
-- -----------------------------------------------------
CREATE POLICY "agent_socials_published_view"
  ON public.agent_socials FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.agent_profiles ap
      WHERE ap.id = agent_id AND ap.is_published = true
    )
  );

CREATE POLICY "agent_socials_owners_insert"
  ON public.agent_socials FOR INSERT
  WITH CHECK (
    agent_id = public.get_agent_profile_id((select auth.uid()))
  );

CREATE POLICY "agent_socials_owners_update"
  ON public.agent_socials FOR UPDATE
  USING (
    agent_id = public.get_agent_profile_id((select auth.uid()))
  );

CREATE POLICY "agent_socials_owners_delete"
  ON public.agent_socials FOR DELETE
  USING (
    agent_id = public.get_agent_profile_id((select auth.uid()))
  );

-- -----------------------------------------------------
-- AGENT_SECTIONS TABLE
-- -----------------------------------------------------
CREATE POLICY "agent_sections_published_view"
  ON public.agent_sections FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.agent_profiles ap
      WHERE ap.id = agent_id AND ap.is_published = true
    )
  );

CREATE POLICY "agent_sections_owners_insert"
  ON public.agent_sections FOR INSERT
  WITH CHECK (
    agent_id = public.get_agent_profile_id((select auth.uid()))
  );

CREATE POLICY "agent_sections_owners_update"
  ON public.agent_sections FOR UPDATE
  USING (
    agent_id = public.get_agent_profile_id((select auth.uid()))
  );

CREATE POLICY "agent_sections_owners_delete"
  ON public.agent_sections FOR DELETE
  USING (
    agent_id = public.get_agent_profile_id((select auth.uid()))
  );

-- -----------------------------------------------------
-- CONTENT_PAGES TABLE
-- -----------------------------------------------------
CREATE POLICY "content_pages_public_read"
  ON public.content_pages FOR SELECT
  USING (true);

CREATE POLICY "content_pages_admin_manage"
  ON public.content_pages FOR ALL
  USING (public.is_admin());

-- -----------------------------------------------------
-- PORTFOLIO_ITEMS TABLE
-- -----------------------------------------------------
CREATE POLICY "portfolio_items_published_view"
  ON public.portfolio_items FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.agent_profiles ap
      WHERE ap.id = agent_id AND ap.is_published = true
    )
  );

CREATE POLICY "portfolio_items_owners_insert"
  ON public.portfolio_items FOR INSERT
  WITH CHECK (
    agent_id = public.get_agent_profile_id((select auth.uid()))
  );

CREATE POLICY "portfolio_items_owners_update"
  ON public.portfolio_items FOR UPDATE
  USING (
    agent_id = public.get_agent_profile_id((select auth.uid()))
  );

CREATE POLICY "portfolio_items_owners_delete"
  ON public.portfolio_items FOR DELETE
  USING (
    agent_id = public.get_agent_profile_id((select auth.uid()))
  );

CREATE POLICY "portfolio_items_admin_manage"
  ON public.portfolio_items FOR ALL
  USING (public.is_admin());

-- -----------------------------------------------------
-- INQUIRIES TABLE
-- -----------------------------------------------------
CREATE POLICY "inquiries_public_insert"
  ON public.inquiries FOR INSERT
  WITH CHECK (true);

CREATE POLICY "inquiries_admin_view"
  ON public.inquiries FOR SELECT
  USING (public.is_admin());

CREATE POLICY "inquiries_assigned_agent_view"
  ON public.inquiries FOR SELECT
  USING (
    agent_id = public.get_agent_profile_id((select auth.uid()))
  );

COMMIT;
