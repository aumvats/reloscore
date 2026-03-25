# ReloScore — Implementation Plan

## Tech Stack
- **Framework:** Next.js 15 (App Router, TypeScript)
- **Styling:** Tailwind CSS v3 + tailwind-merge + clsx
- **Charts:** Recharts
- **Database/Auth:** Supabase (email+password auth, saved comparisons, usage counters)
- **State:** Zustand (comparison state + auth state)
- **Autocomplete:** Fuse.js (fuzzy search against bundled cities.json)
- **Toasts:** Sonner
- **APIs:** Open-Meteo Historical, Open-Meteo Forecast, Data USA, Nominatim (proxy)
- **Deployment:** Vercel

## Project Setup
- **Package manager:** npm
- **Init command:** `npx create-next-app@latest . --typescript --tailwind --eslint --app --src-dir --no-import-alias`

### Key Dependencies
```
npm install @supabase/supabase-js @supabase/ssr zustand recharts fuse.js sonner clsx tailwind-merge date-fns
```

### Environment Variables (.env.example)
```
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
```
No other API keys — Open-Meteo, Data USA, Nominatim are all keyless.

## File Structure
```
src/
├── app/
│   ├── layout.tsx                  # Root layout: fonts, Supabase provider, Toaster
│   ├── page.tsx                    # Landing page
│   ├── compare/
│   │   ├── page.tsx                # /compare (query param based: ?city1=...&city2=...)
│   │   └── [slug]/
│   │       └── page.tsx            # /compare/austin-vs-denver (shareable)
│   ├── how-we-score/
│   │   └── page.tsx
│   ├── explore/
│   │   └── page.tsx
│   ├── dashboard/
│   │   └── page.tsx                # Auth-protected
│   ├── settings/
│   │   └── page.tsx                # Auth-protected
│   ├── auth/
│   │   ├── login/page.tsx
│   │   └── signup/page.tsx
│   └── api/
│       ├── geocode/route.ts         # Nominatim proxy (rate-limited, cached)
│       ├── climate/route.ts         # Open-Meteo Historical proxy (24h cache)
│       ├── forecast/route.ts        # Open-Meteo Forecast proxy (1h cache)
│       └── demographics/route.ts    # Data USA proxy (7d cache)
├── components/
│   ├── ui/
│   │   ├── Button.tsx
│   │   ├── Card.tsx
│   │   ├── Input.tsx
│   │   ├── Badge.tsx
│   │   ├── Skeleton.tsx
│   │   ├── Toast.tsx (re-export Sonner)
│   │   └── ScoreBar.tsx             # Horizontal score bar with label + value
│   └── features/
│       ├── CitySearch.tsx           # Autocomplete input (Fuse.js + cities.json)
│       ├── CompareForm.tsx          # Two CitySearch fields + Compare button
│       ├── ScoreHeader.tsx          # "Austin 76 vs Denver 69" composite score banner
│       ├── SubScoreBreakdown.tsx    # Three sub-score bars (climate, affordability, demo)
│       ├── ClimatePanel.tsx         # Monthly climate comparison (Recharts + stats)
│       ├── DemographicsPanel.tsx    # Side-by-side demographics table
│       ├── WeatherWidget.tsx        # "Right Now" live weather at both cities
│       ├── CityColumn.tsx           # Single city column wrapper used in comparison
│       ├── ComparisonSkeleton.tsx   # Skeleton loading state for full dashboard
│       ├── PopularComparisons.tsx   # Grid of hardcoded popular comparison cards
│       ├── ShareButton.tsx          # Copy shareable URL to clipboard
│       └── AuthGuard.tsx            # Redirect wrapper for protected pages
├── lib/
│   ├── api/
│   │   ├── climate.ts               # Open-Meteo Historical client
│   │   ├── forecast.ts              # Open-Meteo Forecast client
│   │   ├── demographics.ts          # Data USA client
│   │   └── geocode.ts               # Nominatim via /api/geocode proxy
│   ├── scoring.ts                   # All three sub-score formulas + composite
│   ├── supabase/
│   │   ├── client.ts                # Browser client
│   │   ├── server.ts                # Server client (for API routes)
│   │   └── middleware.ts            # Supabase auth middleware
│   └── utils.ts                     # clsx helper, formatNumber, cityToSlug, clamp
├── data/
│   └── cities.json                  # Top 500 US cities: [{name, state, lat, lng}]
├── types/
│   └── index.ts                     # All shared TypeScript types
└── middleware.ts                    # Next.js middleware (auth redirect)
```

