import { Suspense } from 'react';
import { isSupabaseConfigured } from '@/lib/supabase/env';
import { createClient } from '@/lib/supabase/server';
import { LandingPageClient } from '@/components/home/LandingPageClient';

async function LandingWithSession() {
  let isSignedIn = false;
  if (isSupabaseConfigured()) {
    try {
      const supabase = await createClient();
      const { data } = await supabase.auth.getClaims();
      isSignedIn = Boolean(data?.claims);
    } catch {
      isSignedIn = false;
    }
  }
  return <LandingPageClient isSignedIn={isSignedIn} />;
}

export default function HomePage() {
  return (
    <Suspense fallback={<LandingPageClient isSignedIn={false} />}>
      <LandingWithSession />
    </Suspense>
  );
}
