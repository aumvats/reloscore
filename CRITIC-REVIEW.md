# Critic Review — ReloScore

## Score Summary
| Dimension        | Score | Notes |
|-----------------|-------|-------|
| Market          | 7/10  | Real buyer, real pain, realistic price — but free competitors are strong |
| Differentiation | 5/10  | Heavy portfolio overlap (ClimateDrift, ZipScope) and crowded free-tool market |
| Product Flow    | 8/10  | 3 steps to value, ~15 seconds, zero signup — excellent |
| Technical       | 9/10  | All 6 APIs verified in catalog, no auth needed, generous limits |
| Design          | 7/10  | Warm light palette is intentional and audience-appropriate |
| **TOTAL**       | **36/50** | |

## Detailed Findings

### Market (7/10)

The buyer is real. Remote workers, young families, and pre-retirees actively researching relocation are an identifiable, reachable segment. The 3–6 month research period gives $27–54 lifetime value at $9/mo, which is realistic.

The problem: these buyers already have free tools. BestPlaces.net does side-by-side city comparisons with climate, demographics, cost of living, crime, and schools — free. AreaVibes has free livability scores. Niche.com grades cities for free. NomadList is $99 one-time, not recurring. The spec cites "14 browser tabs" as the pain, but BestPlaces already consolidates most of this into one page.

Would someone pay $9/mo when BestPlaces.net exists? Maybe — if the visualizations and scoring are genuinely better. But the spec doesn't acknowledge these specific competitors at all, which means the differentiation strategy is blind to the actual competitive landscape.

Distribution channel is clear: SEO for "compare cities to live" and related queries. That's a realistic channel.

### Differentiation (5/10)

**Portfolio overlap is the biggest concern.**

- **ClimateDrift** (live in portfolio): "turns 80 years of granular historical weather data into instant, location-specific climate trend reports." ReloScore's headline is "Compare cities side by side with 80 years of climate data." Same API (Open-Meteo Historical), same "80 years" pitch, same value proposition angle. ClimateDrift does single-location trends; ReloScore puts two side by side. That's a UX difference, not a mechanism difference.
- **ZipScope** (live in portfolio): "turns raw US Census data into polished, exportable demographic reports for real estate agents." ReloScore uses the same Data USA / Census pipeline for its demographics panel. Different audience (relocators vs agents), but same underlying data and display.
- **BuildCast, SolarCast, GoldenHour, SkyRoute, CallSheet** all use Open-Meteo + Nominatim. The factory is saturated with weather+geocoding products.

Against external competitors: BestPlaces.net, Niche.com, AreaVibes, and NomadList all serve the same "compare cities for relocation" use case. The spec doesn't mention any of them. The "relocation score" is the claimed differentiator, but it's never defined (see Issues).

The unique angle — a composite score combining climate + demographics — exists but is not sharp enough. It's a dashboard that mashes together data already available in existing portfolio projects and free external tools.

### Product Flow (8/10)

Onboarding steps to value: **3**

1. Land on page (two search fields visible immediately)
2. Type two city names (autocomplete via Nominatim)
3. Click "Compare"

This is clean. Zero signup wall. ~15 seconds to a full comparison. The skeleton loading state is specified. Error states for geocoding failures are handled. The "Right Now" weather widget adds emotional immediacy.

One step from a 9: the autocomplete depends on Nominatim at 1 req/sec through a server proxy. Under load, this could feel sluggish. The spec handles this with debouncing (300ms) but doesn't address what happens if the proxy queue backs up with multiple concurrent users.

### Technical Feasibility (9/10)

All APIs verified against API-CATALOG.md:

| API | In Catalog | Auth Match | Rate Limit Match | Status |
|-----|-----------|------------|-----------------|--------|
| Open-Meteo Historical | ✅ | ✅ None | ✅ Unlimited (fair use) | VERIFIED |
| Open-Meteo Forecast | ✅ | ✅ None | ✅ Unlimited (fair use) | VERIFIED |
| Data USA | ✅ | ✅ None | ✅ Unknown | VERIFIED |
| Nominatim | ✅ | ✅ None | ✅ 1 req/sec | VERIFIED |
| REST Countries | ✅ | ✅ None | ✅ Unknown | VERIFIED |
| Nager.Date | ✅ | ✅ None | ✅ Unknown | VERIFIED |

Caching strategy is well-designed: Nominatim indefinite (coordinates don't change), Open-Meteo Historical 24h, Data USA 7 days, REST Countries/Nager.Date 30 days. The server-side proxy for Nominatim rate limiting is correct.

Only dock: REST Countries and Nager.Date contribute almost zero value in v1 (US-only). The spec acknowledges this ("In v1, always US = same count") but still lists them as integrations. This is unnecessary complexity.

### Design Coherence (7/10)

The palette is deliberate and audience-matched:
- Warm stone grays (#FAFAF9 bg, #D6D3D1 border) instead of cold zinc — right for mainstream consumers
- Cyan primary (#0891B2) signals geography/trust — appropriate for a location tool
- Orange accent (#EA580C) for CTAs — high contrast, energetic
- Light mode default is correct for this audience (not developers)
- Plus Jakarta Sans headings + Inter body — modern, readable, nothing revolutionary

This is a solid, intentional system. It avoids the "dark + purple + Inter" trap. It won't win design awards but it communicates "trustworthy consumer tool" correctly.

## Issues to Address

1. **Define the scoring algorithm.** The "relocation score" is the core differentiator and it's completely undefined. What dimensions are weighted? How is 0–100 computed? What are the sub-scores? Without this, the product's unique value is a black box. This must be specified before build.

2. **Sharpen differentiation against ClimateDrift and ZipScope.** The spec pitches "80 years of climate data" — the exact same pitch as ClimateDrift. Either (a) explicitly position ReloScore as the comparison layer on top of ClimateDrift's data engine (shared backend?), or (b) de-emphasize the climate history angle and lead with the composite scoring as the headline.

3. **Acknowledge and differentiate against BestPlaces.net, Niche.com, and AreaVibes.** These free tools already do city-vs-city comparison. The spec must articulate what ReloScore does that they don't. The 80-year trend data could be that angle, but it's deferred to v2.

4. **Cut REST Countries and Nager.Date from v1.** They contribute near-zero value for US-only comparisons. Removing them reduces API surface and build complexity.

5. **Address Nominatim autocomplete under concurrent load.** At 1 req/sec global, 10 users typing simultaneously means a 10-second queue. The spec needs a fallback — either client-side US city list for autocomplete with Nominatim only for geocoding on submit, or OpenCage/Geoapify as a higher-rate alternative.

## Verdict Rationale

ReloScore has a real buyer, clean onboarding, and flawless technical feasibility. But differentiation is the weak link: it overlaps heavily with two existing portfolio products (ClimateDrift for climate, ZipScope for demographics), and the free competitive landscape (BestPlaces.net, Niche.com) is stronger than the spec acknowledges. The core differentiator — the relocation score — is not defined anywhere in the spec. These are fixable problems. Define the scoring algorithm, sharpen the positioning against both internal and external competition, and trim the v1 scope to what actually matters. A rewrite focused on differentiation and the scoring formula would elevate this to a PROCEED.

VERDICT: REWRITE