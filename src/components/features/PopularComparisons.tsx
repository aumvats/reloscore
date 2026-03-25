import Link from 'next/link';
import { POPULAR_COMPARISONS } from '@/lib/popular-comparisons';
import { Card } from '@/components/ui/Card';
import { getScoreColor, nameStateToSlug } from '@/lib/utils';

export function PopularComparisons() {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
      {POPULAR_COMPARISONS.map((comp, idx) => {
        const slug = `${nameStateToSlug(comp.city1, comp.state1)}-vs-${nameStateToSlug(comp.city2, comp.state2)}`;
        const winner = comp.score1 > comp.score2 ? comp.city1 : comp.city2;

        return (
          <Link key={slug} href={`/compare/${slug}`}>
            <Card
              className="hover:shadow-md hover:border-border/80 cursor-pointer h-full group"
              style={{ animationDelay: `${idx * 50}ms` }}
            >
              <div className="flex items-center justify-between">
                <div className="space-y-0.5 min-w-0">
                  <p className="font-heading font-semibold text-sm text-text-primary truncate">
                    {comp.city1}
                  </p>
                  <p className="text-xs text-text-secondary">{comp.state1}</p>
                </div>
                <div className="flex items-center gap-3 shrink-0 px-2">
                  <span className={`font-heading font-bold text-lg tabular-nums ${getScoreColor(comp.score1)}`}>
                    {comp.score1}
                  </span>
                  <span className="text-text-secondary/50 text-xs font-medium">vs</span>
                  <span className={`font-heading font-bold text-lg tabular-nums ${getScoreColor(comp.score2)}`}>
                    {comp.score2}
                  </span>
                </div>
                <div className="space-y-0.5 text-right min-w-0">
                  <p className="font-heading font-semibold text-sm text-text-primary truncate">
                    {comp.city2}
                  </p>
                  <p className="text-xs text-text-secondary">{comp.state2}</p>
                </div>
              </div>
              <div className="flex items-center justify-between mt-2.5 pt-2.5 border-t border-border/50">
                <p className="text-xs text-primary font-medium">
                  {winner} wins overall
                </p>
                <svg className="w-3.5 h-3.5 text-text-secondary/40 group-hover:text-primary group-hover:translate-x-0.5 transition-all duration-fast" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                </svg>
              </div>
            </Card>
          </Link>
        );
      })}
    </div>
  );
}
