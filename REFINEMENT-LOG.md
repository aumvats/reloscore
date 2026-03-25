# Refinement Log — ReloScore

## Critic Issues Addressed

### Issue 1: Define the scoring algorithm
**What changed:** Added Section 4.1 "Scoring Algorithm — The Core Differentiator" with complete, implementable formulas for all three sub-scores (Climate Comfort, Affordability, Demographic Strength) and the composite score. Each sub-score has named inputs, a formula with specific constants and weights, and a 0–100 output range. Added a `/how-we-score` route for public methodology transparency.
**Why:** The Critic correctly identified that the relocation score — the product's claimed differentiator — was a black box. Without a defined formula, the builder can't implement it and the product has no real differentiation. The formulas are now concrete enough to implement in client-side JavaScript with the data already provided by Open-Meteo and Data USA.

### Issue 2: Sharpen differentiation against ClimateDrift and ZipScope
**What changed:** Rewrote Section 1 (Product Overview) to explicitly position ReloScore as "the decision layer" on top of the same data pipelines used by ClimateDrift and ZipScope. De-emphasized the "80 years of climate data" headline (that was ClimateDrift's exact pitch). The new tagline leads with "transparent, quantified scoring algorithm" instead. Section 1 now states: "It synthesizes both into a head-to-head comparison score for consumers making relocation decisions" — making the relationship explicit rather than pretending overlap doesn't exist. Changed historical data fetch from "80+ years" to "last 10 years" since that's sufficient for the scoring algorithm and avoids the ClimateDrift pitch overlap.
**Why:** The Critic scored Differentiation 5/10 specifically because of the identical "80 years of climate data" pitch. By leading with the scoring algorithm and positioning ReloScore as a decision tool (not a data tool), the product occupies a distinct slot in the portfolio.

### Issue 3: Acknowledge and differentiate against BestPlaces.net, Niche.com, and AreaVibes
**What changed:** Section 1 now explicitly names BestPlaces.net, Niche.com, and AreaVibes as competitors and articulates what ReloScore does differently: (a) BestPlaces shows data but doesn't score or rank, (b) Niche uses opaque letter grades with undisclosed methodology, (c) AreaVibes doesn't support head-to-head comparison with adjustable priorities. Each persona in Section 2 now includes a "Why ReloScore over [competitor]" line that explains the specific advantage for that user type. The `/how-we-score` transparency page is the structural differentiator — no competitor shows their formula.
**Why:** The Critic flagged that the spec was "blind to the actual competitive landscape." Naming competitors and articulating specific advantages forces the product to justify its existence against free alternatives, rather than pretending they don't exist.

### Issue 4: Cut REST Countries and Nager.Date from v1
**What changed:** Removed REST Countries (Section 3.5) and Nager.Date (Section 3.6) entirely from the API Integrations section. Updated the API cost analysis table to reflect 3 APIs per city instead of 4. Updated Section 10's v1 scope to list "4 APIs only: Open-Meteo Historical, Open-Meteo Forecast, Data USA, Nominatim (fallback)." Moved REST Countries and Nager.Date to v2 under "International city support." Removed the rate limit entries for both APIs from the Rate Limit Strategy table.
**Why:** The Critic correctly noted these APIs contribute near-zero value for US-only v1. REST Countries would only display a US flag and timezone (hardcodable). Nager.Date would show the same holiday count for both cities (both US). Cutting them reduces API surface, build complexity, and failure modes.

### Issue 5: Address Nominatim autocomplete under concurrent load
**What changed:** Added "Autocomplete Strategy" subsection to Section 9 (Technical Constraints). Solution: bundle a static JSON file of the top 500 US cities with pre-computed coordinates (~30KB gzipped). Autocomplete runs entirely client-side with zero network requests. Nominatim is demoted to a fallback geocoder for the rare case of cities outside the top 500, called only on submit (not on every keystroke). Updated Section 3.4 (Nominatim) to reflect this new role. Updated autocomplete performance target from "<400ms" to "<50ms." Updated the onboarding flow and Flow 1 to describe client-side autocomplete.
**Why:** The Critic identified that at 1 req/sec global, 10 concurrent users typing autocomplete queries would create a 10-second queue — fatal for UX. A bundled city list eliminates the bottleneck entirely. The top 500 US cities cover 99%+ of relocation searches, making Nominatim a rare fallback rather than a critical path dependency.

## API Changes

- **REST Countries** — removed from v1. Moved to v2 for international support. Critic explicitly requested removal (Issue 4).
- **Nager.Date** — removed from v1. Moved to v2 for international support. Critic explicitly requested removal (Issue 4).
- **Nominatim** — role changed from primary autocomplete driver to fallback geocoder. Still used, but no longer on the critical path for autocomplete. Critic requested a fallback strategy (Issue 5); the bundled city list makes Nominatim a fallback rather than primary.

No new APIs were added. All remaining APIs (Open-Meteo Historical, Open-Meteo Forecast, Data USA, Nominatim) are verified in API-CATALOG.md.

## Post-Refinement Self-Scores

| Dimension        | Score | Rationale |
|-----------------|-------|-----------|
| Market          | 7/10  | Same buyer, same pain, same price point. Competitive acknowledgment is now explicit but the free-tool landscape is still formidable. ReloScore must execute on the transparency/scoring angle to justify paying. |
| Differentiation | 7/10  | Up from 5. Portfolio overlap is now explicitly acknowledged and positioned (decision layer vs data layer). External competitors are named with specific differentiators. The transparent scoring formula is a real, defensible angle. Still not a 9 because the data inputs are ultimately the same public APIs anyone can access. |
| Product Flow    | 8/10  | Unchanged. 3 steps to value, ~15 seconds, zero signup. Autocomplete is now instant (client-side) instead of network-dependent. Slight improvement in perceived speed. |
| Technical       | 9/10  | Up slightly. Reduced from 6 APIs to 4, eliminating unnecessary complexity. Autocomplete bottleneck is solved. All remaining APIs verified in catalog with auth and rate limits documented. Scoring algorithm is fully specified and implementable client-side. |
| Design          | 7/10  | Unchanged. Warm palette is intentional and audience-appropriate. No design changes were needed per Critic feedback. |
| **TOTAL**       | **38/50** | Net +2 from Critic's 36/50. Differentiation improved meaningfully. Technical improved marginally via scope reduction. Market and Design unchanged — correctly so, as the Critic didn't flag design and the market reality hasn't changed. |
