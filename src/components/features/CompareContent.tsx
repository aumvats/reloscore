'use client';

import { useSearchParams } from 'next/navigation';
import { useMemo } from 'react';
import { ComparisonDashboard } from '@/components/features/ComparisonDashboard';
import { ComparisonSkeleton } from '@/components/features/ComparisonSkeleton';
import { CompareForm } from '@/components/features/CompareForm';
import citiesData from '@/data/cities.json';
import type { City } from '@/types';

const cities = citiesData as City[];

function findCityByParam(param: string): City | null {
  const lower = param.toLowerCase().replace(/-/g, ' ');
  return cities.find((c) => `${c.name} ${c.state}`.toLowerCase().replace(/,/g, '') === lower) ||
    cities.find((c) => c.name.toLowerCase() === lower) ||
    null;
}

export function CompareContent() {
  const searchParams = useSearchParams();
  const c1 = searchParams.get('c1');
  const c2 = searchParams.get('c2');

  const resolvedCities = useMemo(() => {
    const result: City[] = [];
    if (c1) { const city = findCityByParam(c1); if (city) result.push(city); }
    if (c2) { const city = findCityByParam(c2); if (city) result.push(city); }
    return result;
  }, [c1, c2]);

  if (resolvedCities.length < 2) {
    return (
      <div className="max-w-4xl mx-auto py-20 text-center animate-fade-in-up">
        <h1 className="font-heading font-bold text-2xl mb-3">Compare Cities</h1>
        <p className="text-text-secondary mb-8">
          Select two cities to see a scored comparison.
        </p>
        <div className="max-w-xl mx-auto">
          <CompareForm />
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto py-10">
      <ComparisonDashboard cities={resolvedCities} />
    </div>
  );
}

export { ComparisonSkeleton };
