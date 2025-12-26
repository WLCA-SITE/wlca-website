# Welcome to your Lovable project

## Project info

**URL**: https://lovable.dev/projects/REPLACE_WITH_PROJECT_ID

# Local development

Requirements: Node 18+, npm, Supabase project with anon and publishable keys.

1. Install dependencies: `npm install`
2. Copy env: `cp env.example .env` and fill `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`, `VITE_SUPABASE_PUBLISHABLE_KEY`
3. Run dev server: `npm run dev`

# Supabase

- Apply migrations in `supabase/migrations` using Supabase CLI or `psql` against your project.
- Migration `20260209122000_phase1_additions.sql` adds content pages, portfolio items, inquiries, and storage policies for the `agent-images` bucket.
- Bucket `agent-images` is public-read, auth-write with size and mime checks.

# Project stack

- Vite + React + TypeScript
- Tailwind CSS + shadcn/ui
- Supabase Auth, Postgres, Storage
