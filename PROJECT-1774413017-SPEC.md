# ReloScore — Product Specification

> Compare cities side by side with a transparent, quantified scoring algorithm that synthesizes climate comfort, affordability, and demographic strength — so relocators can decide with data, not listicles.

---

## 1. Product Overview

ReloScore is a scored city comparison tool for people deciding where to relocate within the US. Enter two cities and get an instant side-by-side dashboard with a composite "relocation score" (0–100) built from three transparent sub-scores: Climate Comfort, Affordability, and Demographic Strength. Each sub-score has a defined formula (see Section 4.1). The score is the product — not the data tables.

Free tools like BestPlaces.net, Niche.com, and AreaVibes show city data side by side, but they either don't score at all (BestPlaces) or use opaque grades (Niche's letter grades with undisclosed methodology). ReloScore's differentiator is the transparent, formula-driven composite score with visible sub-scores and (in Pro) adjustable weights. You see exactly why Austin scores 76 and Chicago scores 61, and you can change what matters to you.

The data layer uses Open-Meteo for climate and Data USA for demographics — the same data pipelines as ClimateDrift and ZipScope in our portfolio. ReloScore is the decision layer on top: it doesn't compete with ClimateDrift's single-city climate deep-dives or ZipScope's realtor-focused demographic reports. It synthesizes both into a head-to-head comparison score for consumers making relocation decisions.

The alternative is 14 browser tabs bouncing between Weather.com, Census.gov, Numbeo, and Reddit — or paying $99 one-time for NomadList (which targets digital nomads, not domestic US relocators). ReloScore gives you a scored, visual comparison in 15 seconds, for free. The paid tier ($9/mo) unlocks preference weighting, 4-city comparisons, and saved history.

---

## 2. Target Personas

### Persona 1: Remote Software Engineer
- **Role:** Full-time remote developer at a tech company, age 26–35
- **Core pain:** "I can work from anywhere but I've been in the same expensive city for 3 years. I keep googling 'best cities for remote workers' and getting listicles, not data."
- **Why ReloScore over BestPlaces.net:** BestPlaces shows tables of data but doesn't tell you which city is *better for you*. ReloScore gives a single composite score with visible sub-scores — one number to anchor the decision.
- **Price sensitivity:** Spends $15–$30/mo on productivity tools (Notion, Figma, etc.). $9/mo is an impulse purchase during active relocation research.
- **First "aha" moment:** Entering their current city and a city they've been curious about, then seeing the score breakdown — "Austin scores 76 overall: Climate 82, Affordability 71, Demographics 75. My current city? 61."

### Persona 2: Young Family Planning a Move
- **Role:** Parent (30–42) with 1–2 kids, one or both partners working remotely or hybrid
- **Core pain:** "We want to move somewhere with better weather and lower cost of living, but I can't find a single tool that shows me everything scored in one place."
- **Why ReloScore over Niche.com:** Niche gives letter grades (A, B+) with no disclosed formula. ReloScore shows exact sub-scores and the math behind them. Pro users can adjust weights — "if we care 70% about affordability, Raleigh beats Portland by 15 points."
- **Price sensitivity:** Willing to spend $10–20/mo during active relocation research (3–6 month decision period).
- **First "aha" moment:** Seeing the affordability sub-score comparison: "Nashville's income-to-home-price ratio is 2.1x better than Seattle's? I didn't know the gap was that large."

### Persona 3: Pre-Retiree Planning Relocation
- **Role:** Professional aged 55–65, planning retirement in a warmer, cheaper location
- **Core pain:** "My financial advisor says to move somewhere cheaper, but I don't know which cities actually have the climate and economics I want. I don't trust '10 best retirement cities' articles."
- **Why ReloScore over AreaVibes:** AreaVibes has livability scores but doesn't let you compare two cities head-to-head with adjustable priorities. ReloScore's side-by-side layout with scored panels is built for this exact decision.
- **Price sensitivity:** Comfortable spending $9–19/mo for data-driven decision tools.
- **First "aha" moment:** Seeing the climate comfort sub-score flag extreme heat days — "Tucson has 90 days above 95°F? The score accounts for that — its Climate Comfort is only 58 despite all the sunshine."

