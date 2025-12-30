-- Add unique constraint on user_id for agent_profiles table
-- This ensures each user can only have one agent profile

-- Drop any existing duplicate entries (keep the most recent one)
WITH duplicates AS (
  SELECT id, ROW_NUMBER() OVER (PARTITION BY user_id ORDER BY created_at DESC) as rn
  FROM public.agent_profiles
)
DELETE FROM public.agent_profiles
WHERE id IN (
  SELECT id FROM duplicates WHERE rn > 1
);

-- Add unique constraint
ALTER TABLE public.agent_profiles
ADD CONSTRAINT agent_profiles_user_id_unique UNIQUE (user_id);

-- Add helpful comment
COMMENT ON CONSTRAINT agent_profiles_user_id_unique ON public.agent_profiles IS
'Ensures each user has exactly one agent profile. Use UPDATE instead of INSERT for existing profiles.';
