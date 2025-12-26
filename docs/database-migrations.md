# Database migrations

## Apply via Supabase SQL Editor (no CLI required)
1) Open Supabase Dashboard → Project `ucvlyxuklujmpgfvqvag`.
2) Go to SQL Editor → New Query.
3) Paste the full contents of each migration file in order and Run:
   - `supabase/migrations/20251226143933_ca2a8706-17c2-4215-8f37-40111e1a475e.sql`
   - `supabase/migrations/20251226143959_894372fd-90bd-4c44-bbe4-53ceee857426.sql`
   - `supabase/migrations/20260209122000_phase1_additions.sql`

## Verify after running
- Table Editor shows: profiles, user_roles, agent_profiles, agent_media, agent_socials, agent_sections, inquiries, content_pages, portfolio_items.
- Storage shows bucket `agent-images` with public read, auth write.

## Notes
- Storage policies enforce jpeg/png/webp/gif and 5MB max; uploads must include metadata for mimetype and size.
- If a migration fails, rerun the file that failed; the statements are idempotent for existing tables and bucket.