---

## 3. API Integrations

### 3.1 Open-Meteo Historical Weather
- **Base URL:** `https://archive-api.open-meteo.com/v1`
- **Auth:** None
- **Rate limits:** Unlimited (fair use)
- **Data provided:** Daily weather data from 1940 to present — temperature (min/max/mean), precipitation (mm), sunshine duration (hours), wind speed, relative humidity, snow depth.
- **Product use:** For each compared city, fetch the last 10 years of daily data to compute climate sub-score inputs: average monthly temperature range, total annual precipitation, sunny days per year, extreme heat days (>95°F), freezing days (<32°F), humidity averages. Display monthly climate comparison charts.
- **Failure mode:** Show cached data from last successful fetch (cache TTL: 24 hours). If no cache exists, hide the climate section and set Climate Comfort sub-score to "N/A." Display banner: "Climate data temporarily unavailable — showing demographic comparison only." Enable a manual retry button.

### 3.2 Open-Meteo Forecast
- **Base URL:** `https://api.open-meteo.com/v1`
- **Auth:** None
- **Rate limits:** Unlimited (fair use)
- **Data provided:** Current conditions + 7-day hourly/daily forecast — temperature, precipitation probability, cloud cover, wind, UV index.
- **Product use:** Display a "Right Now" widget at the top of each city column showing live temperature, conditions, and a 3-day mini-forecast. Adds immediacy and emotional connection to the comparison.
- **Failure mode:** Hide the "Right Now" widget entirely. The comparison still works with historical data alone.

### 3.3 Data USA
- **Base URL:** `https://datausa.io/api/data`
- **Auth:** None
- **Rate limits:** Unknown (US government-backed endpoint, historically generous)
- **Data provided:** US Census + Bureau of Labor Statistics data — population, median household income, median property value, poverty rate, educational attainment, employment by industry, health insurance coverage, commute time.
- **Product use:** Populate the demographics comparison section and compute Affordability and Demographic Strength sub-scores. Show side-by-side: population, median household income, median property value, poverty rate, % with bachelor's degree, top employment industries. Calculate affordability index from income-to-property-value ratio.
- **Failure mode:** Hide demographics section. Set Affordability and Demographic Strength sub-scores to "N/A." Show climate comparison only with banner: "Demographic data temporarily unavailable." Cache Data USA responses for 7 days since Census data updates annually.

### 3.4 Nominatim (OpenStreetMap)
- **Base URL:** `https://nominatim.openstreetmap.org`
- **Auth:** None
- **Rate limits:** 1 request/second
- **Data provided:** Forward geocoding — city name to latitude/longitude + structured address components (city, state, country).
- **Product use:** Geocode cities not found in the bundled US city list (see Section 9 — Autocomplete Strategy). Also extract state for Data USA queries. Nominatim is the geocoding fallback, NOT the primary autocomplete driver.
- **Failure mode:** If Nominatim fails and city is not in the bundled list, show error inline: "Could not find that city. Try including the state (e.g., 'Portland, OR')." Offer a dropdown of the 50 most popular US cities as fallback.

### API Cost Per User Analysis

| Tier | Est. comparisons/mo | API calls/comparison | Total calls/mo | Cost |
|------|---------------------|---------------------|----------------|------|
| Free | 5 | ~6 (2 cities x 3 APIs) | 30 | $0 |
| Pro ($9/mo) | 30 | ~9 (avg 3 cities x 3 APIs) | 270 | $0 |

At 1,000 users (500 free + 500 pro): ~150,000 API calls/month. All APIs are unlimited or have limits well above this threshold. With aggressive caching (geocode results: indefinite, Open-Meteo Historical: 24h, Data USA: 7 days), repeat comparisons of popular city pairs hit zero external APIs. **No paid API tier is ever required.**

