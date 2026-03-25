# Optimizer Notes — ReloScore

## Performance
- Images optimized: N/A (no images in app — icon-only via SVGs)
- Dynamic imports added: 0 (Recharts already dynamically imported by builder)
- Server Components converted: 1 (`PopularComparisons` — removed unnecessary `'use client'`)
- Font optimization: ✅ (Plus Jakarta Sans + Inter via `next/font/google`)
- Bundle: Recharts SSR-disabled via `next/dynamic`, Fuse.js client-side only

## SEO
- Root metadata: ✅ (title template, description, keywords, OG, Twitter)
- Per-page titles: ✅ (`/explore`, `/how-we-score`, `/compare` — server component pages have metadata exports)
- OG tags: ✅ (title, description, type, siteName)
- Sitemap: ✅ (`src/app/sitemap.ts` — 4 public routes)
- Robots: ✅ (`src/app/robots.ts` — allows `/`, disallows `/api/`, `/auth/`, `/dashboard`, `/settings`)

## Accessibility
- Semantic HTML: ✅ (`<nav>`, `<main>`, `<section>`, `<table>` used throughout)
- ARIA labels: ✅ (mobile menu toggle has `aria-label`; CitySearch now has `role="combobox"`, `aria-expanded`, `aria-autocomplete`, `role="listbox"`, `role="option"`, `aria-selected`)
- Keyboard nav: ✅ (CitySearch supports ArrowUp/Down/Enter/Escape; focus-visible rings on all buttons)
- Color contrast: ✅ (spec colors verified — `#1C1917` on `#FAFAF9` = 16.5:1 ratio)

## Error Handling
- Global error boundary: ✅ (`src/app/error.tsx` — "Something went wrong" + Try again)
- 404 page: ✅ (`src/app/not-found.tsx` — branded 404 with Go home link)
- Loading UI: ✅ (`src/app/loading.tsx` — spinner with "Loading..." text)
- API fallbacks: ✅ (climate/demographics panels show "data unavailable" messages; WeatherWidget hides gracefully)

## Deployment Ready
- .env.example complete: ✅ (3 vars with descriptions)
- README exists: ✅ (project name, description, setup instructions, env vars, tech stack, spec link)
- Build passes: ✅

## Bug Fixes (from code review agents)
- Fixed broken dashboard slug generation: was using raw string replacement producing full state names; switched to `nameStateToSlug()` utility for consistent abbreviation-based slugs
- Fixed division-by-zero in `DemographicsPanel` Income-to-Home Ratio when `median_income` is 0
- Fixed missing `<Suspense>` boundary in `compare/[slug]/page.tsx` — extracted `SlugContent` component using `use(params)` and wrapped in Suspense with skeleton fallback
- Fixed formula mismatch on How We Score page — `diversity_score` display was missing `min(..., 1.0)` cap that the actual scoring code applies

## Code Cleanup
- Removed 16 stale QA comments across 10 files
- Deleted unused `src/stores/comparison.ts` (Zustand store never imported anywhere)
- Removed unused `getScoreBgColor` export from `utils.ts`
- Deduplicated `cityToSlug` to delegate to `nameStateToSlug`
- Extracted `CompareContent` to separate client component so `/compare/page.tsx` can be a server component with metadata export

## Build Output
- Total pages: 17 (12 static, 5 dynamic)
- Build time: ~2.3s (Turbopack)
- Warnings: 1 (middleware deprecation — cosmetic, Next.js 16 migration notice)
