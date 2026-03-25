import { CompareForm } from '@/components/features/CompareForm';
import { PopularComparisons } from '@/components/features/PopularComparisons';
import { Navbar } from '@/components/features/Navbar';
import Link from 'next/link';

export default function HomePage() {
  return (
    <>
      <Navbar />
      <main>
        {/* Hero */}
        <section className="bg-surface border-b border-border">
          <div className="max-w-4xl mx-auto px-4 py-20 sm:py-28 text-center">
            <h1 className="font-heading font-bold text-4xl sm:text-5xl text-text-primary mb-4 animate-fade-in-up">
              Where should you move?
            </h1>
            <p className="text-text-secondary text-lg max-w-2xl mx-auto mb-10 animate-fade-in-up stagger-2">
              Compare US cities side by side with transparent, formula-driven relocation scores.
              Climate, affordability, and demographics — scored and explained.
            </p>
            <div className="max-w-xl mx-auto animate-fade-in-up stagger-3">
              <CompareForm />
            </div>
          </div>
        </section>

        {/* How it works */}
        <section className="max-w-4xl mx-auto px-4 py-20">
          <h2 className="font-heading font-semibold text-2xl text-center mb-12">
            How it works
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-10">
            {[
              {
                step: '1',
                title: 'Pick two cities',
                desc: 'Type any US city — instant autocomplete from our database of 200+ cities.',
              },
              {
                step: '2',
                title: 'Get scored comparison',
                desc: 'We fetch climate, demographics, and cost data, then score each city 0–100.',
              },
              {
                step: '3',
                title: 'Decide with data',
                desc: 'See exactly why one city scores higher. Share the comparison or save it.',
              },
            ].map((item, i) => (
              <div key={item.step} className={`text-center stagger-${i + 1} animate-fade-in-up`}>
                <div className="w-11 h-11 rounded-full bg-primary/10 text-primary font-heading font-bold text-lg flex items-center justify-center mx-auto mb-4">
                  {item.step}
                </div>
                <h3 className="font-heading font-semibold text-base mb-2">{item.title}</h3>
                <p className="text-text-secondary text-sm leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Popular comparisons */}
        <section className="bg-surface border-t border-border">
          <div className="max-w-6xl mx-auto px-4 py-20">
            <h2 className="font-heading font-semibold text-2xl text-center mb-3">
              Popular Comparisons
            </h2>
            <p className="text-text-secondary text-center mb-10">
              See how top US cities stack up against each other.
            </p>
            <PopularComparisons />
          </div>
        </section>

        {/* CTA */}
        <section className="border-t border-border">
          <div className="max-w-4xl mx-auto px-4 py-16 text-center">
            <p className="text-text-secondary mb-3">
              Curious how we calculate scores?
            </p>
            <Link
              href="/how-we-score"
              className="inline-flex items-center gap-1 text-primary font-medium hover:text-primary-dark transition-colors duration-fast"
            >
              See our scoring methodology
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
              </svg>
            </Link>
          </div>
        </section>
      </main>
    </>
  );
}
