'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import { Navbar } from '@/components/features/Navbar';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Skeleton } from '@/components/ui/Skeleton';
import type { Profile } from '@/types';

export default function SettingsPage() {
  const router = useRouter();
  const [email, setEmail] = useState<string>('');
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      const supabase = createClient();
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      setEmail(user.email || '');

      const { data } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', user.id)
        .single();

      if (data) setProfile(data as Profile);
      setLoading(false);
    }
    load();
  }, []);

  const handleSignOut = async () => {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push('/');
    router.refresh();
  };

  return (
    <>
      <Navbar />
      <main className="max-w-2xl mx-auto px-4 py-12">
        <h1 className="font-heading font-bold text-3xl mb-8 animate-fade-in-up">Settings</h1>

        {loading ? (
          <div className="space-y-4">
            <Skeleton className="h-36 w-full" />
            <Skeleton className="h-36 w-full" />
          </div>
        ) : (
          <div className="space-y-6">
            <Card className="animate-fade-in-up stagger-1">
              <h2 className="font-heading font-semibold text-base mb-4">Profile</h2>
              <div className="space-y-3.5 text-sm">
                <div className="flex justify-between items-center">
                  <span className="text-text-secondary">Email</span>
                  <span className="text-text-primary font-medium">{email}</span>
                </div>
                <div className="border-t border-border/40" />
                <div className="flex justify-between items-center">
                  <span className="text-text-secondary">Plan</span>
                  <Badge variant={profile?.tier === 'pro' ? 'primary' : 'default'}>
                    {profile?.tier === 'pro' ? 'Pro — $9/mo' : 'Free'}
                  </Badge>
                </div>
                <div className="border-t border-border/40" />
                <div className="flex justify-between items-center">
                  <span className="text-text-secondary">Comparisons this month</span>
                  <span className="text-text-primary font-medium tabular-nums">
                    {profile?.comparisons_this_month ?? 0}
                    {profile?.tier === 'free' ? ' / 5' : ''}
                  </span>
                </div>
              </div>
            </Card>

            {profile?.tier === 'free' && (
              <Card className="animate-fade-in-up stagger-2">
                <h2 className="font-heading font-semibold text-base mb-2">Upgrade to Pro</h2>
                <p className="text-text-secondary text-sm mb-4">
                  Unlimited comparisons, up to 4 cities per comparison, and priority data refresh.
                </p>
                <Button variant="accent">Upgrade — $9/month</Button>
              </Card>
            )}

            <Card className="animate-fade-in-up stagger-3">
              <h2 className="font-heading font-semibold text-base mb-4">Account</h2>
              <Button variant="secondary" onClick={handleSignOut}>
                Sign Out
              </Button>
            </Card>
          </div>
        )}
      </main>
    </>
  );
}
