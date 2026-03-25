'use client';

import type { CityData } from '@/types';
import { cn, getScoreColor } from '@/lib/utils';

interface ScoreHeaderProps {
  cityData: CityData[];
}

export function ScoreHeader({ cityData }: ScoreHeaderProps) {
  const sorted = [...cityData].sort(
    (a, b) => (b.composite ?? 0) - (a.composite ?? 0)
  );
  const winner = sorted[0];

  return (
    <div className="text-center space-y-5 animate-fade-in-up">
      <div className="flex items-center justify-center gap-6 sm:gap-10 flex-wrap">
        {cityData.map((cd, i) => (
          <div key={cd.city.name + cd.city.state} className="flex items-center gap-6">
            {i > 0 && (
              <span className="text-text-secondary/40 font-heading font-bold text-sm uppercase tracking-wider">vs</span>
            )}
            <div className="text-center">
              <div
                className={cn(
                  'text-6xl sm:text-7xl font-heading font-bold tabular-nums animate-scale-in',
                  cd.composite !== null ? getScoreColor(cd.composite) : 'text-text-secondary'
                )}
              >
                {cd.composite ?? '—'}
              </div>
              <div className="text-sm text-text-secondary mt-2 font-medium">
                {cd.city.name}, {cd.city.state}
              </div>
            </div>
          </div>
        ))}
      </div>
      {winner.composite !== null && (
        <p className="text-text-secondary text-sm animate-fade-in stagger-2">
          <span className="font-semibold text-text-primary">{winner.city.name}</span> scores
          highest overall
        </p>
      )}
    </div>
  );
}
