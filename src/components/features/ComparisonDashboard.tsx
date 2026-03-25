'use client';

import { useEffect, useState, useCallback } from 'react';
import type { City, CityData, ClimateInputs, DemographicsInputs, ForecastData } from '@/types';
import { fetchClimateData } from '@/lib/api/climate';
import { fetchForecast } from '@/lib/api/forecast';
import { fetchDemographics } from '@/lib/api/demographics';
import { computeClimateScore, computeAffordabilityScore, computeDemographicScore, computeComposite } from '@/lib/scoring';
import { ScoreHeader } from './ScoreHeader';
import { SubScoreBreakdown } from './SubScoreBreakdown';
import { WeatherWidget } from './WeatherWidget';
import { ClimatePanel } from './ClimatePanel';
import { DemographicsPanel } from './DemographicsPanel';
import { ComparisonSkeleton } from './ComparisonSkeleton';
import { ShareButton } from './ShareButton';
import { comparisonSlug } from '@/lib/utils';
import { Button } from '@/components/ui/Button';
import Link from 'next/link';

interface ComparisonDashboardProps {
  cities: City[];
}

function buildCityData(
  city: City,
  climate: ClimateInputs | null,
  demographics: DemographicsInputs | null,
  forecast: ForecastData | null
): CityData {
  const climateScore = climate ? computeClimateScore(climate) : null;
  const affordabilityScore = demographics ? computeAffordabilityScore(demographics) : null;
  const demographicScore = demographics ? computeDemographicScore(demographics) : null;
  const scores = { climate: climateScore, affordability: affordabilityScore, demographics: demographicScore };
  const composite = computeComposite(scores);
  return { city, climate, demographics, forecast, scores, composite };
}

export function ComparisonDashboard({ cities }: ComparisonDashboardProps) {
  const [cityData, setCityData] = useState<CityData[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchAllData = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const results = await Promise.all(
        cities.map(async (city) => {
          const [climate, forecast, demographics] = await Promise.all([
            fetchClimateData(city.lat, city.lng),
            fetchForecast(city.lat, city.lng),
            fetchDemographics(city.name, city.state),
          ]);
          return buildCityData(city, climate, demographics, forecast);
        })
      );
      setCityData(results);
    } catch {
      setError('Failed to load comparison data. Please try again.');
    } finally {
      setLoading(false);
    }
  }, [cities]);

  useEffect(() => {
    if (cities.length >= 2) {
      fetchAllData();
    }
  }, [cities, fetchAllData]);

  if (loading) {
    return <ComparisonSkeleton />;
  }

  if (error) {
    return (
      <div className="text-center py-20 animate-fade-in">
        <p className="text-error mb-4">{error}</p>
        <Button onClick={fetchAllData}>Retry</Button>
      </div>
    );
  }

  if (cityData.length === 0) {
    return (
      <div className="text-center py-20 animate-fade-in">
        <p className="text-text-secondary">No comparison data available.</p>
      </div>
    );
  }

  const slug = comparisonSlug(cities);

  return (
    <div className="space-y-10">
      <ScoreHeader cityData={cityData} />
      <SubScoreBreakdown cityData={cityData} />
      <WeatherWidget cityData={cityData} />
      <ClimatePanel cityData={cityData} />
      <DemographicsPanel cityData={cityData} />

      <div className="flex items-center justify-center gap-4 flex-wrap pt-2 pb-4">
        <ShareButton slug={slug} />
        <Link href="/how-we-score">
          <Button variant="ghost" size="sm">
            How is this calculated?
          </Button>
        </Link>
      </div>
    </div>
  );
}
