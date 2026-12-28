import { BarChart3, CheckCircle2, Target, TrendingUp } from 'lucide-react';
import { getAuthenticatedStudentContext } from '@/lib/auth/require-user';
import type { AssessmentRecord } from '@/types/database';

export const instant = false;

export default async function AnalyticsPage() {
  const { user, profile, supabase } = await getAuthenticatedStudentContext();
  const { data } = await supabase
    .from('assessments')
    .select('*')
    .eq('user_id', user.id)
    .order('created_at', { ascending: true });

  const assessments = (data ?? []) as AssessmentRecord[];
  const recentTen = assessments.slice(-10);

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold flex items-center gap-2">
          <BarChart3 className="h-6 w-6 text-indigo-400" />
          AI Performance Analysis &amp; Progress Tracking
        </h1>
        <p className="text-sm text-slate-400 mt-1">
          Continuous tracking of your strengths, weak areas, and assessment score trajectory.
        </p>
      </div>

      {/* KPI Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Overall Mastery', value: `${profile.overall_score}%` },
          { label: 'Coding Score', value: `${profile.coding_score}%` },
          { label: 'Communication Score', value: `${profile.communication_score}%` },
          { label: 'Reading Score', value: `${profile.reading_score}%` },
        ].map((kpi) => (
          <div
            key={kpi.label}
            className="rounded-2xl border border-slate-800 bg-slate-900/60 p-5 space-y-1"
          >
            <div className="text-xs text-slate-400">{kpi.label}</div>
            <div className="text-2xl font-bold text-white">{kpi.value}</div>
          </div>
        ))}
      </div>

      {/* Score Trend */}
      <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-6 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="font-semibold text-base flex items-center gap-2">
            <TrendingUp className="h-4 w-4 text-cyan-400" />
            Assessment Score Progression (Last {recentTen.length})
          </h2>
          <span className="text-xs text-slate-400">Total completed: {assessments.length}</span>
        </div>

        {recentTen.length === 0 ? (
          <p className="text-sm text-slate-400 py-8 text-center">
            Complete Coding, Communication, or Reading assessments to visualize your growth trend.
          </p>
        ) : (
          <div className="flex items-end gap-3 h-48 pt-4 border-b border-slate-800 pb-2">
            {recentTen.map((a) => (
              <div key={a.id} className="flex-1 flex flex-col items-center gap-2 h-full justify-end">
                <span className="text-[11px] font-semibold text-indigo-300">{a.score}%</span>
                <div
                  className="w-full max-w-[44px] rounded-t-lg bg-gradient-to-t from-indigo-600 to-cyan-400 transition-all"
                  style={{ height: `${Math.max(8, a.score)}%` }}
                  title={`${a.title}: ${a.score}%`}
                />
                <span className="text-[10px] text-slate-400 capitalize truncate max-w-full">
                  {a.type}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Strengths & Weaknesses */}
      <div className="grid md:grid-cols-2 gap-6">
        <div className="rounded-2xl border border-emerald-500/25 bg-emerald-500/5 p-6 space-y-3">
          <h3 className="font-semibold text-emerald-300 flex items-center gap-2">
            <CheckCircle2 className="h-5 w-5" />
            Identified Strengths
          </h3>
          {profile.strengths && profile.strengths.length > 0 ? (
            <ul className="space-y-2 text-sm text-slate-200 list-disc pl-5">
              {profile.strengths.map((s, idx) => (
                <li key={idx}>{s}</li>
              ))}
            </ul>
          ) : (
            <p className="text-xs text-slate-400">
              Submit assessments to automatically record your strongest competencies.
            </p>
          )}
        </div>

        <div className="rounded-2xl border border-amber-500/25 bg-amber-500/5 p-6 space-y-3">
          <h3 className="font-semibold text-amber-300 flex items-center gap-2">
            <Target className="h-5 w-5" />
            Priority Improvement Areas
          </h3>
          {profile.weak_areas && profile.weak_areas.length > 0 ? (
            <ul className="space-y-2 text-sm text-slate-200 list-disc pl-5">
              {profile.weak_areas.map((w, idx) => (
                <li key={idx}>{w}</li>
              ))}
            </ul>
          ) : (
            <p className="text-xs text-slate-400">
              No weak areas flagged yet—keep taking assessments for targeted AI coaching.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