## Tailwind Config (tailwind.config.ts)
```ts
extend: {
  colors: {
    primary: '#0891B2',
    bg: '#FAFAF9',
    surface: '#FFFFFF',
    border: '#D6D3D1',
    'text-primary': '#1C1917',
    'text-secondary': '#78716C',
    accent: '#EA580C',
    success: '#10B981',
    error: '#EF4444',
    warning: '#F59E0B',
  },
  fontFamily: {
    heading: ['Plus Jakarta Sans', 'sans-serif'],
    body: ['Inter', 'sans-serif'],
  },
  boxShadow: {
    sm: '0 1px 2px 0 rgba(0,0,0,0.05)',
    md: '0 4px 6px -1px rgba(0,0,0,0.1)',
    lg: '0 10px 15px -3px rgba(0,0,0,0.1)',
  },
  borderRadius: {
    sm: '4px',
    md: '8px',
    lg: '12px',
    full: '9999px',
  },
  transitionDuration: {
    fast: '120ms',
    normal: '200ms',
    slow: '350ms',
  },
}
```
Fonts: load via `next/font/google` — `Plus_Jakarta_Sans` (weights 600, 700) and `Inter` (weights 400, 500, 600).

## Supabase Schema
```sql
-- Run in Supabase SQL editor

CREATE TABLE profiles (
  id UUID REFERENCES auth.users PRIMARY KEY,
  tier TEXT DEFAULT 'free' CHECK (tier IN ('free', 'pro')),
  comparisons_this_month INTEGER DEFAULT 0,
  reset_date DATE DEFAULT CURRENT_DATE
);

CREATE TABLE saved_comparisons (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users,
  city1_name TEXT NOT NULL,
  city1_state TEXT NOT NULL,
  city1_lat FLOAT NOT NULL,
  city1_lng FLOAT NOT NULL,
  city2_name TEXT NOT NULL,
  city2_state TEXT NOT NULL,
  city2_lat FLOAT NOT NULL,
  city2_lng FLOAT NOT NULL,
  city3_name TEXT,
  city3_state TEXT,
  city3_lat FLOAT,
  city3_lng FLOAT,
  city4_name TEXT,
  city4_state TEXT,
  city4_lat FLOAT,
  city4_lng FLOAT,
  composite_scores JSONB,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Auto-create profile on signup
CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO profiles (id) VALUES (NEW.id);
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER on_auth_user_created
AFTER INSERT ON auth.users
FOR EACH ROW EXECUTE FUNCTION handle_new_user();
```

## TypeScript Types (src/types/index.ts)
```ts
type City = { name: string; state: string; lat: number; lng: number }

type ClimateInputs = {
  sunny_days: number; comfort_days: number; extreme_heat_days: number;
  freezing_days: number; annual_precip_inches: number;
  monthly_temps: number[];   // 12 monthly avg highs (°F)
  monthly_precip: number[];  // 12 monthly precip (inches)
}

type DemographicsInputs = {
  median_income: number; median_property_value: number; poverty_rate: number;
  bachelors_pct: number; population: number; employment_diversity: number;
  top_industries: string[];
}

type SubScores = { climate: number | null; affordability: number | null; demographics: number | null }
type CityData = { city: City; climate: ClimateInputs | null; demographics: DemographicsInputs | null; forecast: ForecastData | null; scores: SubScores; composite: number | null }
type ForecastData = { temp_c: number; condition: string; icon: string; daily: DailyForecast[] }
type DailyForecast = { date: string; high: number; low: number; precip_prob: number }
```

## API Integration Plan

### Open-Meteo Historical (`src/lib/api/climate.ts`)
- **Base URL:** `https://archive-api.open-meteo.com/v1/archive`
- **Endpoint:** `GET /archive?latitude={lat}&longitude={lng}&start_date={10yr_ago}&end_date={yesterday}&daily=temperature_2m_max,temperature_2m_min,temperature_2m_mean,precipitation_sum,sunshine_duration,snowfall_sum&timezone=auto&temperature_unit=fahrenheit&precipitation_unit=inch`
- **Auth:** None
- **Processing:** Aggregate daily data into the 5 ClimateInputs fields. Group by month for charts.
- **Cache:** Via `/api/climate` Next.js route: set `Cache-Control: max-age=86400` (24h)
- **Fallback:** Return null ClimateInputs; hide Climate panel; set climate sub-score to null

