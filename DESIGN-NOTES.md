# Design Notes — ReloScore

## Design System Applied
- Color tokens: ✅ All match spec exactly (#0891B2 primary, #FAFAF9 bg, #EA580C accent, etc.)
- Typography: ✅ Plus Jakarta Sans headings, Inter body, 15px body size, 1.6 line-height
- Spacing: ✅ 4px base unit, consistent padding/gap multiples
- Border radii: ✅ sm/4px, md/8px, lg/12px, full/9999px
- Shadows: ✅ sm/md/lg match spec
- Animations: ✅ fast 120ms, normal 200ms, slow 350ms, all ease-out

## Design Tokens Added Beyond Spec
- `--color-primary-dark: #0E7490` — for hover states on primary buttons
- `--color-accent-dark: #C2410C` — for hover states on accent buttons
- `--font-mono` — for code blocks on the How We Score page
- Custom animation keyframes: fade-in, fade-in-up, scale-in, slide-up, shimmer

## Changes Made

### Foundation (globals.css)
1. **globals.css** — Added body font-size (15px) and line-height (1.6) per spec. Added mono font token. Added animation keyframes for entrance animations (fade-in, fade-in-up, scale-in, slide-up, shimmer). Added stagger delay utilities. Added global ease-out timing for interactive elements. Added smooth scrolling.

### UI Components
2. **Button.tsx** — Added active:scale-[0.97] press feedback. Changed from transition-colors to transition-all. Added shadow-sm and hover:shadow-md on primary/accent variants. Added hover to darker shade instead of opacity.
3. **Card.tsx** — Added transition-shadow for smooth hover effects across all card usages.
4. **Skeleton.tsx** — Replaced animate-pulse with gradient shimmer animation (smoother, more premium feel).
5. **ScoreBar.tsx** — Added scale-in animation on the filled bar. Changed bg-border/30 to bg-border/20 for subtler track.
6. **Navbar.tsx** — Added mobile hamburger menu (sm:hidden). Added backdrop-blur-sm for glass effect. Made navbar sticky. Added proper mobile menu with animated expand/collapse.

### Landing Page
7. **page.tsx (/)** — Added staggered entrance animations on hero text and form. Increased vertical padding for breathing room. Moved Popular Comparisons into a bg-surface section with description. Updated CTA section arrow to inline SVG.
8. **CompareForm.tsx** — Changed Compare button to accent variant (orange CTA). Made "vs" text more subtle.
9. **PopularComparisons.tsx** — Added bottom border separator with "winner" text. Added hover arrow animation. Added min-w-0 and truncate for long city names. Added tabular-nums on scores.
10. **CitySearch.tsx** — Improved focus ring (ring-primary/50 + border-primary). Added animate-fade-in on dropdown. Refined placeholder opacity.

### Comparison Dashboard
11. **ScoreHeader.tsx** — Increased score size to text-6xl/text-7xl. Added animate-scale-in on scores. Made "vs" text more subtle.
12. **SubScoreBreakdown.tsx** — Added icon indicators for each sub-score. Added staggered entrance animation. Changed grid from md:grid-cols-2 to md:grid-cols-3.
13. **WeatherWidget.tsx** — Added staggered entrance animation. Improved temperature display with separated °F. Added tabular-nums throughout.
14. **ClimatePanel.tsx** — Added subtitle descriptions for charts. Styled Recharts tooltips with spec colors. Improved axis styling (removed unnecessary lines). Added staggered animation on climate stat cards. Added border separator on annual precip row.
15. **DemographicsPanel.tsx** — Added subtitle description. Styled table headers as uppercase tracking-wider. Added hover:bg-bg/50 on table rows. Added tabular-nums on values. Improved industries section with uppercase heading and structured list.
16. **ComparisonDashboard.tsx** — Increased section spacing to space-y-10.

### Other Pages
17. **explore/page.tsx** — Added entrance animation. Improved spacing.
18. **how-we-score/page.tsx** — Refactored to data-driven sections. Added staggered entrance animations. Added range badge. Improved code block font-size (13px). Replaced ← with SVG arrow icon.
19. **auth/login/page.tsx** — Added subtitle "Welcome back to ReloScore". Added entrance animation. Improved label spacing.
20. **auth/signup/page.tsx** — Added subtitle "Start comparing cities in seconds". Added entrance animation. Improved label spacing.
21. **dashboard/page.tsx** — Added visual progress bar for usage counter. Added staggered entrance on comparison cards. Added hover arrow animation. Improved empty state messaging.
22. **settings/page.tsx** — Added row dividers in profile card. Added tabular-nums on stats. Added staggered entrance.

## Responsive Status
| Page | Desktop | Mobile (390px) |
|------|---------|----------------|
| `/` | ✅ | ✅ |
| `/compare` | ✅ | ✅ |
| `/compare/[slug]` | ✅ | ✅ |
| `/explore` | ✅ | ✅ |
| `/how-we-score` | ✅ | ✅ code blocks scroll horizontally |
| `/auth/login` | ✅ | ✅ |
| `/auth/signup` | ✅ | ✅ |
| `/dashboard` | ✅ | ✅ |
| `/settings` | ✅ | ✅ |

## Microinteractions Added
- **Page load:** Staggered fade-in-up reveals on hero, how-it-works steps, and card grids
- **Hover states:** All buttons scale-down on active press (0.97x). Shadow lift on primary/accent buttons. Arrow slides on card hover (popular comparisons, dashboard). Table rows highlight on hover.
- **Score animations:** Composite scores scale-in from 92%. Score bars animate width from left origin.
- **Skeleton shimmer:** Gradient-based shimmer (left-to-right sweep) replaces simple pulse.
- **Navbar:** Sticky with backdrop-blur. Mobile menu animates open/close via max-height transition.
- **Dropdowns:** City search dropdown fades in. Focus ring transitions smoothly.
- **Cards:** Shadow transitions on hover. Border opacity changes.
- **Error/success:** Error messages fade in.

## Build Status
- After design pass: ✅ PASS
