# Supabase Setup & Deployment

## Apply the core schema

Option 1: Supabase SQL editor
- Open your project → SQL → New query.
- Paste `supabase/migrations/0001_core_schema.sql`.
- Run and verify policies/bucket creation.

Option 2: Supabase CLI
- Install CLI: `npm install -g supabase`.
- Auth: `supabase login`.
- Link: `supabase link --project-ref <project-ref>`.
- Run migration: `supabase db push --include-all`.

## Environment
- Client bundle: only `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY`/anon key.
- Server-only: `SUPABASE_SERVICE_ROLE_KEY`, `SUPABASE_DATABASE_PASSWORD` (never prefixed with `VITE_` or shipped to Vite).

## RLS expectations
- Public read for published profiles/media/sections/socials and content pages.
- Authenticated user can insert/update/delete their own profile/media/sections/socials; user_roles self-access only.
- Inquiries: public insert; only profile owner can read/update their inquiries.
- Storage bucket `agent-images`: public read; writes constrained to objects under `auth.uid()/<filename>`.
- Rate limit: trigger enforces max 10 inquiries per email per hour (`enforce_inquiry_rate_limit`).

## Smoke tests
- Create profile via onboarding; verify records in `agent_profiles`.
- Upload image; ensure stored under `agent-images/<uid>/` and public URL works.
- Submit contact form (optionally with `?agent_id=<profile_id>`); check it appears in `/portal/inquiries`.
