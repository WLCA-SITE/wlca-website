-- Add honorific field to agent_profiles
ALTER TABLE public.agent_profiles
ADD COLUMN IF NOT EXISTS honorific TEXT;

-- Add comment for clarity
COMMENT ON COLUMN public.agent_profiles.honorific IS 'Professional honorific/title (e.g., Dr., Professor, Rev.)';
