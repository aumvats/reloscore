'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { CitySearch } from './CitySearch';
import { Button } from '@/components/ui/Button';
import type { City } from '@/types';
import { cityToSlug } from '@/lib/utils';

export function CompareForm() {
  const router = useRouter();
  const [city1, setCity1] = useState<City | null>(null);
  const [city2, setCity2] = useState<City | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleCompare = () => {
    if (!city1 || !city2) {
      setError('Please select two cities to compare.');
      return;
    }
    if (city1.name === city2.name && city1.state === city2.state) {
      setError('Please select two different cities.');
      return;
    }
    setError(null);
    const slug = `${cityToSlug(city1)}-vs-${cityToSlug(city2)}`;
    router.push(`/compare/${slug}`);
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row gap-3 items-stretch">
        <CitySearch
          placeholder="Your current city..."
          value={city1}
          onChange={setCity1}
          className="flex-1"
        />
        <span className="hidden sm:flex items-center text-text-secondary/60 font-heading font-bold text-xs uppercase tracking-wider">
          vs
        </span>
        <CitySearch
          placeholder="Compare with..."
          value={city2}
          onChange={setCity2}
          className="flex-1"
        />
      </div>
      {error && <p className="text-error text-sm animate-fade-in">{error}</p>}
      <Button
        onClick={handleCompare}
        variant="accent"
        size="lg"
        className="w-full sm:w-auto"
        disabled={!city1 || !city2}
      >
        Compare Cities
      </Button>
    </div>
  );
}
