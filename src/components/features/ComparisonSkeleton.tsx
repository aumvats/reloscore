import { Skeleton } from '@/components/ui/Skeleton';
import { Card } from '@/components/ui/Card';

export function ComparisonSkeleton() {
  return (
    <div className="space-y-6 animate-in fade-in">
      {/* Score header skeleton */}
      <div className="flex justify-center gap-8">
        <div className="text-center space-y-2">
          <Skeleton className="h-14 w-20 mx-auto" />
          <Skeleton className="h-4 w-28 mx-auto" />
        </div>
        <div className="flex items-center">
          <Skeleton className="h-6 w-8" />
        </div>
        <div className="text-center space-y-2">
          <Skeleton className="h-14 w-20 mx-auto" />
          <Skeleton className="h-4 w-28 mx-auto" />
        </div>
      </div>

      {/* Sub-score skeletons */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {[1, 2, 3].map((i) => (
          <Card key={i}>
            <Skeleton className="h-4 w-32 mb-4" />
            <div className="space-y-3">
              <Skeleton className="h-2 w-full" />
              <Skeleton className="h-2 w-full" />
            </div>
          </Card>
        ))}
      </div>

      {/* Weather widget skeleton */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {[1, 2].map((i) => (
          <Card key={i} padding="sm">
            <Skeleton className="h-4 w-16 mb-2" />
            <Skeleton className="h-8 w-24 mb-2" />
            <div className="flex gap-3">
              <Skeleton className="h-16 flex-1" />
              <Skeleton className="h-16 flex-1" />
              <Skeleton className="h-16 flex-1" />
            </div>
          </Card>
        ))}
      </div>

      {/* Climate chart skeleton */}
      <Card>
        <Skeleton className="h-5 w-48 mb-4" />
        <Skeleton className="h-64 w-full" />
      </Card>

      {/* Demographics table skeleton */}
      <Card>
        <Skeleton className="h-5 w-56 mb-4" />
        <div className="space-y-3">
          {[1, 2, 3, 4, 5].map((i) => (
            <Skeleton key={i} className="h-8 w-full" />
          ))}
        </div>
      </Card>
    </div>
  );
}