### Open-Meteo Forecast (`src/lib/api/forecast.ts`)
- **Base URL:** `https://api.open-meteo.com/v1/forecast`
- **Endpoint:** `GET /forecast?latitude={lat}&longitude={lng}&current=temperature_2m,weathercode&daily=temperature_2m_max,temperature_2m_min,precipitation_probability_max&forecast_days=4&timezone=auto&temperature_unit=fahrenheit`
- **Auth:** None
- **Processing:** Extract current temp + condition from weathercode. Build 3-day DailyForecast array.
- **Cache:** Via `/api/forecast` route: `max-age=3600` (1h)
- **Fallback:** Return null ForecastData; hide WeatherWidget entirely

### Data USA (`src/lib/api/demographics.ts`)
- **Base URL:** `https://datausa.io/api/data`
- **Step 1 — Find geo ID:** `GET https://datausa.io/api/search?q={cityName}+{state}&type=place` → extract first result's `id`
- **Step 2 — Fetch metrics (parallel):**
  - `GET ?Geography={id}&measure=Household Income By Race&drilldowns=Place` → median_income
  - `GET ?Geography={id}&measure=Property Value&drilldowns=Place` → median_property_value
  - `GET ?Geography={id}&measure=Poverty Status&drilldowns=Place` → poverty_rate
  - `GET ?Geography={id}&measure=Educational Attainment&drilldowns=Place` → bachelors_pct
  - `GET ?Geography={id}&measure=Total Population&drilldowns=Place` → population
  - `GET ?Geography={id}&measure=Wage By Sector&drilldowns=Place,Sector` → top_industries (top 5 sectors) + employment_diversity
- **Cache:** Via `/api/demographics` route: `max-age=604800` (7d)
- **Fallback:** Return null DemographicsInputs; hide Demographics panel; set affordability + demographic sub-scores to null
- **Risk:** Data USA geo IDs may not map perfectly for all cities. Use the search API first; if no result, try with state abbreviation.

### Nominatim (`src/app/api/geocode/route.ts`)
- **Base URL:** `https://nominatim.openstreetmap.org/search`
- **Endpoint:** `GET ?q={city}&countrycodes=us&format=json&limit=1&addressdetails=1`
- **Headers:** `User-Agent: ReloScore/1.0 (contact@reloscore.com)`
- **Rate limiting:** Server-side queue using `p-limit` or a simple `lastCallTime` timestamp. Min 1000ms between calls.
- **Cache:** Indefinite in-memory Map (lat/lng never changes). Also cache in Supabase `geocode_cache` table for persistence across deploys.
- **Auth:** None
- **Fallback:** If lookup fails, return 400 with message "City not found. Try adding the state (e.g., 'Portland, OR')"

## Data Flow

```
User types city name
  → CitySearch: Fuse.js fuzzy search against cities.json (client-side, 0 latency)
  → User selects city → store in Zustand: { city1: City, city2: City }

User clicks "Compare"
  → If city in cities.json: use bundled coordinates directly
  → If not: POST /api/geocode → Nominatim → lat/lng
  → router.push('/compare?c1=san-francisco-ca&c2=austin-tx')

/compare page mounts
  → Parse query params → resolve City objects
  → Fetch in parallel (all via Next.js API proxy routes for caching):
      - /api/climate?lat=&lng=  (×2 cities)
      - /api/forecast?lat=&lng= (×2 cities)
      - /api/demographics?city=&state= (×2 cities)
  → Show ComparisonSkeleton during load
  → On data received: run scoring.ts client-side
  → Render ScoreHeader, SubScoreBreakdown, ClimatePanel, DemographicsPanel, WeatherWidget

Share button clicked
  → Generate slug: cityToSlug(city1) + '-vs-' + cityToSlug(city2)
  → navigator.clipboard.writeText('/compare/' + slug)
  → Toast: "Link copied!"

/compare/[slug] page
  → Parse slug → extract city names → same fetch flow as above

Save comparison (auth required)
  → POST to Supabase saved_comparisons
  → Increment profiles.comparisons_this_month
  → If free tier >= 5: block and show upgrade modal
```

**State Management (Zustand store):**
- `comparisonStore`: `{ cities: City[], cityData: CityData[], loading: boolean, error: string | null }`
- `authStore`: `{ user: User | null, profile: Profile | null, loading: boolean }`

**localStorage:** Recent 5 city searches — read on landing page mount to populate "Recent" suggestions

## Pages & Routes (Build Priority Order)

### 1. Landing Page `/`
- Hero: "Where should you move?" headline + CompareForm (two CitySearch fields + Compare button)
- PopularComparisons: 12 hardcoded city pair cards with static preview scores
- "How it works" section: 3-step illustrated flow
- Footer: link to /how-we-score, /explore
- CTA banner (if unauthenticated): "Save your comparisons — free account"

