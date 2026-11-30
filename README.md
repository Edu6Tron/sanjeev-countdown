# Five-Year Horizon (2026–2031)

A five-year personal countdown from **June 16, 2026 at 12:00 AM IST** to **June 16, 2031 at 12:00 AM IST**, paired with an authenticated, row-level-secured private journal backed by Supabase.

## Stack
- Vite 5 + React 18 + TypeScript 5 (strict mode)
- `@supabase/supabase-js` v2 (lazy-loaded client with typed `Database` schema)
- Pure CSS with locked design tokens (`DESIGN.md`, `src/styles/tokens.css`)

## Local Setup

1. Install dependencies:
   ```bash
   npm install
   ```
2. Configure environment variables in `.env.local` (supports standard `VITE_*` as well as `NEXT_PUBLIC_*` / `SUPABASE_*` fallback names):
   ```env
   VITE_SUPABASE_URL=https://your-project.supabase.co
   VITE_SUPABASE_PUBLISHABLE_KEY=your-publishable-or-anon-key
   ```
   The public countdown works even without Supabase credentials; private notes activate automatically when configured.
3. Apply the Supabase database migration in `supabase/migrations/20261106180000_create_user_notes.sql`.
4. Start the development server:
   ```bash
   npm run dev
   ```

## Scripts
- `npm run dev` — start Vite dev server
- `npm run build` — run `tsc -b` typecheck followed by production Vite build
- `npm run lint` — run ESLint across the codebase
- `npm run preview` — preview the production build locally
