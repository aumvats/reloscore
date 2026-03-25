import type { Metadata } from 'next';
import { Navbar } from '@/components/features/Navbar';
import { PopularComparisons } from '@/components/features/PopularComparisons';
import Link from 'next/link';

export const metadata: Metadata = {
  title: 'Explore City Comparisons',
  description: 'Browse popular US city comparisons. See how top cities stack up on climate, affordability, and demographics.',
};

export default function ExplorePage() {
  return (
    <>
      <Navbar />
      <main className="max-w-6xl mx-auto px-4 py-16">
        <div className="text-center mb-12 animate-fade-in-up">
          <h1 className="font-heading font-bold text-3xl mb-3">Explore Comparisons</h1>
          <p className="text-text-secondary">
            Browse popular city comparisons or{' '}
            <Link href="/" className="text-primary hover:text-primary-dark transition-colors duration-fast">
              compare your own
            </Link>
            .
          </p>
        </div>
        <PopularComparisons />
      </main>
    </>
  );
}
