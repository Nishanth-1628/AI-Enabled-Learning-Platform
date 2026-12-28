'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { CheckCircle2, Circle, Clock, Loader2, Sparkles } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import type { DailyTask } from '@/types/database';

export function DailyTasksClient({
  initialTasks,
  userId,
}: {
  initialTasks: DailyTask[];
  userId: string;
}) {
  const router = useRouter();
  const [tasks, setTasks] = useState<DailyTask[]>(initialTasks);
  const [generating, setGenerating] = useState(false);

  async function toggleTask(task: DailyTask) {
    const nextStatus = task.status === 'completed' ? 'pending' : 'completed';
    const supabase = createClient();

    setTasks((prev) =>
      prev.map((t) => (t.id === task.id ? { ...t, status: nextStatus } : t))
    );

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

  async function generateNewTasks() {
    setGenerating(true);
    try {
      const res = await fetch('/api/learning-path/generate', { method: 'POST' });
      const data = (await res.json()) as { dailyTasks?: DailyTask[] };
      if (data.dailyTasks && data.dailyTasks.length > 0) {
        setTasks((prev) => [...data.dailyTasks!, ...prev]);
      }
      router.refresh();
    } finally {
      setGenerating(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">Daily Learning Tasks</h1>
          <p className="text-sm text-slate-400 mt-1">
            AI-curated daily activities across coding, English communication, and reading.
          </p>
        </div>

        <button
          type="button"
          onClick={generateNewTasks}
          disabled={generating}
          className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-500 disabled:opacity-60 transition cursor-pointer"
        >
          {generating ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Sparkles className="h-4 w-4" />
          )}
          {generating ? 'Generating...' : 'Generate AI Tasks'}
        </button>
      </div>

      {tasks.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-800 p-10 text-center space-y-3">
          <p className="text-slate-400 text-sm">
            No daily tasks yet. Click &ldquo;Generate AI Tasks&rdquo; to create today&apos;s plan.
          </p>
        </div>
      ) : (
        <div className="grid gap-3">
          {tasks.map((task) => (
            <button
              key={task.id}
              type="button"
              onClick={() => toggleTask(task)}
              className="w-full text-left rounded-2xl border border-slate-800 bg-slate-900/60 p-5 flex items-start gap-4 hover:border-slate-700 transition cursor-pointer"
            >
              {task.status === 'completed' ? (
                <CheckCircle2 className="h-6 w-6 text-emerald-400 shrink-0 mt-0.5" />
              ) : (
                <Circle className="h-6 w-6 text-slate-500 shrink-0 mt-0.5" />
              )}
              <div className="flex-1 space-y-1">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span
                    className={`font-semibold text-base ${
                      task.status === 'completed' ? 'line-through text-slate-500' : 'text-white'
                    }`}
                  >
                    {task.title}
                  </span>
                  <div className="flex items-center gap-2 text-xs">
                    <span className="rounded-full border border-slate-700 px-2.5 py-0.5 capitalize text-slate-300">
                      {task.category}
                    </span>
                    <span className="rounded-full border border-indigo-500/30 bg-indigo-500/10 px-2.5 py-0.5 text-indigo-300">
                      +{task.xp_reward} XP
                    </span>
                    <span className="inline-flex items-center gap-1 text-slate-400">
                      <Clock className="h-3.5 w-3.5" />
                      {task.estimated_minutes}m
                    </span>
                  </div>
                </div>
                <p className="text-sm text-slate-400">{task.description}</p>
              </div>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
