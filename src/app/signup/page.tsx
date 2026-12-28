import Link from 'next/link';
import { AuthShell } from '@/components/auth/AuthShell';
import { SignupForm } from '@/components/auth/SignupForm';
import { isSupabaseConfigured } from '@/lib/supabase/env';

export default function SignupPage() {
  return (
    <AuthShell
      title="Create your learning account"
      subtitle="Start with a quick skill evaluation and unlock your personalized AI study plan."
      setupRequired={!isSupabaseConfigured()}
      footer={
        <>
          Already have an account?{' '}
          <Link href="/login" className="text-indigo-400 hover:text-indigo-300 font-medium">
            Sign in
          </Link>
        </>
      }
    >
      <SignupForm />
    </AuthShell>
  );
}
