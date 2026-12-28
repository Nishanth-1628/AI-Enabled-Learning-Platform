import Link from 'next/link';
import { Sparkles, ShieldCheck } from 'lucide-react';
import type { ReactNode } from 'react';

export function AuthShell({
  title,
  subtitle,
  children,
  footer,
  setupRequired,
}: {
  title: string;
  subtitle: string;
  children: ReactNode;
  footer: ReactNode;
  setupRequired?: boolean;
}) {
  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 grid lg:grid-cols-2">
      {/* Left branding panel */}
      <div className="hidden lg:flex flex-col justify-between p-12 bg-gradient-to-br from-indigo-950 via-slate-950 to-cyan-950 border-r border-slate-800/80">
        <Link href="/" className="flex items-center gap-3 w-fit">
          <div className="h-10 w-10 rounded-xl bg-indigo-500/20 border border-indigo-400/40 flex items-center justify-center text-indigo-300">
            <Sparkles className="h-5 w-5" />
          </div>
          <div>
            <span className="font-semibold text-lg tracking-tight">SkillPulse AI</span>
            <p className="text-xs text-slate-400">AI-Enabled Personalized Learning</p>
          </div>
        </Link>

        <div className="space-y-6 max-w-md">
          <div className="inline-flex items-center gap-2 rounded-full border border-indigo-400/30 bg-indigo-500/10 px-3 py-1 text-xs text-indigo-300">
            <ShieldCheck className="h-3.5 w-3.5" />
            Secured by Supabase Auth &amp; Row-Level Security
          </div>
          <h2 className="text-3xl font-bold leading-tight">
            Master Coding, Communication &amp; Reading with Personal AI Coaching.
          </h2>
          <p className="text-slate-300 text-sm leading-relaxed">
            Every assessment is analyzed in real time to identify your strengths and weak areas,
            creating daily tasks and an adaptive learning roadmap tailored to you.
          </p>
          <div className="grid grid-cols-2 gap-3 pt-2 text-xs text-slate-300">
            <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-3">
              <div className="font-semibold text-indigo-300">Live Code Runner</div>
              <div className="text-slate-400 mt-1">Execute code &amp; get logic feedback</div>
            </div>
            <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-3">
              <div className="font-semibold text-cyan-300">Voice &amp; Reading</div>
              <div className="text-slate-400 mt-1">Speech fluency &amp; comprehension AI</div>
            </div>
          </div>
        </div>

        <p className="text-xs text-slate-500">
          AI Enabled Learning Platform &bull; Protected routes verified via JWT claims
        </p>
      </div>

      {/* Right form panel */}
      <div className="flex items-center justify-center p-6 sm:p-10">
        <div className="w-full max-w-md space-y-6">
          <div className="lg:hidden flex items-center gap-2.5">
            <div className="h-9 w-9 rounded-xl bg-indigo-500/20 border border-indigo-400/40 flex items-center justify-center text-indigo-300">
              <Sparkles className="h-4 w-4" />
            </div>
            <span className="font-semibold text-lg">SkillPulse AI</span>
          </div>

          {setupRequired && (
            <div className="rounded-xl border border-amber-500/40 bg-amber-500/10 p-4 text-xs text-amber-200 space-y-1">
              <div className="font-semibold">Supabase Setup Required</div>
              <p className="text-amber-200/80">
                Add <code className="text-amber-100">NEXT_PUBLIC_SUPABASE_URL</code> and{' '}
                <code className="text-amber-100">NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY</code> to{' '}
                <code className="text-amber-100">.env.local</code> and apply{' '}
                <code className="text-amber-100">supabase/migrations/0001_init_learning_platform.sql</code>.
              </p>
            </div>
          )}

          <div>
            <h1 className="text-2xl font-bold tracking-tight">{title}</h1>
            <p className="text-sm text-slate-400 mt-1">{subtitle}</p>
          </div>

          {children}

          <div className="text-center text-sm text-slate-400">{footer}</div>
        </div>
      </div>
    </div>
  );
}
