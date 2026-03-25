'use client';

import { use, useMemo, Suspense } from 'react';
import { Navbar } from '@/components/features/Navbar';
import { ComparisonDashboard } from '@/components/features/ComparisonDashboard';
import { ComparisonSkeleton } from '@/components/features/ComparisonSkeleton';
import { slugToCityNames } from '@/lib/utils';
import citiesData from '@/data/cities.json';
import type { City } from '@/types';
import Link from 'next/link';
import { Button } from '@/components/ui/Button';

const cities = citiesData as City[];

const stateMap: Record<string, string> = {
  AL: 'Alabama', AK: 'Alaska', AZ: 'Arizona', AR: 'Arkansas', CA: 'California',
  CO: 'Colorado', CT: 'Connecticut', DE: 'Delaware', FL: 'Florida', GA: 'Georgia',
  HI: 'Hawaii', ID: 'Idaho', IL: 'Illinois', IN: 'Indiana', IA: 'Iowa',
  KS: 'Kansas', KY: 'Kentucky', LA: 'Louisiana', ME: 'Maine', MD: 'Maryland',
  MA: 'Massachusetts', MI: 'Michigan', MN: 'Minnesota', MS: 'Mississippi', MO: 'Missouri',
  MT: 'Montana', NE: 'Nebraska', NV: 'Nevada', NH: 'New Hampshire', NJ: 'New Jersey',
  NM: 'New Mexico', NY: 'New York', NC: 'North Carolina', ND: 'North Dakota', OH: 'Ohio',
  OK: 'Oklahoma', OR: 'Oregon', PA: 'Pennsylvania', RI: 'Rhode Island', SC: 'South Carolina',
  SD: 'South Dakota', TN: 'Tennessee', TX: 'Texas', UT: 'Utah', VT: 'Vermont',
  VA: 'Virginia', WA: 'Washington', WV: 'West Virginia', WI: 'Wisconsin', WY: 'Wyoming',
  DC: 'District of Columbia',
};

function findCity(name: string, stateAbbr: string): City | null {
  const lower = name.toLowerCase();
  const stateUpper = stateAbbr.toUpperCase();
  const fullState = stateMap[stateUpper] || stateAbbr;

  return (
    cities.find(
      (c) => c.name.toLowerCase() === lower && c.state.toLowerCase() === fullState.toLowerCase()
    ) ||
    cities.find((c) => c.name.toLowerCase() === lower) ||
    null
  );
}

function SlugContent({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = use(params);

  const resolvedCities = useMemo(() => {
    const parsed = slugToCityNames(slug);
    return parsed
      .map((p) => findCity(p.name, p.state))
      .filter((c): c is City => c !== null);
  }, [slug]);

  if (resolvedCities.length < 2) {
    return (
      <main className="max-w-6xl mx-auto px-4 py-20 text-center animate-fade-in">
        <h1 className="font-heading font-bold text-2xl mb-3">Comparison Not Found</h1>
        <p className="text-text-secondary mb-6">
          We couldn&apos;t resolve the cities from this URL.
        </p>
        <Link href="/">
          <Button>Compare Cities</Button>
        </Link>
      </main>
    );
  }

  return (
    <main className="max-w-6xl mx-auto px-4 py-10">
      <ComparisonDashboard cities={resolvedCities} />
    </main>
  );
}

export default function CompareSlugPage({ params }: { params: Promise<{ slug: string }> }) {
  return (
    <>
      <Navbar />
      <Suspense fallback={<div className="max-w-6xl mx-auto px-4 py-8"><ComparisonSkeleton /></div>}>
        <SlugContent params={params} />
      </Suspense>
    </>
  );
}
