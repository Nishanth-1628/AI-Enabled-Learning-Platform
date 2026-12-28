'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { CheckCircle2, Circle, Compass, Loader2, Sparkles } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import type { LearningModule, LearningPath } from '@/types/database';

export function LearningPathClient({
  initialPath,
  userId,
}: {
  initialPath: LearningPath | null;
  userId: string;
}) {
  const router = useRouter();
  const [path, setPath] = useState<LearningPath | null>(initialPath);
  const [generating, setGenerating] = useState(false);

  async function generateRoadmap() {
    setGenerating(true);
    try {
      const res = await fetch('/api/learning-path/generate', { method: 'POST' });
      const data = (await res.json()) as { learningPath?: LearningPath };
      if (data.learningPath) {
        setPath(data.learningPath);
      }
      router.refresh();
    } finally {
      setGenerating(false);
    }
  }

  async function toggleModule(modId: string) {
    if (!path) return;
    const updatedModules: LearningModule[] = path.modules.map((m) =>
      m.id === modId ? { ...m, completed: !m.completed } : m
    );
    setPath({ ...path, modules: updatedModules });

    const supabase = createClient();
    await supabase
      .from('learning_paths')
      .update({ modules: updatedModules })
      .eq('id', path.id)
      .eq('user_id', userId);
    router.refresh();
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <Compass className="h-6 w-6 text-indigo-400" />
            Personalized Learning Path
          </h1>
          <p className="text-sm text-slate-400 mt-1">
            Individual 4-week roadmap generated from your skill scores and weak areas.
          </p>
        </div>

        <button
          type="button"
          onClick={generateRoadmap}
          disabled={generating}
          className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-500 disabled:opacity-60 transition cursor-pointer"
        >
          {generating ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Sparkles className="h-4 w-4" />
          )}
          {generating ? 'Building Roadmap...' : 'Regenerate AI Roadmap'}
        </button>
      </div>

      {!path ? (
        <div className="rounded-2xl border border-dashed border-slate-800 p-10 text-center space-y-3">
          <p className="text-sm text-slate-400">
            No personalized roadmap created yet. Click &ldquo;Regenerate AI Roadmap&rdquo; to build
            one now.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-5">
            <h2 className="font-semibold text-lg text-white">{path.title}</h2>
            <p className="text-sm text-slate-400 mt-1">{path.goal}</p>
          </div>

          <div className="grid md:grid-cols-2 gap-4">
            {path.modules.map((mod) => (
              <div
                key={mod.id}
                className="rounded-2xl border border-slate-800 bg-slate-900/60 p-5 space-y-4"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="text-xs font-semibold uppercase tracking-wide text-indigo-300">
                      Week {mod.week} &bull; {mod.focusArea}
                    </div>
                    <h3 className="font-semibold text-base text-white mt-0.5">{mod.title}</h3>
                  </div>
                  <button
                    type="button"
                    onClick={() => toggleModule(mod.id)}
                    className="text-slate-400 hover:text-emerald-400 transition cursor-pointer"
                    aria-label="Toggle module completion"
                  >
                    {mod.completed ? (
                      <CheckCircle2 className="h-6 w-6 text-emerald-400" />
                    ) : (
                      <Circle className="h-6 w-6" />
                    )}
                  </button>
                </div>

                <p className="text-xs text-slate-300 leading-relaxed">{mod.description}</p>

                <div className="flex flex-wrap gap-1.5">
                  {mod.skills.map((skill) => (
                    <span
                      key={skill}
                      className="rounded-md border border-slate-700 bg-slate-950 px-2 py-0.5 text-[11px] text-slate-300"
                    >
                      {skill}
                    </span>
                  ))}
                </div>

                <ul className="space-y-1 text-xs text-slate-400 list-disc pl-4">
                  {mod.actionItems.map((item, i) => (
                    <li key={i}>{item}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
