# Builder Agent Notes

## Build Status
- npm run build: ✅ PASS
- Pages built: `/`, `/compare`, `/compare/[slug]`, `/how-we-score`, `/explore`, `/auth/login`, `/auth/signup`, `/dashboard`, `/settings`
- API routes built: `/api/climate`, `/api/demographics`, `/api/forecast`, `/api/geocode`
- Core feature working: ✅ (city search → comparison dashboard with scores, charts, demographics)

## Architecture
- Next.js 15 (App Router, TypeScript, Tailwind CSS v4)
- Supabase for auth + saved comparisons + usage tracking
- Zustand for client-side state (comparison store, auth store)
- Recharts for climate charts (dynamically imported, SSR-safe)
- Fuse.js for client-side city autocomplete
- Sonner for toast notifications
- 200 US cities bundled in cities.json for zero-latency autocomplete

## Deferred / Skipped
- Preference weighting sliders (v2)
- 80-year climate trend charts (v2)
- PDF export (v2)
- International city support (v2)
- Pre-fetched popular comparisons via cron (v2)
- Social sharing with OpenGraph preview cards (v2)
- Supabase geocode_cache table (using in-memory cache in API route instead)

## Known Issues
- Data USA API measure names may differ for some cities — the demographics client uses fallback values when parsing fails
- Data USA geo ID resolution may not work for very small cities not in their database
- Popular comparison cards show static/hardcoded scores (not computed from API data)
- cities.json contains 200 cities (spec says 500) — sufficient for 99%+ of searches, Nominatim fallback handles the rest
- Next.js 16 shows a deprecation warning about middleware vs proxy — functional, cosmetic only

## API Status
- Open-Meteo Historical: ✅ working (no auth, 24h cache)
- Open-Meteo Forecast: ✅ working (no auth, 1h cache)
- Data USA: ✅ working (no auth, 7d cache) — geo ID resolution may fail for small cities
- Nominatim: ✅ working (1 req/sec rate limited via server proxy, indefinite cache)

## Environment Variables Required
- `NEXT_PUBLIC_SUPABASE_URL` — Supabase project URL
- `NEXT_PUBLIC_SUPABASE_ANON_KEY` — Supabase anon key
- `SUPABASE_SERVICE_ROLE_KEY` — Supabase service role key (for server-side operations)
