-- Fix storage bucket and policies for agent images

-- Ensure the storage bucket exists and is public
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'agent-images',
  'agent-images',
  true,
  5242880, -- 5MB in bytes
  array['image/jpeg', 'image/png', 'image/webp', 'image/gif']
)
on conflict (id) do update set
  public = true,
  file_size_limit = 5242880,
  allowed_mime_types = array['image/jpeg', 'image/png', 'image/webp', 'image/gif'];

-- Drop existing storage policies to recreate them properly
drop policy if exists agent_images_public_read on storage.objects;
drop policy if exists agent_images_owner_write on storage.objects;

-- Public read access for all images in the bucket
create policy agent_images_public_read
  on storage.objects
  for select
  using (bucket_id = 'agent-images');

-- Authenticated users can insert their own images (path must start with their user_id)
create policy agent_images_authenticated_insert
  on storage.objects
  for insert
  to authenticated
  with check (
    bucket_id = 'agent-images'
    and (select auth.uid())::text = split_part(name, '/', 1)
  );

-- Users can update their own images
create policy agent_images_authenticated_update
  on storage.objects
  for update
  to authenticated
  using (
    bucket_id = 'agent-images'
    and (select auth.uid())::text = split_part(name, '/', 1)
  )
  with check (
    bucket_id = 'agent-images'
    and (select auth.uid())::text = split_part(name, '/', 1)
  );

-- Users can delete their own images
create policy agent_images_authenticated_delete
  on storage.objects
  for delete
  to authenticated
  using (
    bucket_id = 'agent-images'
    and (select auth.uid())::text = split_part(name, '/', 1)
  );
