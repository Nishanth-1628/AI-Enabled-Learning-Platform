'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Loader2, Sparkles } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import type { SkillLevel } from '@/types/database';

export default function OnboardingPage() {
  const router = useRouter();
  const [educationLevel, setEducationLevel] = useState('Undergraduate');
  const [targetRole, setTargetRole] = useState('Full-Stack Developer');
  const [preferredLanguage, setPreferredLanguage] = useState('javascript');
  const [codingConfidence, setCodingConfidence] = useState(50);
  const [englishConfidence, setEnglishConfidence] = useState(55);
  const [readingConfidence, setReadingConfidence] = useState(60);
  const [weakFocus, setWeakFocus] = useState('Data Structures & Spoken Fluency');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const supabase = createClient();
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) {
        router.push('/login');
        return;
      }

      const overall = Math.round((codingConfidence + englishConfidence + readingConfidence) / 3);
      const skillLevel: SkillLevel =
        overall >= 80 ? 'advanced' : overall >= 55 ? 'intermediate' : 'beginner';

      const weakAreas = weakFocus
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);

      const { error: updateErr } = await supabase
        .from('student_profiles')
        .update({
          education_level: educationLevel,
          target_role: targetRole,
          preferred_language: preferredLanguage,
          skill_level: skillLevel,
          coding_score: codingConfidence,
          communication_score: englishConfidence,
          reading_score: readingConfidence,
          overall_score: overall,
          streak_days: 1,
          xp_points: 50,
          onboarding_completed: true,
          weak_areas: weakAreas,
        })
        .eq('id', user.id);

      if (updateErr) throw updateErr;

      await supabase.from('assessments').insert({
        user_id: user.id,
        type: 'initial',
        title: 'Initial Skill Baseline Evaluation',
        prompt: `Role: ${targetRole}, Preferred language: ${preferredLanguage}`,
        submission: {
          codingConfidence,
          englishConfidence,
          readingConfidence,
          weakFocus,
        },
        score: overall,
        ai_feedback: {
          summary: `Initial baseline calibrated at ${overall}% (${skillLevel} level).`,
          strengths: ['Completed initial profile & self-assessment'],
          weaknesses: weakAreas,
          suggestions: [
            'Start with today’s AI-generated daily tasks',
            'Take one Coding and one Communication assessment to refine your roadmap',
          ],
        },
      });

      await fetch('/api/learning-path/generate', { method: 'POST' });

      router.push('/dashboard');
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save onboarding.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div className="space-y-2">
        <div className="inline-flex items-center gap-2 rounded-full border border-indigo-400/30 bg-indigo-500/10 px-3 py-1 text-xs text-indigo-300">
          <Sparkles className="h-3.5 w-3.5" />
          Step 2: Initial Skill Evaluation
        </div>
        <h1 className="text-2xl sm:text-3xl font-bold">Calibrate Your AI Learning Profile</h1>
        <p className="text-sm text-slate-400">
          Tell us your goal and current comfort level so SkillPulse AI can generate your personalized
          roadmap and daily tasks.
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="rounded-2xl border border-slate-800 bg-slate-900/70 p-6 space-y-5"
      >
        <div className="grid sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-1.5">
              Education Level
            </label>
            <select
              value={educationLevel}
              onChange={(e) => setEducationLevel(e.target.value)}
              className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm text-slate-100"
            >
              <option>High School</option>
              <option>Undergraduate</option>
              <option>Graduate / Postgraduate</option>
              <option>Job Seeker / Working Professional</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-300 mb-1.5">
              Preferred Programming Language
            </label>
            <select
              value={preferredLanguage}
              onChange={(e) => setPreferredLanguage(e.target.value)}
              className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm text-slate-100"
            >
              <option value="javascript">JavaScript (Instant Sandbox)</option>
              <option value="python">Python</option>
              <option value="typescript">TypeScript</option>
              <option value="java">Java</option>
              <option value="cpp">C++</option>
            </select>
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-300 mb-1.5">
            Target Career Role / Goal
          </label>
          <input
            type="text"
            required
            value={targetRole}
            onChange={(e) => setTargetRole(e.target.value)}
            className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm text-slate-100"
          />
        </div>

        <div className="space-y-4 pt-2">
          <div>
            <div className="flex justify-between text-xs mb-1">
              <span className="text-slate-300 font-medium">Current Coding Comfort</span>
              <span className="text-indigo-300 font-semibold">{codingConfidence}%</span>
            </div>
            <input
              type="range"
              min={15}
              max={95}
              value={codingConfidence}
              onChange={(e) => setCodingConfidence(Number(e.target.value))}
              className="w-full accent-indigo-500"
            />
          </div>

          <div>
            <div className="flex justify-between text-xs mb-1">
              <span className="text-slate-300 font-medium">English Speaking &amp; Communication</span>
              <span className="text-cyan-300 font-semibold">{englishConfidence}%</span>
            </div>
            <input
              type="range"
              min={15}
              max={95}
              value={englishConfidence}
              onChange={(e) => setEnglishConfidence(Number(e.target.value))}
              className="w-full accent-cyan-500"
            />
          </div>

          <div>
            <div className="flex justify-between text-xs mb-1">
              <span className="text-slate-300 font-medium">Reading &amp; Comprehension</span>
              <span className="text-emerald-300 font-semibold">{readingConfidence}%</span>
            </div>
            <input
              type="range"
              min={15}
              max={95}
              value={readingConfidence}
              onChange={(e) => setReadingConfidence(Number(e.target.value))}
              className="w-full accent-emerald-500"
            />
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-300 mb-1.5">
            Areas You Want to Improve (comma-separated)
          </label>
          <input
            type="text"
            value={weakFocus}
            onChange={(e) => setWeakFocus(e.target.value)}
            placeholder="Recursion, Spoken Fluency, Technical Vocabulary"
            className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm text-slate-100"
          />
        </div>

        {error && (
          <div className="rounded-xl border border-rose-500/40 bg-rose-500/10 p-3 text-xs text-rose-200">
            {error}
          </div>
        )}

        <button
          type="submit"
          disabled={loading}
          className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white hover:bg-indigo-500 disabled:opacity-60 transition cursor-pointer"
        >
          {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
          {loading ? 'Generating Your AI Roadmap...' : 'Complete Setup & Generate Plan'}
        </button>
      </form>
    </div>
  );
}
