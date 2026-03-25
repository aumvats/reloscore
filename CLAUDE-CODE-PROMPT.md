# Build Constraints — ReloScore

## Stack
- Next.js 14 (App Router)
- TypeScript
- Tailwind CSS
- Supabase (auth + saved comparisons + usage tracking)
- Recharts (climate comparison charts)

## Design System

```
Colors:
  primary:       #0891B2
  bg:            #FAFAF9
  surface:       #FFFFFF
  border:        #D6D3D1
  text-primary:  #1C1917
  text-secondary:#78716C
  accent:        #EA580C
  success:       #10B981
  error:         #EF4444
  warning:       #F59E0B

Typography:
  heading-font:  Plus Jakarta Sans
  body-font:     Inter
  h1: 32px/2rem, weight 700
  h2: 24px/1.5rem, weight 600
  h3: 18px/1.125rem, weight 600
  body: 15px/0.9375rem, line-height 1.6

Spacing:
  base-unit: 4px
  scale: 4px, 8px, 12px, 16px, 24px, 32px, 48px, 64px

Border Radius:
  sm: 4px
  md: 8px
  lg: 12px
  full: 9999px

Animation:
  fast:   120ms ease-out
  normal: 200ms ease-out
  slow:   350ms ease-out

Mode: light
```

Light mode default. Warm stone grays, cyan primary, orange accent. Plus Jakarta Sans for headings, Inter for body.

## API Integrations

| API | Base URL | Auth |
|-----|---------|------|
| Open-Meteo Historical | `https://archive-api.open-meteo.com/v1` | None |
| Open-Meteo Forecast | `https://api.open-meteo.com/v1` | None |
| Data USA | `https://datausa.io/api/data` | None |
| Nominatim | `https://nominatim.openstreetmap.org` | None (1 req/sec limit — proxy through server) |
| REST Countries | `https://restcountries.com/v3.1` | None |
| Nager.Date | `https://date.nager.at/api/v3` | None |

All APIs are free with no API key and no credit card required. Nominatim must be proxied through a Next.js API route to enforce 1 req/sec rate limiting and set a consistent User-Agent header.

## Build Rules
- npm run build MUST pass before you consider any agent done
- No placeholder content (lorem ipsum, "coming soon", fake data)
- No external images unless from a free CDN — use SVG icons
- Error states must be visible in the UI, not just console.log
- Mobile-responsive by default
- After every fetch() call, check res.ok BEFORE calling res.json()
- Isolate localStorage.setItem() in its own inner try/catch block
- Never leave a catch block empty — log, re-throw, or comment why swallowing is safe
- Never mix UTC and local date methods in the same operation
- Auth must be email + password only (Supabase signInWithPassword / signUp). No OAuth, no magic links.

## v1 Scope Boundary

- Landing page with two-city search (Nominatim autocomplete)
- Comparison dashboard: climate + demographics + current weather
- Climate data: monthly averages (temperature range, rain days, sunshine hours, extreme days)
- Demographics data: population, median income, median property value, poverty rate, education level
- Current weather widget (Open-Meteo Forecast)
- Equal-weight composite "relocation score" (0–100)
- Shareable comparison URLs (`/compare/:slug`)
- Explore page with 12 popular hardcoded city pairs
- Email + password auth (Supabase)
- Free tier: 5 comparisons/month, 2 cities
- Pro tier: unlimited comparisons, up to 4 cities (but no preference weighting in v1)
- Mobile-responsive layout
- US cities only
