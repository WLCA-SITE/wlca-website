# Deployment TODOs

1) Apply Supabase schema: run `supabase/migrations/0001_core_schema.sql` in Supabase SQL editor or via CLI (`supabase db push`). This creates tables, RLS, storage bucket/policies, and inquiry rate limit trigger.
2) Configure env vars in hosting: set `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY`; keep `SUPABASE_SERVICE_ROLE_KEY` and `SUPABASE_DATABASE_PASSWORD` server-only (not `VITE_`).
3) Smoke-test prod: onboard an agent, upload an image to bucket `agent-images`, submit Contact (with/without `?agent_id=`), verify it appears in `/portal/inquiries`.
4) Optional: Add CSP/headers in host config and consider edge-based rate limiting for inquiries if higher assurance is needed. 
5) Apply `supabase/migrations/0002_security_fixes.sql` to set explicit search_path on helper functions and harden auth_email_outbox RLS (resolves lint warnings).
6) In Supabase Auth settings, enable “Leaked password protection” (HaveIBeenPwned check) to clear the remaining security warning.
