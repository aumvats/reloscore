# ReloScore

Compare US cities side by side with transparent, formula-driven relocation scores. Climate comfort, affordability, and demographic strength — scored and explained.

## Setup

1. Clone the repository
2. Copy `.env.example` to `.env.local` and fill in your Supabase credentials:
   ```bash
   cp .env.example .env.local
   ```
3. Install dependencies:
   ```bash
   npm install
   ```
4. Run the development server:
   ```bash
   npm run dev
   ```
5. Open [http://localhost:3000](http://localhost:3000)

## Environment Variables

| Variable | Description |
|----------|-------------|
| `NEXT_PUBLIC_SUPABASE_URL` | Your Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Supabase anonymous/public key |
| `SUPABASE_SERVICE_ROLE_KEY` | Supabase service role key (server-side) |

## Tech Stack

- **Framework:** Next.js 16 (App Router, TypeScript)
- **Styling:** Tailwind CSS v4
- **Auth & DB:** Supabase
- **State:** Zustand
- **Charts:** Recharts
- **Search:** Fuse.js (client-side city autocomplete)

## Spec

See [PROJECT-1774413017-SPEC.md](./PROJECT-1774413017-SPEC.md) for the full product specification.
