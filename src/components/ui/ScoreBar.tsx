'use client';

import { cn } from '@/lib/utils';

interface ScoreBarProps {
  label: string;
  score: number | null;
  className?: string;
}

function getBarColor(score: number): string {
  if (score >= 70) return 'bg-success';
  if (score >= 50) return 'bg-accent';
  return 'bg-error';
}

export function ScoreBar({ label, score, className }: ScoreBarProps) {
  if (score === null) {
    return (
      <div className={cn('space-y-1', className)}>
        <div className="flex justify-between text-sm">
          <span className="text-text-secondary">{label}</span>
          <span className="text-text-secondary">N/A</span>
        </div>
        <div className="h-2 bg-border/30 rounded-full" />
      </div>
    );
  }

  return (
    <div className={cn('space-y-1', className)}>
      <div className="flex justify-between text-sm">
        <span className="text-text-secondary">{label}</span>
        <span className="font-medium text-text-primary">{score}</span>
      </div>
      <div className="h-2 bg-border/20 rounded-full overflow-hidden">
        <div
          className={cn('h-full rounded-full', getBarColor(score))}
          style={{
            width: `${score}%`,
            animation: 'scale-in 0.6s ease-out both',
            transformOrigin: 'left center',
          }}
        />
      </div>
    </div>
  );
}
