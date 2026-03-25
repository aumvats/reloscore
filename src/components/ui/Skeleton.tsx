import { cn } from '@/lib/utils';

interface SkeletonProps {
  className?: string;
}

export function Skeleton({ className }: SkeletonProps) {
  return (
    <div
      className={cn(
        'rounded-md bg-gradient-to-r from-border/20 via-border/40 to-border/20 bg-[length:200%_100%]',
        className
      )}
      style={{ animation: 'shimmer 1.5s ease-in-out infinite' }}
    />
  );
}