---

## 4. Core User Flows

### 4.1 Scoring Algorithm — The Core Differentiator

The relocation score is a composite of three sub-scores, each 0–100. In the free tier, all three are equally weighted (33.3% each). In the Pro tier, users adjust weights via sliders (v2).

#### Climate Comfort Sub-Score (0–100)

Inputs (computed from 10 years of Open-Meteo Historical daily data):
- `sunny_days`: Days per year with sunshine duration > 6 hours
- `comfort_days`: Days per year where daily mean temperature is 55–85°F
- `extreme_heat_days`: Days per year where max temperature > 95°F
- `freezing_days`: Days per year where min temperature < 32°F
- `annual_precip_inches`: Total annual precipitation in inches

Formula:
```
sunshine_score    = min(sunny_days / 260, 1.0) * 30      # max 30 pts, 260+ sunny days = full marks
comfort_score     = min(comfort_days / 250, 1.0) * 35    # max 35 pts, 250+ comfortable days = full marks
extreme_penalty   = min(extreme_heat_days / 60, 1.0) * 15 # max -15 pts, 60+ extreme days = max penalty
freeze_penalty    = min(freezing_days / 120, 1.0) * 10    # max -10 pts, 120+ freezing days = max penalty
rain_penalty      = min(annual_precip_inches / 60, 1.0) * 10 # max -10 pts, 60+ inches = max penalty

climate_comfort = sunshine_score + comfort_score - extreme_penalty - freeze_penalty - rain_penalty
climate_comfort = clamp(climate_comfort, 0, 100)
```

#### Affordability Sub-Score (0–100)

Inputs (from Data USA):
- `median_income`: Median household income
- `median_property_value`: Median property value
- `poverty_rate`: Poverty rate (percentage)

Formula:
```
price_to_income   = median_property_value / median_income
ratio_score       = max(0, (8.0 - price_to_income) / 8.0) * 60   # max 60 pts, ratio < 8 is affordable
income_score      = min(median_income / 100000, 1.0) * 25         # max 25 pts, $100K+ = full marks
poverty_penalty   = min(poverty_rate / 25.0, 1.0) * 15            # max -15 pts, 25%+ poverty = max penalty

affordability = ratio_score + income_score - poverty_penalty
affordability = clamp(affordability, 0, 100)
```

#### Demographic Strength Sub-Score (0–100)

Inputs (from Data USA):
- `bachelors_pct`: Percentage of population with bachelor's degree or higher
- `population`: Total population
- `employment_diversity`: Number of distinct top-5 industry sectors (proxy for economic resilience)

Formula:
```
education_score   = min(bachelors_pct / 50.0, 1.0) * 40           # max 40 pts, 50%+ bachelors = full marks
pop_score         = min(population / 500000, 1.0) * 30             # max 30 pts, 500K+ population = full marks
diversity_score   = (employment_diversity / 5.0) * 30              # max 30 pts, 5 distinct sectors = full marks

demographic_strength = education_score + pop_score + diversity_score
demographic_strength = clamp(demographic_strength, 0, 100)
```

#### Composite Relocation Score

```
relocation_score = round(
  climate_comfort * weight_climate +
  affordability * weight_afford +
  demographic_strength * weight_demo
)
```

Free tier: `weight_climate = weight_afford = weight_demo = 0.333`
Pro tier (v2): user-adjustable sliders, must sum to 1.0.

The score formula is displayed on a "How We Score" page linked from every comparison dashboard. Transparency is the differentiator — users can see and understand why a city scored higher.

### Onboarding Flow (3 steps to value)

1. **User lands on `/`** — sees hero with two city search fields: "Your current city" and "Compare with." No signup wall, no configuration.
2. **User types two city names** — instant autocomplete from bundled US city list (client-side, zero latency). User selects from dropdown.
3. **User clicks "Compare" (or presses Enter)** — system geocodes both cities (from bundled list or Nominatim fallback), then fetches climate + demographics + current weather simultaneously. Skeleton loading state for 1–2 seconds. Full comparison dashboard with scores renders.

