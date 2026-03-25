import type { Metadata } from 'next';
import { Suspense } from 'react';
import { Navbar } from '@/components/features/Navbar';
import { CompareContent, ComparisonSkeleton } from '@/components/features/CompareContent';

export const metadata: Metadata = {
  title: 'Compare Cities',
  description: 'Compare two US cities side by side with transparent relocation scores for climate, affordability, and demographics.',
};

export default function ComparePage() {
  return (
    <>
      <Navbar />
      <main className="px-4">
        <Suspense fallback={<div className="max-w-6xl mx-auto py-8"><ComparisonSkeleton /></div>}>
          <CompareContent />
        </Suspense>
      </main>
    </>
  );
}
