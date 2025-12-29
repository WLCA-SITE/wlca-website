-- Performance optimizations for RLS policies and foreign keys
-- Fix auth_rls_initplan warnings by wrapping auth functions in SELECT
-- Fix multiple_permissive_policies by separating SELECT from write operations
-- Add indexes on foreign keys

-- ============================================================================
-- PART 1: Fix auth_rls_initplan - Optimize auth function calls in RLS policies
-- ============================================================================

-- Drop and recreate agent_profiles policies with optimized auth calls
drop policy if exists agent_profiles_self_insert on public.agent_profiles;
drop policy if exists agent_profiles_self_update on public.agent_profiles;
drop policy if exists agent_profiles_self_delete on public.agent_profiles;

create policy agent_profiles_self_insert on public.agent_profiles
  for insert
  with check ((select auth.uid()) = user_id);

create policy agent_profiles_self_update on public.agent_profiles
  for update
  using ((select auth.uid()) = user_id);

create policy agent_profiles_self_delete on public.agent_profiles
  for delete
  using ((select auth.uid()) = user_id);

-- Drop and recreate profiles policies with optimized auth calls
drop policy if exists profiles_self_access on public.profiles;

create policy profiles_self_select on public.profiles
  for select
  using ((select auth.uid()) = user_id);

create policy profiles_self_insert on public.profiles
  for insert
  with check ((select auth.uid()) = user_id);

create policy profiles_self_update on public.profiles
  for update
  using ((select auth.uid()) = user_id);

create policy profiles_self_delete on public.profiles
  for delete
  using ((select auth.uid()) = user_id);

-- Drop and recreate user_roles policies with optimized auth calls
drop policy if exists user_roles_self_access on public.user_roles;

create policy user_roles_self_select on public.user_roles
  for select
  using ((select auth.uid()) = user_id);

create policy user_roles_self_insert on public.user_roles
  for insert
  with check ((select auth.uid()) = user_id);

create policy user_roles_self_update on public.user_roles
  for update
  using ((select auth.uid()) = user_id);

create policy user_roles_self_delete on public.user_roles
  for delete
  using ((select auth.uid()) = user_id);

-- Drop and recreate content_pages admin policy with optimized auth calls
drop policy if exists content_pages_admin_write on public.content_pages;

create policy content_pages_admin_all on public.content_pages
  for all
  using ((select auth.role()) = 'service_role')
  with check ((select auth.role()) = 'service_role');

-- Drop and recreate inquiries policies with optimized auth calls
drop policy if exists inquiries_owner_select on public.inquiries;
drop policy if exists inquiries_owner_update on public.inquiries;

create policy inquiries_owner_select on public.inquiries
  for select
  using (exists (
    select 1 from public.agent_profiles p
    where p.id = inquiries.agent_id
    and p.user_id = (select auth.uid())
  ));

create policy inquiries_owner_update on public.inquiries
  for update
  using (exists (
    select 1 from public.agent_profiles p
    where p.id = inquiries.agent_id
    and p.user_id = (select auth.uid())
  ))
  with check (exists (
    select 1 from public.agent_profiles p
    where p.id = inquiries.agent_id
    and p.user_id = (select auth.uid())
  ));

-- ============================================================================
-- PART 2: Fix multiple_permissive_policies - Separate SELECT from write operations
-- ============================================================================

-- agent_media: Split owner_write into separate INSERT/UPDATE/DELETE policies
drop policy if exists agent_media_owner_write on public.agent_media;

create policy agent_media_owner_insert on public.agent_media
  for insert
  with check (exists (
    select 1 from public.agent_profiles p
    where p.id = agent_id
    and p.user_id = (select auth.uid())
  ));

create policy agent_media_owner_update on public.agent_media
  for update
  using (exists (
    select 1 from public.agent_profiles p
    where p.id = agent_id
    and p.user_id = (select auth.uid())
  ))
  with check (exists (
    select 1 from public.agent_profiles p
    where p.id = agent_id
    and p.user_id = (select auth.uid())
  ));

create policy agent_media_owner_delete on public.agent_media
  for delete
  using (exists (
    select 1 from public.agent_profiles p
    where p.id = agent_id
    and p.user_id = (select auth.uid())
  ));

-- agent_sections: Split owner_write into separate INSERT/UPDATE/DELETE policies
drop policy if exists agent_sections_owner_write on public.agent_sections;

create policy agent_sections_owner_insert on public.agent_sections
  for insert
  with check (exists (
    select 1 from public.agent_profiles p
    where p.id = agent_id
    and p.user_id = (select auth.uid())
  ));

create policy agent_sections_owner_update on public.agent_sections
  for update
  using (exists (
    select 1 from public.agent_profiles p
    where p.id = agent_id
    and p.user_id = (select auth.uid())
  ))
  with check (exists (
    select 1 from public.agent_profiles p
    where p.id = agent_id
    and p.user_id = (select auth.uid())
  ));

create policy agent_sections_owner_delete on public.agent_sections
  for delete
  using (exists (
    select 1 from public.agent_profiles p
    where p.id = agent_id
    and p.user_id = (select auth.uid())
  ));

-- agent_socials: Split owner_write into separate INSERT/UPDATE/DELETE policies
drop policy if exists agent_socials_owner_write on public.agent_socials;

create policy agent_socials_owner_insert on public.agent_socials
  for insert
  with check (exists (
    select 1 from public.agent_profiles p
    where p.id = agent_id
    and p.user_id = (select auth.uid())
  ));

create policy agent_socials_owner_update on public.agent_socials
  for update
  using (exists (
    select 1 from public.agent_profiles p
    where p.id = agent_id
    and p.user_id = (select auth.uid())
  ))
  with check (exists (
    select 1 from public.agent_profiles p
    where p.id = agent_id
    and p.user_id = (select auth.uid())
  ));

create policy agent_socials_owner_delete on public.agent_socials
  for delete
  using (exists (
    select 1 from public.agent_profiles p
    where p.id = agent_id
    and p.user_id = (select auth.uid())
  ));

-- ============================================================================
-- PART 3: Add indexes on foreign keys
-- ============================================================================

create index if not exists idx_agent_media_agent_id
  on public.agent_media(agent_id);

create index if not exists idx_agent_profiles_user_id
  on public.agent_profiles(user_id);

create index if not exists idx_agent_sections_agent_id
  on public.agent_sections(agent_id);

create index if not exists idx_agent_socials_agent_id
  on public.agent_socials(agent_id);

create index if not exists idx_inquiries_agent_id
  on public.inquiries(agent_id);

create index if not exists idx_profiles_user_id
  on public.profiles(user_id);

create index if not exists idx_user_roles_user_id
  on public.user_roles(user_id);

-- Additional useful indexes for common queries
create index if not exists idx_agent_profiles_slug
  on public.agent_profiles(slug);

create index if not exists idx_agent_profiles_published
  on public.agent_profiles(is_published)
  where is_published = true;

create index if not exists idx_agent_profiles_featured
  on public.agent_profiles(is_featured)
  where is_featured = true;

create index if not exists idx_inquiries_status
  on public.inquiries(status);

create index if not exists idx_inquiries_created_at
  on public.inquiries(created_at desc);

create index if not exists idx_content_pages_published
  on public.content_pages(published)
  where published = true;