**Time to value: ~15 seconds.** Zero configuration. Zero signup.

### Flow 1: Quick Compare
1. User enters "San Francisco, CA" in the first field.
2. Client-side autocomplete instantly shows matching cities from bundled list. User selects "San Francisco, California."
3. User enters "Austin, TX" in the second field. Same instant autocomplete.
4. User clicks "Compare."
5. System: Coordinates already known from bundled list. Fetches Open-Meteo Historical (both cities), Open-Meteo Forecast (both cities), Data USA (both cities) in parallel.
6. Dashboard renders at `/compare`:
   - **Score header:** "Austin 76 vs San Francisco 68" with sub-score breakdown (Climate: 82 vs 61, Affordability: 71 vs 52, Demographics: 75 vs 91).
   - **Climate panel:** Monthly temperature comparison chart (line chart, overlaid). Rain days bar chart. Sunshine hours comparison. Extreme weather counts.
   - **Demographics panel:** Side-by-side table — population, median income, median property value, poverty rate, education.
   - **Right Now widget:** Live temperature and conditions at both cities.
7. Below dashboard: CTA — "Want to save this comparison or compare more cities? Create a free account."

### Flow 2: Share Comparison
1. User views a comparison dashboard.
2. Clicks "Share" button in the top-right corner.
3. System: Generates a URL slug from city names (e.g., `/compare/san-francisco-vs-austin`).
4. URL copied to clipboard. Toast: "Link copied! Anyone with this link can view the comparison."
5. Recipient opens link — sees the full comparison dashboard (no auth required to view shared comparisons).

---

## 5. Design System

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

Shadows:
  sm: 0 1px 2px 0 rgba(0, 0, 0, 0.05)
  md: 0 4px 6px -1px rgba(0, 0, 0, 0.1)
  lg: 0 10px 15px -3px rgba(0, 0, 0, 0.1)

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

The palette is warm and inviting — stone grays instead of zinc, cyan primary for geographic/trust vibes, orange accent for energy on CTAs. Light mode is default because the audience is mainstream consumers dreaming about relocation, not developers in dark terminals. Plus Jakarta Sans headings feel modern and premium; Inter body text ensures readability.

---

## 6. Routes

| Path | Page Name | Auth Required | Description |
|------|-----------|---------------|-------------|
| `/` | Landing / Home | No | Hero with two city search fields, popular comparisons grid below |
| `/compare` | Comparison Dashboard | No | Side-by-side city comparison with scores, climate, demographics |
| `/compare/:slug` | Shared Comparison | No | Shareable URL for a specific comparison (e.g., `austin-vs-denver`) |
| `/how-we-score` | Scoring Methodology | No | Full scoring formula with examples — transparency differentiator |
| `/explore` | Explore Cities | No | Browse popular comparison cards, trending city pairs |
| `/dashboard` | My Comparisons | Yes | Saved comparisons list, recent history, usage stats |
| `/settings` | Account Settings | Yes | Profile, plan, billing, preferences |

---

## 7. Pricing

### Free Tier — $0/month
- 5 comparisons per month
- 2 cities per comparison
- Climate data (monthly averages)
- Demographics data (Census highlights)
- Current weather at both cities
- Equal-weight composite scoring with visible sub-score breakdown
- Shareable comparison links
- Full access to scoring methodology page

**Who it's for:** Casually curious browsers who want a quick scored comparison. People in early-stage relocation thinking.

**Upgrade trigger:** User hits the 5-comparison limit, wants to compare 3+ cities at once, or wants to adjust preference weights (v2).

### Pro Tier — $9/month
- Unlimited comparisons
- Up to 4 cities per comparison
- Save unlimited comparisons to dashboard
- Priority data refresh (1-hour cache vs 24-hour)
- Access to all future Pro features (preference weighting, trend charts, PDF exports in v2)

