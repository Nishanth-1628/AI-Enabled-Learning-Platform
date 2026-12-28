'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Check, Clock } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import type { DailyTask } from '@/types/database';

const categoryStyles: Record<string, string> = {
  coding: 'bg-blue-500/15 text-blue-300 border-blue-500/30',
  communication: 'bg-violet-500/15 text-violet-300 border-violet-500/30',
  reading: 'bg-cyan-500/15 text-cyan-300 border-cyan-500/30',
  concept: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30',
};

export function DashboardTaskList({
  initialTasks,
  userId,
}: {
  initialTasks: DailyTask[];
  userId: string;
}) {
  const router = useRouter();
  const [tasks, setTasks] = useState<DailyTask[]>(initialTasks);
  const [toast, setToast] = useState<string | null>(null);

  const completedCount = tasks.filter((t) => t.status === 'completed').length;
  const totalCount = tasks.length;
  const taskPct = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;

  async function toggleTask(task: DailyTask) {
    const nextStatus = task.status === 'completed' ? 'pending' : 'completed';
    setTasks((prev) =>
      prev.map((t) => (t.id === task.id ? { ...t, status: nextStatus } : t))
    );
    setToast(
      nextStatus === 'completed'
        ? `Task completed! +${task.xp_reward} XP`
        : 'Task marked pending'
    );
    setTimeout(() => setToast(null), 2500);

    const supabase = createClient();
    await supabase
      .from('daily_tasks')
      .update({
        status: nextStatus,
        completed_at: nextStatus === 'completed' ? new Date().toISOString() : null,
      })
      .eq('id', task.id)
      .eq('user_id', userId);

    router.refresh();
  }

  return (
    <div className="glass-panel rounded-2xl p-5 relative">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
        <div>
          <h2 className="font-display text-lg font-bold text-white">Daily Learning Tasks</h2>
          <p className="text-xs text-slate-400 mt-0.5">
            {completedCount} of {totalCount} completed &middot; {taskPct}% daily goal
          </p>
        </div>
        <Link
          href="/daily-tasks"
          className="px-3 py-1.5 rounded-lg text-xs font-semibold text-blue-300 bg-blue-500/10 hover:bg-blue-500/20 border border-blue-500/25 transition"
        >
          Manage Tasks
        </Link>
      </div>

      <div className="h-2 w-full rounded-full bg-slate-800/90 overflow-hidden mb-4">
        <div
          className="h-full rounded-full bg-gradient-to-r from-blue-500 via-violet-500 to-cyan-400 transition-all duration-700"
          style={{ width: `${taskPct}%` }}
        />
      </div>

      {tasks.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-700 p-6 text-center space-y-3">
          <p className="text-xs text-slate-400">No daily tasks generated yet.</p>
          <Link
            href="/daily-tasks"
            className="inline-flex items-center rounded-xl bg-gradient-to-r from-blue-600 to-violet-600 px-4 py-2 text-xs font-semibold text-white"
          >
            Generate AI Daily Tasks
          </Link>
        </div>
      ) : (
        <div className="space-y-3">
          {tasks.map((task) => {
            const done = task.status === 'completed';
            return (
              <div
                key={task.id}
                className="p-3.5 rounded-xl bg-slate-900/55 border border-slate-800/80 hover:border-blue-500/30 transition"
              >
                <button
                  type="button"
                  onClick={() => toggleTask(task)}
                  className="w-full text-left flex items-start gap-3 cursor-pointer"
                >
                  <span
                    className={`mt-0.5 w-5 h-5 rounded-md border flex items-center justify-center shrink-0 transition ${
                      done
                        ? 'bg-gradient-to-br from-blue-500 to-violet-600 border-transparent shadow-[0_0_12px_rgba(59,130,246,0.45)]'
                        : 'border-slate-600 bg-slate-900'
                    }`}
                  >
                    {done && <Check className="w-3.5 h-3.5 text-white stroke-[3]" />}
                  </span>

                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`text-sm font-semibold transition ${
                          done ? 'line-through text-slate-500' : 'text-white'
                        }`}
                      >
                        {task.title}
                      </span>
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-semibold border capitalize ${
                          categoryStyles[task.category] ?? categoryStyles.coding
                        }`}
                      >
                        {task.category}
                      </span>
                    </div>
                    <p className="text-xs text-slate-400 mt-1 leading-relaxed">
                      {task.description}
                    </p>
                    <div className="mt-2.5 flex items-center gap-4 text-[11px] text-slate-400">
                      <span className="flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5 text-slate-500" />
                        {task.estimated_minutes} min
                      </span>
                      <span className="text-violet-300 font-medium">+{task.xp_reward} XP</span>
                      <div className="flex-1 max-w-[120px] h-1.5 rounded-full bg-slate-800 overflow-hidden hidden sm:block">
                        <div
                          className="h-full rounded-full bg-gradient-to-r from-blue-500 to-cyan-400"
                          style={{ width: done ? '100%' : '20%' }}
                        />
                      </div>
                    </div>
                  </div>
                </button>
              </div>
            );
          })}
        </div>
      )}

      {toast && (
        <div className="mt-3 rounded-xl border border-emerald-500/35 bg-emerald-500/10 px-3 py-2 text-xs text-emerald-200">
          {toast}
        </div>
      )}
    </div>
  );
}
