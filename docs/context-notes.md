# West Levy Creative — Working Context

- **Stack**: React 18, Vite, TypeScript, Tailwind + shadcn/Radix UI, TanStack Query, Supabase JS.
- **Routing**: `src/App.tsx` uses `react-router-dom` for public pages (Home, Who We Are, Services, Case Studies, Contact, etc.) and portal flows (`/auth`, `/portal`, onboarding, profile, settings, inquiries, calendar).
- **Supabase**: Client in `src/integrations/supabase/client.ts` uses `VITE_SUPABASE_URL` + `VITE_SUPABASE_PUBLISHABLE_KEY` (anon key). No client code should rely on service keys or DB passwords.
- **Data models (high level)**: Content pages, agent sections (future), inquiries, profiles/user_roles reserved for internal tools; all protected by RLS per README.
- **Scripts**: `npm run dev`, `build`, `build:dev`, `preview`, `lint`.
- **Security stance**: Only anon/publishable keys belong in Vite-exposed env. Service role key and DB password must stay server-side (non-Vite prefix) or outside the repo.
- **Artifacts**: Migrations/docs folders exist but are currently empty in this workspace snapshot.