**Who it's for:** People actively researching a move within the next 3–12 months. Remote workers optimizing location. Families comparing shortlisted cities.

Annual billing: $7/month ($84/year — 2 months free).

---

## 8. Key User Flows (Detailed)

### 8.1 First Visitor — First Comparison

1. User lands on `/`. Hero section: "Where should you move?" Two autocomplete search fields.
2. Types "Chicago" in "Your current city." Client-side autocomplete instantly shows "Chicago, Illinois." Selects it.
3. Types "Nashville" in "Compare with." Autocomplete instantly shows "Nashville, Tennessee." Selects it.
4. Clicks "Compare" button.
5. System: Coordinates from bundled list. Fetches Open-Meteo Historical, Open-Meteo Forecast, and Data USA for both cities in parallel.
6. Skeleton loading state: two columns of shimmer cards (1–2 seconds).
7. Dashboard renders:
   - Score banner: "Nashville 72 vs Chicago 61" with sub-scores — Climate: Nashville 78 vs Chicago 52, Affordability: Nashville 68 vs Chicago 64, Demographics: Chicago 67 vs Nashville 70.
   - Climate: Nashville averages 12°F warmer in winter, 15 more sunny days/year, 40% less snow.
   - Demographics: Nashville median income $59K vs Chicago $65K, but property value $310K vs $270K.
   - Right Now: Nashville 68°F Sunny vs Chicago 52°F Cloudy.
8. Below score banner: "How is this calculated?" link → `/how-we-score`.
9. User scrolls, sees "Popular Comparisons" section below: cards for "NYC vs Austin", "LA vs Denver", etc.
10. Bottom CTA: "Save this comparison — create a free account."

**Error state:** If a city isn't found in the bundled list and Nominatim returns no results, inline error below the field: "No cities found. Try including the state — e.g., 'Portland, OR'."

### 8.2 Returning User: Multi-City Comparison (Pro)

1. Logged-in Pro user opens `/dashboard`. Sees saved comparison "Austin vs Denver."
2. Clicks to re-open at `/compare`.
3. Adds a third city: types "Raleigh" in the "+Add City" field.
4. System fetches Raleigh data → third column appears. Scores: "Austin 76, Raleigh 72, Denver 69."
5. Each city column shows the three sub-score bars so the user can compare dimensions directly.

**Error state:** If Open-Meteo Historical fails for the newly added city, the third column shows climate section as "Data unavailable — retry" with a refresh icon. Demographics still display. Climate Comfort sub-score shows "N/A" and composite score is computed from the two available sub-scores only.

### 8.3 Exploring Popular Comparisons

1. User visits `/explore`.
2. Grid of comparison cards: each shows two city names, composite score for each, and the winning sub-score dimension.
3. Cards are sorted by popularity (most-viewed comparisons this month).
4. User clicks "NYC vs Austin" card.
5. Full comparison dashboard loads at `/compare/nyc-vs-austin`.
6. All data renders from cache (popular comparisons are pre-fetched hourly).
7. User clicks "Compare your own cities" → redirected to `/` with empty search fields.

**Error state:** If the explore page fails to load popular comparisons, show a fallback grid of 12 hardcoded popular US city pairs with static preview data.

---

## 9. Technical Constraints

### Performance Targets
- Landing page load: < 1.5 seconds (LCP)
- Comparison dashboard render after "Compare" click: < 3 seconds (including API fetches)
- Autocomplete suggestions appear: < 50ms (client-side bundled list, no network)
- Score recalculation: < 50ms (client-side only)

### Autocomplete Strategy

**Problem:** Nominatim's 1 req/sec global rate limit means 10 concurrent users typing autocomplete queries creates a 10-second queue. This is unacceptable for autocomplete UX.

**Solution:** Bundle a static JSON file of the top 500 US cities with pre-computed coordinates (name, state, latitude, longitude). This file is ~30KB gzipped and loaded on initial page load.

