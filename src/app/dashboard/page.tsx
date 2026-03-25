'use client';

import { useEffect, useState } from 'react';
import { createClient } from '@/lib/supabase/client';
import { Navbar } from '@/components/features/Navbar';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Skeleton } from '@/components/ui/Skeleton';
import type { SavedComparison, Profile } from '@/types';
import { nameStateToSlug } from '@/lib/utils';
import Link from 'next/link';

export default function DashboardPage() {
  const [comparisons, setComparisons] = useState<SavedComparison[]>([]);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function load() {
      const supabase = createClient();
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const [profileRes, compRes] = await Promise.all([
        supabase.from('profiles').select('*').eq('id', user.id).single(),
        supabase
          .from('saved_comparisons')
          .select('*')
          .eq('user_id', user.id)
          .order('created_at', { ascending: false }),
      ]);

      if (profileRes.error) {
        setError('Failed to load profile.');
      } else {
        setProfile(profileRes.data as Profile);
      }

      if (compRes.error) {
        setError('Failed to load saved comparisons.');
      } else {
        setComparisons((compRes.data || []) as SavedComparison[]);
      }

      setLoading(false);
    }
    load();
  }, []);

  return (
    <>
      <Navbar />
      <main className="max-w-4xl mx-auto px-4 py-12">
        <div className="flex items-center justify-between mb-8 animate-fade-in-up">
          <h1 className="font-heading font-bold text-3xl">My Comparisons</h1>
          {profile && (
            <Badge variant={profile.tier === 'pro' ? 'primary' : 'default'}>
              {profile.tier === 'pro' ? 'Pro' : 'Free'}
            </Badge>
          )}
        </div>

        {/* Usage counter */}
        {profile && profile.tier === 'free' && (
          <Card className="mb-6 animate-fade-in-up stagger-2" padding="sm">
            <div className="flex items-center justify-between gap-4">
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-full max-w-[120px] h-1.5 bg-border/20 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-primary rounded-full transition-all duration-slow"
                    style={{ width: `${Math.min((profile.comparisons_this_month / 5) * 100, 100)}%` }}
                  />
                </div>
                <p className="text-sm text-text-secondary whitespace-nowrap">
                  <span className="font-semibold text-text-primary tabular-nums">
                    {profile.comparisons_this_month}
                  </span>{' '}
                  / 5 this month
                </p>
              </div>
              <Button variant="accent" size="sm">
                Upgrade to Pro
              </Button>
            </div>
          </Card>
        )}

        {error && (
          <Card className="mb-6 animate-fade-in">
            <p className="text-error text-sm">{error}</p>
          </Card>
        )}

        {loading ? (
          <div className="space-y-3">
            {[1, 2, 3].map((i) => (
              <Skeleton key={i} className="h-20 w-full" />
            ))}
          </div>
        ) : comparisons.length === 0 ? (
          <Card className="text-center py-16 animate-fade-in">
            <p className="text-text-secondary mb-1">No saved comparisons yet.</p>
            <p className="text-text-secondary text-sm mb-6">Compare two cities to get started.</p>
            <Link href="/">
              <Button>Compare Cities</Button>
            </Link>
          </Card>
        ) : (
          <div className="space-y-3">
            {comparisons.map((comp, idx) => (
              <Link
                key={comp.id}
                href={`/compare/${nameStateToSlug(comp.city1_name, comp.city1_state)}-vs-${nameStateToSlug(comp.city2_name, comp.city2_state)}`}
              >
                <Card
                  className="hover:shadow-md hover:border-border/80 cursor-pointer group animate-fade-in-up"
                  style={{ animationDelay: `${idx * 50}ms` }}
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-heading font-semibold text-sm">
                        {comp.city1_name}, {comp.city1_state} vs {comp.city2_name},{' '}
                        {comp.city2_state}
                      </p>
                      <p className="text-text-secondary text-xs mt-1">
                        {new Date(comp.created_at).toLocaleDateString()}
                      </p>
                    </div>
                    <svg className="w-4 h-4 text-text-secondary/40 group-hover:text-primary group-hover:translate-x-0.5 transition-all duration-fast" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                    </svg>
                  </div>
                </Card>
              </Link>
            ))}
          </div>
        )}
      </main>
    </>
  );
}