### 2. Comparison Dashboard `/compare`
- ScoreHeader: composite scores + winner highlight
- SubScoreBreakdown: three horizontal score bars per city
- WeatherWidget: live temp + 3-day forecast per city (hide if forecast fails)
- ClimatePanel: Recharts LineChart (overlaid monthly temps), BarChart (rain days), stat grid (sunny days, extreme heat, freezing days)
- DemographicsPanel: side-by-side data table + highlight "Nashville income-to-home-price ratio is 2.1x better"
- Below: ShareButton, "How is this calculated?" link, "Save comparison" button (auth gate), "Popular Comparisons" grid
- Loading: ComparisonSkeleton (shimmer columns)
- Error: inline banner with retry button per failed section

### 3. Shareable `/compare/[slug]`
- Same layout as /compare; parse slug to city names + fetch same data
- Slug format: `austin-texas-vs-san-francisco-california` (lowercase, hyphens, state appended)

### 4. How We Score `/how-we-score`
- Renders all three sub-score formulas verbatim from spec
- Example calculation: walk through Austin vs San Francisco numbers
- "Back to comparison" link

### 5. Explore `/explore`
- Grid of 12 hardcoded popular city pair cards
- Each card: two city names, static composite scores, "winner" indicator
- Click → navigate to `/compare/[slug]`

### 6. Auth `/auth/login` and `/auth/signup`
- Email + password via Supabase Auth
- Redirect to /dashboard after login; redirect back to interrupted page after signup

### 7. Dashboard `/dashboard` (auth-protected)
- List of saved comparisons from Supabase
- Usage counter: "X of 5 comparisons used this month" (free tier)
- Upgrade CTA for free users

### 8. Settings `/settings` (auth-protected)
- Profile info, current plan, billing link placeholder

## Hardcoded Popular Comparisons (for /explore + landing page)
```ts
const POPULAR_COMPARISONS = [
  { city1: 'Austin, TX', city2: 'Denver, CO' },
  { city1: 'New York, NY', city2: 'Austin, TX' },
  { city1: 'Los Angeles, CA', city2: 'Denver, CO' },
  { city1: 'Chicago, IL', city2: 'Nashville, TN' },
  { city1: 'San Francisco, CA', city2: 'Austin, TX' },
  { city1: 'Seattle, WA', city2: 'Phoenix, AZ' },
  { city1: 'Boston, MA', city2: 'Raleigh, NC' },
  { city1: 'Miami, FL', city2: 'Tampa, FL' },
  { city1: 'Portland, OR', city2: 'Austin, TX' },
  { city1: 'Minneapolis, MN', city2: 'Nashville, TN' },
  { city1: 'Dallas, TX', city2: 'Charlotte, NC' },
  { city1: 'San Diego, CA', city2: 'Denver, CO' },
]
```

## Scoring Implementation (src/lib/scoring.ts)
All formulas are pure functions — no async, no API calls. Inputs come from API data after fetch.
```ts
function clamp(v: number, min: number, max: number): number
function computeClimateScore(inputs: ClimateInputs): number
function computeAffordabilityScore(inputs: DemographicsInputs): number
function computeDemographicScore(inputs: DemographicsInputs): number
function computeComposite(scores: SubScores, weights = { climate: 1/3, affordability: 1/3, demographics: 1/3 }): number | null
// Returns null if all three sub-scores are null; uses available sub-scores weighted proportionally if some are null
```