- **Autocomplete:** Client-side fuzzy search against the bundled list. Zero network requests. Instant results.
- **Geocoding on submit:** If the user's selected city is in the bundled list, use the bundled coordinates directly (no Nominatim call needed). If the user types a city NOT in the bundled list, fall back to Nominatim via the server proxy for geocoding on submit only (not on every keystroke).
- **Coverage:** The top 500 US cities by population cover 99%+ of relocation searches. The Nominatim fallback handles the long tail.

### Data Handling: Client-Side vs Server-Side
- **Client-side:** Score calculation (all three sub-scores + composite), chart rendering, comparison layout, autocomplete search against bundled city list. All data transformations happen in the browser after API data is fetched.
- **Server-side (Next.js API routes):** API proxying (to add caching headers and respect Nominatim's 1 req/sec limit for fallback geocoding), response caching (in-memory or edge cache), auth (Supabase), saved comparisons (Supabase).
- **Reason for server proxy:** Nominatim requires a consistent User-Agent header and 1 req/sec rate limiting. Proxying through our server lets us enforce rate limits globally and cache aggressively.

### Rate Limit Strategy
| API | Limit | Strategy |
|-----|-------|----------|
| Nominatim | 1 req/sec | Server-side queue with 1-second spacing. Used only as fallback for cities not in bundled list. Cache geocode results indefinitely (city coordinates never change). |
| Open-Meteo Historical | Unlimited (fair use) | Cache responses for 24 hours per city. Pre-fetch top 50 US cities on a daily cron. |
| Open-Meteo Forecast | Unlimited (fair use) | Cache responses for 1 hour per city. |
| Data USA | Unknown | Cache responses for 7 days (Census data updates annually). |

### Persistence Requirements
- **Supabase:** User accounts, saved comparisons (city pairs + timestamps), usage counters (comparisons this month per user).
- **localStorage:** Recent searches (last 5 city pairs) for non-authenticated quick access.
- **Server-side cache:** API response cache (in-memory or Vercel Edge Cache) for popular city data.

---

## 10. v1 vs v2 Scope

### v1 — Build This
- Landing page with two-city search (client-side autocomplete from bundled US city list)
- Comparison dashboard: composite score + three sub-scores + climate + demographics + current weather
- Scoring algorithm: Climate Comfort, Affordability, Demographic Strength — all formulas defined in Section 4.1
- "How We Score" page with full methodology and example calculations
- Climate data: monthly averages (temperature range, rain days, sunshine hours, extreme days)
- Demographics data: population, median income, median property value, poverty rate, education level
- Current weather widget (Open-Meteo Forecast)
- Equal-weight composite relocation score (0–100) with visible sub-score breakdown
- Shareable comparison URLs (`/compare/:slug`)
- Explore page with 12 popular hardcoded city pairs
- Email + password auth (Supabase)
- Free tier: 5 comparisons/month, 2 cities
- Pro tier: unlimited comparisons, up to 4 cities
- Mobile-responsive layout
- US cities only
- 4 APIs only: Open-Meteo Historical, Open-Meteo Forecast, Data USA, Nominatim (fallback)

### v2 — Deferred
- Preference weighting sliders (climate/affordability/demographics weights) for Pro users
- 80-year climate trend charts (decade-over-decade visualization)
- PDF export of comparisons
- International city support (add REST Countries + Nager.Date APIs)
- Saved comparisons dashboard with search/filter
- Pre-fetched popular comparisons (cron job, hourly refresh)
- Social sharing with OpenGraph preview cards
- "Suggest a city" recommendation engine based on stated preferences
- Team tier ($29/mo) with shared workspaces

**v1 ships when:** A user can enter two US cities and see a scored comparison with transparent sub-scores, climate data, and demographics in under 5 seconds, with working auth and usage limits.

**v2 begins when:** 50+ users have signed up and retention data shows which features are most requested.
