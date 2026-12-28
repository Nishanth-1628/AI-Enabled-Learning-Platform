'use client';

import { useActionState } from 'react';
import Link from 'next/link';
import { Loader2, Mail } from 'lucide-react';
import { resetPasswordAction, type AuthActionState } from '@/app/auth/actions';
import { AuthShell } from '@/components/auth/AuthShell';

const initialState: AuthActionState = {};

export default function ForgotPasswordPage() {
  const [state, formAction, isPending] = useActionState(resetPasswordAction, initialState);

  return (
    <AuthShell
      title="Reset your password"
      subtitle="Enter your registered email and we will send you a secure recovery link."
      footer={
        <Link href="/login" className="text-indigo-400 hover:text-indigo-300 font-medium">
          Back to Sign In
        </Link>
      }
    >
      <form action={formAction} className="space-y-4">
        <div>
          <label htmlFor="email" className="block text-sm font-medium text-slate-300 mb-1.5">
            Email address
          </label>
          <input
            id="email"
            name="email"
            type="email"
            required
            placeholder="student@university.edu"
            className="w-full rounded-xl border border-slate-700 bg-slate-900 px-3.5 py-2.5 text-sm text-slate-100 placeholder:text-slate-500 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
          />
        </div>

        {state.error && (
          <div className="rounded-xl border border-rose-500/40 bg-rose-500/10 px-3.5 py-2.5 text-xs text-rose-200">
            {state.error}
          </div>
        )}
        {state.message && (
          <div className="rounded-xl border border-emerald-500/40 bg-emerald-500/10 px-3.5 py-2.5 text-xs text-emerald-200">
            {state.message}
          </div>
        )}

        <button
          type="submit"
          disabled={isPending}
          className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-500 disabled:opacity-60 transition cursor-pointer"
        >
          {isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Mail className="h-4 w-4" />}
          {isPending ? 'Sending link...' : 'Send Recovery Email'}
        </button>
      </form>
    </AuthShell>
  );
}