## Free Tier Enforcement
- On every "Compare" click: check `authStore.profile.comparisons_this_month`
- Free tier: if >= 5, block with upgrade modal (don't navigate to /compare)
- Increment counter in Supabase on each successful comparison (server-side via API route)
- Counter reset logic: check `reset_date` monthly in profile

## Build Order (Step-by-Step)

1. `npx create-next-app@latest . --typescript --tailwind --eslint --app --src-dir --no-import-alias`
2. `npm install @supabase/supabase-js @supabase/ssr zustand recharts fuse.js sonner clsx tailwind-merge date-fns`
3. Configure `tailwind.config.ts` with full design tokens above. Add Google Fonts import in layout.
4. Create `src/types/index.ts` with all types
5. Create `src/data/cities.json` — top 500 US cities (hand-curate or use a public dataset). Format: `[{name, state, lat, lng}]`
6. Create `src/lib/utils.ts` — `cn()` helper, `cityToSlug()`, `slugToCity()`, `formatNumber()`, `clamp()`
7. Create `src/lib/scoring.ts` — all three sub-score formulas
8. Create Supabase project. Run schema SQL. Get keys.
9. Create `src/lib/supabase/client.ts`, `server.ts`
10. Create `src/middleware.ts` — protect `/dashboard` and `/settings` routes
11. Build `/api/geocode/route.ts` — Nominatim proxy with in-memory cache + 1 req/sec limiter
12. Build `/api/climate/route.ts` — Open-Meteo Historical proxy, 24h Cache-Control
13. Build `/api/forecast/route.ts` — Open-Meteo Forecast proxy, 1h Cache-Control
14. Build `/api/demographics/route.ts` — Data USA proxy, 7d Cache-Control
15. Build `src/lib/api/climate.ts`, `forecast.ts`, `demographics.ts`, `geocode.ts` — typed fetch wrappers
16. Build shared UI components: `Button`, `Card`, `Input`, `Badge`, `Skeleton`, `ScoreBar` (use `/frontend-design` skill)
17. Build `src/app/layout.tsx` — root layout with fonts, Sonner Toaster, Supabase auth context
18. Build `CitySearch.tsx` — Fuse.js autocomplete, keyboard navigation, localStorage recent cities
19. Build `CompareForm.tsx` — two CitySearch + Compare button + free tier gate
20. Build `src/app/page.tsx` (landing) — hero with CompareForm + PopularComparisons + how-it-works
21. Build `ScoreHeader.tsx`, `SubScoreBreakdown.tsx`, `WeatherWidget.tsx`, `ClimatePanel.tsx`, `DemographicsPanel.tsx`, `ComparisonSkeleton.tsx`, `ShareButton.tsx`
22. Build `src/app/compare/page.tsx` — orchestrate fetches, render dashboard (use `/feature-dev`)
23. Build `src/app/compare/[slug]/page.tsx` — parse slug, same flow
24. Build `src/app/how-we-score/page.tsx` — static formula page
25. Build `src/app/explore/page.tsx` — static hardcoded cards grid
26. Build `src/app/auth/login/page.tsx`, `signup/page.tsx` — Supabase auth forms
27. Build `src/app/dashboard/page.tsx` — saved comparisons list
28. Build `src/app/settings/page.tsx` — profile/plan display
29. `npm run build` — fix all TypeScript/build errors
30. Create `.env.example`
31. Create `BUILDER-NOTES.md`

## Known Risks

1. **Data USA geo ID resolution:** Data USA's search API may not find all US cities by name. Mitigation: try search with `{city}, {state}` first, then `{city}` alone. If no match, return null DemographicsInputs (graceful degradation). Flag in BUILDER-NOTES.md.

2. **Data USA measure names:** The exact `measure` parameter strings (e.g., `"Household Income By Race"`) may differ from what's documented. Test against at least 3 cities (Chicago, Austin, Denver) during build and adjust names accordingly.

3. **Open-Meteo `sunshine_duration` units:** Returns seconds/day, not hours. Convert: `sunshine_hours = sunshine_duration_sec / 3600`. A "sunny day" = `sunshine_hours > 6`.

4. **Slug collision:** Two different city pairs could produce the same slug (unlikely but possible). The `/compare/[slug]` page uses the slug to resolve city names via the bundled list, so ensure `cityToSlug()` produces unique slugs by appending state abbreviation.

5. **Free tier counter reset:** Need to reset `comparisons_this_month` at start of each calendar month. Implement via a check in the API route: if `reset_date < current month start`, reset counter and update reset_date.

6. **Recharts SSR:** Recharts requires client-side rendering. All chart components must have `'use client'` directive and be wrapped in dynamic imports with `ssr: false` if used in Server Components.

7. **cities.json size:** Target ~50–60KB raw for 500 cities with coordinates. Fine for initial page load.

## Plugin Usage Notes

- **Builder:** Use `/feature-dev` for `src/app/compare/page.tsx` — most complex page with parallel fetches, 5+ components, loading/error states, and score computation.
- **Builder:** Use `/frontend-design` skill for `src/components/ui/` — feed it the design tokens from Section 5 of the spec. Aesthetic direction: **light mode, warm/inviting, data-forward dashboard feel**. Not generic SaaS; think: interactive atlas, trusted data product.
- **QA:** Run `silent-failure-hunter` on `src/lib/api/` (all four API clients) and `src/app/api/` (all four proxy routes) — these are the high-risk error handling paths.
- **QA:** Run `code-reviewer` on `src/lib/scoring.ts` and `src/app/compare/page.tsx`.
- **Designer:** Aesthetic direction is **light-first, warm stone grays, cyan primary, orange accent**. Card-based data layout. Score numbers should be large and prominent (48px bold). Sub-score bars should be colored (cyan = good, orange = mid, red = low based on value thresholds).
