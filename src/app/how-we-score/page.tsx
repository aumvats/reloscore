import type { Metadata } from 'next';
import { Navbar } from '@/components/features/Navbar';
import { Card } from '@/components/ui/Card';
import Link from 'next/link';

export const metadata: Metadata = {
  title: 'How We Score',
  description: 'Transparent scoring methodology — see the exact formulas behind ReloScore\'s climate comfort, affordability, and demographic strength sub-scores.',
};

const SECTIONS = [
  {
    title: 'Climate Comfort Sub-Score',
    range: '0–100',
    source: 'Computed from 10 years of daily weather data via Open-Meteo.',
    formula: `sunshine_score    = min(sunny_days / 260, 1.0) × 30      # max 30 pts
comfort_score     = min(comfort_days / 250, 1.0) × 35    # max 35 pts
extreme_penalty   = min(extreme_heat_days / 60, 1.0) × 15 # max −15 pts
freeze_penalty    = min(freezing_days / 120, 1.0) × 10    # max −10 pts
rain_penalty      = min(annual_precip_inches / 60, 1.0) × 10 # max −10 pts

climate_comfort = sunshine + comfort − extreme − freeze − rain
climate_comfort = clamp(0, 100)`,
    notes: [
      { term: 'Sunny days', desc: 'Days/year with >6 hours sunshine' },
      { term: 'Comfort days', desc: 'Days where mean temp is 55–85°F' },
      { term: 'Extreme heat', desc: 'Days where max >95°F' },
      { term: 'Freezing', desc: 'Days where min <32°F' },
      { term: 'Precipitation', desc: 'Total annual inches' },
    ],
  },
  {
    title: 'Affordability Sub-Score',
    range: '0–100',
    source: 'Computed from US Census data via Data USA.',
    formula: `price_to_income   = median_property_value / median_income
ratio_score       = max(0, (8.0 − ratio) / 8.0) × 60   # max 60 pts
income_score      = min(median_income / 100000, 1.0) × 25 # max 25 pts
poverty_penalty   = min(poverty_rate / 25.0, 1.0) × 15    # max −15 pts

affordability = ratio_score + income_score − poverty_penalty
affordability = clamp(0, 100)`,
    notes: [
      { term: 'Ratio ≤ 3.0', desc: 'Very affordable — most of 60 pts' },
      { term: 'Ratio ≥ 8.0', desc: '0 pts from ratio component' },
      { term: 'Income $100K+', desc: 'Full 25 pts' },
    ],
  },
  {
    title: 'Demographic Strength Sub-Score',
    range: '0–100',
    source: 'Computed from US Census data via Data USA.',
    formula: `education_score   = min(bachelors_pct / 50.0, 1.0) × 40   # max 40 pts
pop_score         = min(population / 500000, 1.0) × 30     # max 30 pts
diversity_score   = min(employment_diversity / 5.0, 1.0) × 30 # max 30 pts

demographic_strength = education + population + diversity
demographic_strength = clamp(0, 100)`,
    notes: [
      { term: 'Education', desc: "% with bachelor's degree or higher (50%+ = full marks)" },
      { term: 'Population', desc: 'City population (500K+ = full marks)' },
      { term: 'Employment diversity', desc: 'Count of distinct top-5 industry sectors' },
    ],
  },
];

export default function HowWeScorePage() {
  return (
    <>
      <Navbar />
      <main className="max-w-3xl mx-auto px-4 py-16">
        <div className="animate-fade-in-up">
          <h1 className="font-heading font-bold text-3xl mb-3">How We Score</h1>
          <p className="text-text-secondary mb-12 max-w-2xl">
            ReloScore&apos;s composite relocation score (0–100) is built from three transparent sub-scores,
            each weighted equally at 33.3%. Here&apos;s the exact math.
          </p>
        </div>

        <div className="space-y-8">
          {SECTIONS.map((section, idx) => (
            <Card
              key={section.title}
              className="animate-fade-in-up"
              style={{ animationDelay: `${(idx + 1) * 80}ms` }}
            >
              <div className="flex items-baseline justify-between mb-1">
                <h2 className="font-heading font-semibold text-lg text-primary">
                  {section.title}
                </h2>
                <span className="text-xs text-text-secondary font-mono">{section.range}</span>
              </div>
              <p className="text-text-secondary text-sm mb-4">
                {section.source}
              </p>
              <div className="bg-bg rounded-lg p-4 font-mono text-[13px] leading-relaxed text-text-primary overflow-x-auto mb-4">
                <pre>{section.formula}</pre>
              </div>
              <div className="text-sm text-text-secondary space-y-1.5">
                {section.notes.map((note) => (
                  <p key={note.term}>
                    <strong className="text-text-primary">{note.term}:</strong> {note.desc}
                  </p>
                ))}
              </div>
            </Card>
          ))}

          {/* Composite */}
          <Card
            className="animate-fade-in-up"
            style={{ animationDelay: `${4 * 80}ms` }}
          >
            <h2 className="font-heading font-semibold text-lg text-primary mb-4">
              Composite Relocation Score
            </h2>
            <div className="bg-bg rounded-lg p-4 font-mono text-[13px] leading-relaxed text-text-primary overflow-x-auto mb-4">
              <pre>{`relocation_score = round(
  climate_comfort × 0.333 +
  affordability × 0.333 +
  demographic_strength × 0.333
)`}</pre>
            </div>
            <p className="text-sm text-text-secondary">
              All three sub-scores are equally weighted. If a sub-score is unavailable (data fetch failed),
              the remaining scores are re-weighted proportionally.
            </p>
          </Card>
        </div>

        <div className="text-center mt-12">
          <Link
            href="/"
            className="inline-flex items-center gap-1 text-primary font-medium hover:text-primary-dark transition-colors duration-fast"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
            Back to compare cities
          </Link>
        </div>
      </main>
    </>
  );
}
