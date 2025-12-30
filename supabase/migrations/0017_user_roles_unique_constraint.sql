-- Add unique constraint on user_id for user_roles table
-- This ensures each user can only have one role at a time

-- Drop any existing duplicate entries (keep the most recent one)
WITH duplicates AS (
  SELECT id, ROW_NUMBER() OVER (PARTITION BY user_id ORDER BY created_at DESC) as rn
  FROM public.user_roles
)
DELETE FROM public.user_roles
WHERE id IN (
  SELECT id FROM duplicates WHERE rn > 1
);

-- Add unique constraint
ALTER TABLE public.user_roles
ADD CONSTRAINT user_roles_user_id_unique UNIQUE (user_id);

-- Add helpful comment
COMMENT ON CONSTRAINT user_roles_user_id_unique ON public.user_roles IS
'Ensures each user has exactly one role. Use UPDATE instead of INSERT for existing users.';
