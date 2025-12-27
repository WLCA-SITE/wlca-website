-- =====================================================
-- STORAGE RLS PERFORMANCE OPTIMIZATION
-- =====================================================
-- Optimizes storage.objects policies for agent-images bucket
-- Uses (select auth.uid()) wrappers for performance
-- =====================================================

BEGIN;

-- Drop existing storage policies
DROP POLICY IF EXISTS "Public read access to agent images" ON storage.objects;
DROP POLICY IF EXISTS "Authenticated write access for agent images" ON storage.objects;
DROP POLICY IF EXISTS "Authenticated update access for own agent images" ON storage.objects;
DROP POLICY IF EXISTS "Authenticated delete access for own agent images" ON storage.objects;
DROP POLICY IF EXISTS "storage_agent_images_public_read" ON storage.objects;
DROP POLICY IF EXISTS "storage_agent_images_auth_insert" ON storage.objects;
DROP POLICY IF EXISTS "storage_agent_images_owner_update" ON storage.objects;
DROP POLICY IF EXISTS "storage_agent_images_owner_delete" ON storage.objects;

-- Create optimized storage policies
CREATE POLICY "storage_agent_images_public_read"
  ON storage.objects FOR SELECT
  USING (bucket_id = 'agent-images');

CREATE POLICY "storage_agent_images_auth_insert"
  ON storage.objects FOR INSERT
  WITH CHECK (
    bucket_id = 'agent-images'
    AND (select auth.uid()) IS NOT NULL
    AND COALESCE((metadata->>'mimetype'), '') IN ('image/jpeg', 'image/png', 'image/webp', 'image/gif')
    AND COALESCE((metadata->>'size')::bigint, 0) <= 5242880
  );

CREATE POLICY "storage_agent_images_owner_update"
  ON storage.objects FOR UPDATE
  USING (bucket_id = 'agent-images' AND (select auth.uid()) = owner)
  WITH CHECK (
    bucket_id = 'agent-images'
    AND (select auth.uid()) = owner
    AND COALESCE((metadata->>'mimetype'), '') IN ('image/jpeg', 'image/png', 'image/webp', 'image/gif')
    AND COALESCE((metadata->>'size')::bigint, 0) <= 5242880
  );

CREATE POLICY "storage_agent_images_owner_delete"
  ON storage.objects FOR DELETE
  USING (bucket_id = 'agent-images' AND (select auth.uid()) = owner);

COMMIT;
