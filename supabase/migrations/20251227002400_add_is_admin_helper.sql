-- =====================================================
-- ADD IS_ADMIN() HELPER FUNCTION
-- =====================================================
-- Creates optimized helper function for admin role checks
-- Uses SELECT wrapper for optimal performance
-- =====================================================

CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT public.has_role((select auth.uid()), 'admin')
      OR public.has_role((select auth.uid()), 'super_admin')
$$;
