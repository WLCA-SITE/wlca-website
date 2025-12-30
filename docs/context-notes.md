# West Levy Creative — Current Context

- **Purpose (why)**: Editorial-grade PR/creative agency platform with a public site and an authenticated agent portal (profiles, onboarding, inquiries). Stripe checkout is the next milestone so agents can test packages end-to-end.
- **Stack (what)**: React 18 + Vite + TypeScript, Tailwind + shadcn/Radix UI, TanStack Query, React Router; Supabase (Postgres/Auth/Storage) with RLS; scripts live in `scripts/` for Supabase automation.
- **Supabase state (how)**:
  - Local stack runs on Docker Desktop (Colima was abandoned; see `notes_docker_install` for the successful `supabase start` run with 8 migrations + seed).
  - Client env vars: `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` (publishable). A mismatch here previously blanked the site; it is now fixed.
  - Migrations `0001-0008` applied: core schema, security hardening, performance indexes, storage setup, and utility functions (`get_agent_profile_id`, `has_role`). Storage bucket `agent-images` has public read and user-scoped write.
  - Seed data (`supabase/seed.sql`) loads content pages/inquiries; user-dependent inserts are commented for manual execution after creating auth users in Studio.
- **Automation/scripts**: `scripts/new-migration.sh`, `post-migration.sh`, `auto-start-supabase.sh`, `open-studio.sh`, `install-hooks.sh` (pre-commit generates Supabase types). Use these instead of manual CLI when possible.
- **Run locally**: `npm install` → `supabase start` (Docker Desktop) → `npm run dev` → open Studio at `http://127.0.0.1:54323`. Dev server runs on port 8080; a prior PHP/MySQL process was killed—keep the port clear.
- **Key references**: `START_HERE.md` (project primer, some older Colima notes), `STATUS.md`, `supabase/seed.sql`, `supabase/migrations/`, `src/integrations/supabase/client.ts`, `src/pages/PortalOnboarding.tsx`.
- **Open priorities**: Ship Stripe/cart flow with packages, ensure agent profile testing works, finish remaining page content, and keep docs (`docs/LOCAL_DEVELOPMENT.md`, `docs/SUPABASE_WORKFLOW.md`) in sync with the current Docker Desktop setup.
