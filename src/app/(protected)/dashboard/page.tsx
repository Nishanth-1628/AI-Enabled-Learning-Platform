import Link from 'next/link';
import {
  ArrowRight,
  BookOpen,
  Code2,
  MessageSquare,
  Mic,
  Play,
  Sparkles,
} from 'lucide-react';
import { getAuthenticatedStudentContext } from '@/lib/auth/require-user';
import { DashboardTaskList } from '@/components/dashboard/DashboardTaskList';
import type { AssessmentRecord, DailyTask } from '@/types/database';

export const instant = false;

function getSkillBadge(score: number) {
  if (score >= 80) return 'Advanced';
  if (score >= 55) return 'Intermediate';
  return 'Beginner';
}

export default async function DashboardPage() {
  const { user, profile, supabase } = await getAuthenticatedStudentContext();

  const [{ data: tasks }, { data: recentAssessments }] = await Promise.all([
    supabase
      .from('daily_tasks')
      .select('*')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false })
      .limit(5),
    supabase
      .from('assessments')
      .select('*')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false })
      .limit(20),
  ]);

  const dailyTasks = (tasks ?? []) as DailyTask[];
  const assessments = (recentAssessments ?? []) as AssessmentRecord[];
  const latestFive = assessments.slice(0, 5);

  const skillCards = [
    {
      id: 'coding',
      title: 'Coding Skill',
      subtitle: `${profile.preferred_language.toUpperCase()} • DSA, Logic & Debugging`,
      score: profile.coding_score,
      level: getSkillBadge(profile.coding_score),
      href: '/coding',
      icon: Code2,
      iconColor: 'text-blue-400',
      accentHex: '#3B82F6',
      barGradient: 'from-blue-500 to-cyan-400',
      badgeClass: 'bg-blue-500/15 text-blue-300 border-blue-500/30',
    },
    {
      id: 'communication',
      title: 'English Communication',
      subtitle: 'Fluency, Grammar & Articulation',
      score: profile.communication_score,
      level: getSkillBadge(profile.communication_score),
      href: '/communication',
      icon: Mic,
      iconColor: 'text-violet-400',
      accentHex: '#8B5CF6',
      barGradient: 'from-violet-500 to-fuchsia-400',
      badgeClass: 'bg-violet-500/15 text-violet-300 border-violet-500/30',
    },
    {
      id: 'reading',
      title: 'Reading Comprehension',
      subtitle: 'Technical Docs & Critical Analysis',
      score: profile.reading_score,
      level: getSkillBadge(profile.reading_score),
      href: '/reading',
      icon: BookOpen,
      iconColor: 'text-cyan-400',
      accentHex: '#06B6D4',
      barGradient: 'from-cyan-400 to-emerald-400',
      badgeClass: 'bg-cyan-500/15 text-cyan-300 border-cyan-500/30',
    },
  ];

  // Build 7-day activity summary from real assessments + completed tasks
  const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const todayRef = new Date();
  const weeklyBars = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(todayRef);
    d.setDate(todayRef.getDate() - (6 - i));
    const dateKey = d.toISOString().slice(0, 10);
    const dayAssessments = assessments.filter((a) => a.created_at.slice(0, 10) === dateKey);
    const dayTasks = dailyTasks.filter(
      (t) => t.status === 'completed' && (t.completed_at ?? t.created_at).slice(0, 10) === dateKey
    );
    const activities = dayAssessments.length + dayTasks.length;
    const xp = dayAssessments.length * 45 + dayTasks.reduce((s, t) => s + t.xp_reward, 0);
    return {
      day: dayNames[d.getDay()],
      activities,
      xp,
    };
  });
  const maxActivity = Math.max(1, ...weeklyBars.map((b) => b.activities));

  // Build 14-day heatmap from real records
  const heatmapCells = Array.from({ length: 14 }, (_, i) => {
    const d = new Date(todayRef);
    d.setDate(todayRef.getDate() - (13 - i));
    const dateKey = d.toISOString().slice(0, 10);
    const count =
      assessments.filter((a) => a.created_at.slice(0, 10) === dateKey).length +
      dailyTasks.filter(
        (t) =>
          t.status === 'completed' && (t.completed_at ?? t.created_at).slice(0, 10) === dateKey
      ).length;
    return { dateKey, count };
  });

  // Weak areas list from profile
  const weakAreas = (profile.weak_areas ?? []).slice(0, 3);

  // Dynamic achievement badges based on student progress
  const badges = [
    {
      name: 'First Steps',
      icon: '🚀',
      unlocked: profile.onboarding_completed || assessments.length > 0,
      desc: 'Completed baseline setup',
    },
    {
      name: 'Streak Builder',
      icon: '🔥',
      unlocked: profile.streak_days >= 1,
      desc: `${profile.streak_days}d learning streak`,
    },
    {
      name: 'Algorithm Ace',
      icon: '⚡',
      unlocked: profile.coding_score >= 70,
      desc: '70%+ coding score',
    },
    {
      name: 'Clear Speaker',
      icon: '🎙️',
      unlocked: profile.communication_score >= 70,
      desc: '70%+ speaking fluency',
    },
    {
      name: 'Speed Reader',
      icon: '📘',
      unlocked: profile.reading_score >= 70,
      desc: '70%+ reading mastery',
    },
    {
      name: 'XP Champion',
      icon: '🧠',
      unlocked: profile.xp_points >= 200,
      desc: 'Earned 200+ XP',
    },
  ];
  const unlockedCount = badges.filter((b) => b.unlocked).length;

  return (
    <div className="view-enter space-y-6">
      {/* 1. WELCOME BANNER */}
      <section className="relative overflow-hidden rounded-3xl border border-blue-500/25 bg-gradient-to-br from-[#0B1538] via-[#13113A] to-[#0A1E35] p-6 lg:p-8 shadow-2xl">
        <div className="absolute -top-20 -right-16 w-72 h-72 rounded-full bg-violet-600/25 blur-3xl animate-pulse-glow pointer-events-none" />
        <div className="absolute -bottom-24 left-1/3 w-64 h-64 rounded-full bg-cyan-500/20 blur-3xl animate-pulse-glow pointer-events-none" />

        <svg
          className="hidden md:block absolute right-6 bottom-0 w-72 h-52 opacity-20 pointer-events-none"
          viewBox="0 0 300 220"
          fill="none"
        >
          <circle cx="220" cy="70" r="4" fill="#38BDF8" />
          <circle cx="160" cy="110" r="3.5" fill="#A78BFA" />
          <circle cx="255" cy="140" r="5" fill="#3B82F6" />
          <circle cx="195" cy="165" r="3" fill="#22D3EE" />
          <line x1="220" y1="70" x2="160" y2="110" stroke="#60A5FA" strokeWidth="1.2" />
          <line x1="220" y1="70" x2="255" y2="140" stroke="#8B5CF6" strokeWidth="1.2" />
          <line x1="160" y1="110" x2="195" y2="165" stroke="#22D3EE" strokeWidth="1.2" />
          <line x1="255" y1="140" x2="195" y2="165" stroke="#60A5FA" strokeWidth="1.2" />
          <text x="120" y="65" fill="#93C5FD" fontFamily="monospace" fontSize="28" opacity="0.7">
            &lt;/&gt;
          </text>
          <text x="235" y="195" fill="#C4B5FD" fontFamily="monospace" fontSize="18" opacity="0.6">
            {'{ AI }'}
          </text>
        </svg>

        <div className="relative z-10 max-w-2xl">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 backdrop-blur-md border border-white/15 text-[11px] font-medium text-cyan-200 mb-4">
            <Sparkles className="w-3.5 h-3.5 text-cyan-300" />
            AI-Powered Adaptive Learning Engine Active
          </div>

          <h1 className="font-display text-2xl sm:text-3xl lg:text-4xl font-extrabold tracking-tight text-white">
            Welcome back,{' '}
            <span className="bg-gradient-to-r from-blue-400 via-violet-300 to-cyan-300 bg-clip-text text-transparent">
              {profile.full_name || 'Student'}
            </span>
            !
          </h1>

          <p className="mt-2.5 text-sm sm:text-base text-slate-300 leading-relaxed">
            You&apos;re{' '}
            <span className="text-white font-semibold">{profile.overall_score}%</span> ready toward
            your <span className="text-cyan-300 font-medium">{profile.target_role}</span> goal.
            Keep your {profile.streak_days}-day streak moving today.
          </p>

          <div className="mt-6 flex flex-wrap gap-3">
            <Link
              href={profile.onboarding_completed ? '/coding' : '/onboarding'}
              className="px-5 py-2.5 rounded-xl text-sm font-semibold text-white bg-gradient-to-r from-blue-600 via-violet-600 to-cyan-500 hover:shadow-[0_0_24px_rgba(59,130,246,0.5)] transition-all flex items-center gap-2"
            >
              <Play className="w-4 h-4 fill-current" />
              {profile.onboarding_completed ? 'Start Coding Assessment' : 'Start Initial Evaluation'}
            </Link>
            <Link
              href="/assistant"
              className="px-5 py-2.5 rounded-xl text-sm font-semibold text-white bg-white/10 hover:bg-white/15 border border-white/20 backdrop-blur-md transition-all flex items-center gap-2"
            >
              <MessageSquare className="w-4 h-4 text-cyan-300" />
              Ask AI Assistant
            </Link>
          </div>
        </div>
      </section>

      {/* 2. CORE SKILL PROGRESS CARDS */}
      <section>
        <div className="flex items-center justify-between mb-3.5">
          <h2 className="font-display text-lg font-bold text-white">Core Skill Progress</h2>
          <Link href="/analytics" className="text-xs font-medium text-cyan-400 hover:text-cyan-300">
            View Full Analysis &rarr;
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {skillCards.map((s) => {
            const Icon = s.icon;
            return (
              <div
                key={s.id}
                className="glass-card rounded-2xl p-5 flex flex-col justify-between relative overflow-hidden"
              >
                <div
                  className="absolute -right-8 -top-8 w-24 h-24 rounded-full opacity-15 blur-2xl"
                  style={{ background: s.accentHex }}
                />
                <div>
                  <div className="flex items-start justify-between gap-3 mb-4">
                    <div className="w-12 h-12 rounded-xl flex items-center justify-center border border-slate-700/70 bg-slate-900/80 shadow-inner">
                      <Icon className={`w-6 h-6 ${s.iconColor}`} />
                    </div>
                    <span
                      className={`px-2.5 py-1 rounded-full text-[11px] font-semibold border ${s.badgeClass}`}
                    >
                      {s.level}
                    </span>
                  </div>
                  <h3 className="font-display font-bold text-base text-white">{s.title}</h3>
                  <p className="text-xs text-slate-400 mt-0.5">{s.subtitle}</p>
                  <div className="mt-4 flex items-end justify-between">
                    <span className="font-display text-3xl font-extrabold text-white">
                      {s.score}
                      <span className="text-lg text-slate-400">%</span>
                    </span>
                    <span className="text-[11px] text-emerald-400 font-medium">
                      Live score synced
                    </span>
                  </div>
                  <div className="mt-3 h-2 w-full rounded-full bg-slate-800/90 overflow-hidden">
                    <div
                      className={`h-full rounded-full bg-gradient-to-r ${s.barGradient}`}
                      style={{ width: `${Math.max(4, s.score)}%` }}
                    />
                  </div>
                </div>

                <Link
                  href={s.href}
                  className={`mt-5 w-full py-2.5 px-3 rounded-xl text-xs font-semibold text-white bg-slate-800/80 hover:bg-gradient-to-r hover:${s.barGradient} border border-slate-700/80 hover:border-transparent transition-all flex items-center justify-center gap-1.5`}
                >
                  Practice Assessment
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            );
          })}
        </div>
      </section>

      {/* 3. DAILY TASKS + FOCUS & WEAK AREAS */}
      <section className="grid grid-cols-1 xl:grid-cols-12 gap-5">
        <div className="xl:col-span-7">
          <DashboardTaskList initialTasks={dailyTasks} userId={user.id} />
        </div>

        <div className="xl:col-span-5 glass-panel rounded-2xl p-5">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="font-display text-lg font-bold text-white">Focus &amp; Weak Areas</h2>
              <p className="text-xs text-slate-400 mt-0.5">AI-identified improvement priorities</p>
            </div>
            <span className="px-2 py-1 rounded-lg bg-rose-500/10 border border-rose-500/20 text-[10px] font-semibold text-rose-300">
              {weakAreas.length} Action Items
            </span>
          </div>

          {weakAreas.length === 0 ? (
            <div className="rounded-xl border border-dashed border-slate-700 p-6 text-center space-y-3">
              <p className="text-xs text-slate-400">
                Complete a Coding, Communication, or Reading assessment to surface AI improvement
                priorities.
              </p>
              <Link
                href="/learning-path"
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-cyan-400 hover:text-cyan-300"
              >
                Open Learning Path &rarr;
              </Link>
            </div>
          ) : (
            <div className="space-y-3">
              {weakAreas.map((area, idx) => (
                <div
                  key={area}
                  className={`p-4 rounded-xl bg-slate-900/60 border border-slate-800/80 border-l-4 ${
                    idx === 0
                      ? 'border-l-rose-500'
                      : idx === 1
                        ? 'border-l-amber-500'
                        : 'border-l-cyan-500'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2 mb-2">
                    <h4 className="text-sm font-semibold text-white">{area}</h4>
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-semibold border shrink-0 ${
                        idx === 0
                          ? 'bg-rose-500/15 text-rose-300 border-rose-500/30'
                          : 'bg-amber-500/15 text-amber-300 border-amber-500/30'
                      }`}
                    >
                      {idx === 0 ? 'High Priority' : 'Focus Area'}
                    </span>
                  </div>
                  <p className="text-xs text-slate-300/90 leading-relaxed bg-slate-950/50 p-2.5 rounded-lg border border-slate-800/70">
                    Recommended: Practice targeted drills on this area and ask the AI Tutor for a
                    worked step-by-step example.
                  </p>
                  <Link
                    href="/learning-path"
                    className="mt-3 text-xs font-semibold text-cyan-400 hover:text-cyan-300 inline-flex items-center gap-1 transition"
                  >
                    Open Adaptive Plan
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* 4. WEEKLY ACTIVITY CHART + STREAK HEATMAP */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-8 glass-panel rounded-2xl p-5">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-5">
            <div>
              <h2 className="font-display text-lg font-bold text-white">Weekly Learning Activity</h2>
              <p className="text-xs text-slate-400">
                Completed assessments &amp; tasks over the last 7 days &middot; Hover bars for XP
              </p>
            </div>
            <span className="px-2.5 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/25 text-[11px] font-semibold text-emerald-300">
              {assessments.length} Total Assessments
            </span>
          </div>

          <div className="flex items-end justify-between gap-2 pt-8">
            {weeklyBars.map((b) => {
              const heightPct = Math.max(14, Math.round((b.activities / maxActivity) * 100));
              return (
                <div
                  key={b.day}
                  className="relative flex flex-col items-center flex-1 group"
                >
                  <div className="opacity-0 group-hover:opacity-100 absolute -top-11 left-1/2 -translate-x-1/2 px-2.5 py-1 rounded-lg bg-slate-950 border border-slate-700 text-[10px] whitespace-nowrap shadow-xl transition pointer-events-none z-10">
                    <div className="font-semibold text-white">{b.activities} completed</div>
                    <div className="text-cyan-400">+{b.xp} XP</div>
                  </div>
                  <div className="w-full h-36 flex items-end justify-center px-1">
                    <div
                      className="w-full max-w-[34px] rounded-t-lg bg-gradient-to-t from-blue-600 via-violet-500 to-cyan-400 opacity-85 group-hover:opacity-100 group-hover:shadow-[0_0_16px_rgba(59,130,246,0.5)] transition-all duration-300"
                      style={{ height: `${heightPct}%` }}
                    />
                  </div>
                  <span className="mt-2 text-[11px] font-medium text-slate-400 group-hover:text-white transition">
                    {b.day}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        <div className="lg:col-span-4 glass-panel rounded-2xl p-5 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-3">
              <h2 className="font-display text-lg font-bold text-white">Streak Heatmap</h2>
              <span className="text-xs font-semibold text-orange-300">
                🔥 {profile.streak_days} Days
              </span>
            </div>
            <p className="text-xs text-slate-400 mb-4">
              Your last 14 days of recorded learning sessions.
            </p>
            <div className="grid grid-cols-7 gap-2">
              {heatmapCells.map((cell) => {
                const cls =
                  cell.count >= 2
                    ? 'bg-gradient-to-br from-cyan-400 to-blue-500 shadow-[0_0_8px_rgba(6,182,212,0.45)]'
                    : cell.count === 1
                      ? 'bg-blue-500/55 border border-blue-400/30'
                      : 'bg-slate-800/80 border border-slate-700/50';
                return (
                  <div
                    key={cell.dateKey}
                    className={`h-6 rounded-md ${cls}`}
                    title={`${cell.dateKey}: ${cell.count} activities`}
                  />
                );
              })}
            </div>
            <div className="flex items-center justify-between mt-3 text-[10px] text-slate-500">
              <span>Less active</span>
              <div className="flex items-center gap-1">
                <span className="w-2.5 h-2.5 rounded bg-slate-800" />
                <span className="w-2.5 h-2.5 rounded bg-blue-500/55" />
                <span className="w-2.5 h-2.5 rounded bg-cyan-400" />
              </div>
              <span>More active</span>
            </div>
          </div>

          <div className="mt-5 p-3 rounded-xl bg-gradient-to-r from-blue-500/10 to-violet-500/10 border border-blue-500/20">
            <div className="text-xs font-semibold text-white">Personalized AI Tip</div>
            <div className="text-[11px] text-slate-300 mt-0.5">
              Mix one Coding challenge with a 60-second Speaking drill daily for balanced mastery.
            </div>
          </div>
        </div>
      </section>

      {/* 5. RECENT ASSESSMENTS + ACHIEVEMENT BADGES */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-7 glass-panel rounded-2xl p-5 overflow-x-auto">
          <div className="flex items-center justify-between mb-3">
            <h2 className="font-display text-lg font-bold text-white">Recent Assessment Summary</h2>
            <Link href="/history" className="text-xs font-medium text-cyan-400 hover:text-cyan-300">
              Full History &rarr;
            </Link>
          </div>

          {latestFive.length === 0 ? (
            <p className="text-xs text-slate-400 py-8 text-center">
              No assessments submitted yet. Start with Coding, Communication, or Reading tests!
            </p>
          ) : (
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-800 text-[11px] uppercase tracking-wider text-slate-500">
                  <th className="pb-2.5 pr-3">Assessment</th>
                  <th className="pb-2.5 px-2 hidden sm:table-cell">Category</th>
                  <th className="pb-2.5 px-2">Score</th>
                  <th className="pb-2.5 px-2 hidden md:table-cell">Date</th>
                  <th className="pb-2.5 pl-2 text-right">Status</th>
                </tr>
              </thead>
              <tbody>
                {latestFive.map((a) => (
                  <tr
                    key={a.id}
                    className="border-b border-slate-800/60 last:border-0 hover:bg-slate-800/30 transition"
                  >
                    <td className="py-3 pr-3 text-xs font-medium text-white">{a.title}</td>
                    <td className="py-3 px-2 text-xs text-slate-400 capitalize hidden sm:table-cell">
                      {a.type}
                    </td>
                    <td className="py-3 px-2 text-xs font-bold text-cyan-300">{a.score}%</td>
                    <td className="py-3 px-2 text-[11px] text-slate-400 hidden md:table-cell">
                      {new Date(a.created_at).toLocaleDateString()}
                    </td>
                    <td className="py-3 pl-2 text-right">
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">
                        {a.score >= 85 ? 'Excellent' : a.score >= 60 ? 'Passed' : 'Reviewed'}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

        <div className="lg:col-span-5 glass-panel rounded-2xl p-5">
          <div className="flex items-center justify-between mb-3">
            <h2 className="font-display text-lg font-bold text-white">Achievement Badges</h2>
            <span className="text-xs text-slate-400">
              {unlockedCount} / {badges.length} Unlocked
            </span>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
            {badges.map((b) => (
              <div
                key={b.name}
                className={`p-3 rounded-xl border text-center transition ${
                  b.unlocked
                    ? 'bg-slate-900/70 border-blue-500/25 hover:border-cyan-400/50 hover:shadow-[0_0_16px_rgba(6,182,212,0.18)]'
                    : 'bg-slate-950/40 border-slate-800/60 opacity-50 grayscale'
                }`}
              >
                <div className="text-2xl mb-1">{b.icon}</div>
                <div className="text-[11px] font-semibold text-white truncate">{b.name}</div>
                <div className="text-[10px] text-slate-400 truncate mt-0.5">{b.desc}</div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
