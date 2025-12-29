-- Fix content_pages multiple permissive policies
-- Separate admin SELECT from write operations

drop policy if exists content_pages_admin_all on public.content_pages;

-- Admin can only INSERT/UPDATE/DELETE, not SELECT (public_select handles that)
create policy content_pages_admin_insert on public.content_pages
  for insert
  to service_role
  with check ((select auth.role()) = 'service_role');

create policy content_pages_admin_update on public.content_pages
  for update
  to service_role
  using ((select auth.role()) = 'service_role')
  with check ((select auth.role()) = 'service_role');

create policy content_pages_admin_delete on public.content_pages
  for delete
  to service_role
  using ((select auth.role()) = 'service_role');
