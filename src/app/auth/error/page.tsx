import { Suspense } from 'react';
import Link from 'next/link';
import { AlertTriangle, ArrowLeft } from 'lucide-react';

async function AuthErrorContent({
  searchParams,
}: {
  searchParams: Promise<{ reason?: string }>;
}) {
  const { reason } = await searchParams;

  const reasonText: Record<string, string> = {
    invalid_or_expired_link:
      'Your verification or password-reset link is invalid or has expired. Please request a new one.',
    oauth_callback_failed:
      'We could not exchange your OAuth sign-in code for a session. Verify your Supabase Redirect URLs include /auth/callback.',
    oauth_init_failed:
      'OAuth provider initialization failed. Check that the provider is enabled in your Supabase Auth settings.',
  };

  return (
    <p className="text-sm text-slate-300 leading-relaxed">
      {reason && reasonText[reason]
        ? reasonText[reason]
        : 'An unexpected authentication error occurred. Please try signing in again.'}
    </p>
  );
}

export default function AuthErrorPage({
  searchParams,
}: {
  searchParams: Promise<{ reason?: string }>;
}) {
  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex items-center justify-center p-4">
      <div className="max-w-md w-full rounded-2xl border border-slate-800 bg-slate-900/80 p-8 shadow-2xl space-y-5">
        <div className="h-12 w-12 rounded-xl bg-amber-500/15 border border-amber-500/30 flex items-center justify-center text-amber-400">
          <AlertTriangle className="h-6 w-6" />
        </div>
        <h1 className="text-2xl font-semibold">Authentication Error</h1>
        <Suspense fallback={<p className="text-sm text-slate-400">Loading details...</p>}>
          <AuthErrorContent searchParams={searchParams} />
        </Suspense>
        <div className="flex flex-wrap gap-3 pt-2">
          <Link
            href="/login"
            className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-indigo-500 transition"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Login
          </Link>
          <Link
            href="/"
            className="inline-flex items-center rounded-xl border border-slate-700 px-4 py-2.5 text-sm font-medium text-slate-300 hover:bg-slate-800 transition"
          >
            Home
          </Link>
        </div>
      </div>
    </div>
  );
}
