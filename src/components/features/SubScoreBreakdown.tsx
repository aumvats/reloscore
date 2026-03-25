'use client';

import type { CityData } from '@/types';
import { ScoreBar } from '@/components/ui/ScoreBar';
import { Card } from '@/components/ui/Card';

interface SubScoreBreakdownProps {
  cityData: CityData[];
}

const SUB_SCORES = [
  { label: 'Climate Comfort', key: 'climate' as const, icon: '☀' },
  { label: 'Affordability', key: 'affordability' as const, icon: '$' },
  { label: 'Demographic Strength', key: 'demographics' as const, icon: '↗' },
];

export function SubScoreBreakdown({ cityData }: SubScoreBreakdownProps) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
      {SUB_SCORES.map((sub, idx) => (
        <Card
          key={sub.label}
          className="animate-fade-in-up"
          style={{ animationDelay: `${idx * 80}ms` }}
        >
          <div className="flex items-center gap-2 mb-4">
            <span className="text-base" aria-hidden>{sub.icon}</span>
            <h3 className="font-heading font-semibold text-sm text-text-primary">
              {sub.label}
            </h3>
          </div>
          <div className="space-y-3">
            {cityData.map((cd) => (
              <ScoreBar
                key={cd.city.name + cd.city.state + sub.key}
                label={cd.city.name}
                score={cd.scores[sub.key]}
              />
            ))}
          </div>
        </Card>
      ))}
    </div>
  );
}
