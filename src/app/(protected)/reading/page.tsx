'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { BookOpen, Loader2, Sparkles, Volume2 } from 'lucide-react';
import { AIFeedbackCard } from '@/components/learning/AIFeedbackCard';
import type { AIFeedbackPayload } from '@/types/database';

interface ReadingPassage {
  id: string;
  title: string;
  passage: string;
  questions: Array<{
    id: string;
    question: string;
    options: string[];
    correct: string;
  }>;
}

const PASSAGES: ReadingPassage[] = [
  {
    id: 'ai-tutors',
    title: 'How Adaptive Learning Systems Personalize Education',
    passage:
      'Traditional classrooms often follow a single pace for every learner, leaving advanced students unchallenged and struggling students behind. Modern AI-enabled learning platforms address this gap by continuously modeling each student’s mastery across coding, reading, and communication. When a learner repeatedly misses edge cases in array problems or hesitates in spoken explanations, the system isolates the underlying bottleneck and assigns targeted micro-tasks. Over time, this tight feedback loop turns passive studying into deliberate, measurable skill building.',
    questions: [
      {
        id: 'q1',
        question: 'What core problem in traditional classrooms does the passage highlight?',
        options: [
          'Too much coding homework',
          'A single uniform pace for all learners',
          'Lack of internet access',
          'Excessive group projects',
        ],
        correct: 'A single uniform pace for all learners',
      },
      {
        id: 'q2',
        question: 'How do AI platforms respond when a student struggles in a specific area?',
        options: [
          'They skip the topic completely',
          'They assign targeted micro-tasks around the bottleneck',
          'They delete the student’s history',
          'They switch to video-only lectures',
        ],
        correct: 'They assign targeted micro-tasks around the bottleneck',
      },
      {
        id: 'q3',
        question: 'What is the main result of a tight AI feedback loop according to the author?',
        options: [
          'Passive studying becomes deliberate, measurable skill building',
          'Students no longer need to practice daily',
          'Exams become completely optional',
          'Teachers are replaced permanently',
        ],
        correct: 'Passive studying becomes deliberate, measurable skill building',
      },
    ],
  },
  {
    id: 'caching-basics',
    title: 'Why Caching Speeds Up Modern Web Applications',
    passage:
      'Every time a web server queries a database or calls an external API, the round trip consumes milliseconds and compute resources. Caching stores frequently requested results in fast memory so subsequent requests can be served immediately without repeating expensive work. However, developers must carefully design cache invalidation rules; otherwise, users may view stale data after an update occurs.',
    questions: [
      {
        id: 'q1',
        question: 'Why does caching improve web application performance?',
        options: [
          'It eliminates the need for a frontend',
          'It serves frequent results from fast memory instead of repeating expensive work',
          'It increases database size',
          'It disables authentication checks',
        ],
        correct: 'It serves frequent results from fast memory instead of repeating expensive work',
      },
      {
        id: 'q2',
        question: 'What risk arises if cache invalidation rules are poorly designed?',
        options: [
          'Users may see outdated (stale) data',
          'CSS styles stop loading',
          'The compiler crashes',
          'Passwords become shorter',
        ],
        correct: 'Users may see outdated (stale) data',
      },
    ],
  },
];

export default function ReadingPage() {
  const router = useRouter();
  const [selectedId, setSelectedId] = useState(PASSAGES[0].id);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [summary, setSummary] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [aiResult, setAiResult] = useState<{
    score: number;
    feedback: AIFeedbackPayload;
    aiPowered: boolean;
  } | null>(null);

  const passage = PASSAGES.find((p) => p.id === selectedId) ?? PASSAGES[0];

  function readAloud() {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(passage.passage);
    u.rate = 0.95;
    window.speechSynthesis.speak(u);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    try {
      const correctCount = passage.questions.filter(
        (q) => answers[q.id] === q.correct
      ).length;
      const mcqScore = Math.round((correctCount / passage.questions.length) * 100);

      const res = await fetch('/api/assessments/reading', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          passageTitle: passage.title,
          passage: passage.passage,
          mcqScore,
          answers,
          studentSummary: summary,
          durationSeconds: 180,
        }),
      });
      const data = (await res.json()) as {
        score: number;
        feedback: AIFeedbackPayload;
        aiPowered: boolean;
      };
      setAiResult(data);
      router.refresh();
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="space-y-6 max-w-4xl">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <BookOpen className="h-6 w-6 text-emerald-400" />
            Reading &amp; Comprehension Assessment
          </h1>
          <p className="text-sm text-slate-400 mt-1">
            Read the passage, answer comprehension questions, and write a brief summary for AI
            review.
          </p>
        </div>

        <select
          value={selectedId}
          onChange={(e) => {
            setSelectedId(e.target.value);
            setAnswers({});
            setSummary('');
            setAiResult(null);
          }}
          className="rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-slate-100"
        >
          {PASSAGES.map((p) => (
            <option key={p.id} value={p.id}>
              {p.title}
            </option>
          ))}
        </select>
      </div>

      <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-6 space-y-4">
        <div className="flex items-center justify-between gap-3">
          <h2 className="font-semibold text-lg text-emerald-300">{passage.title}</h2>
          <button
            type="button"
            onClick={readAloud}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-950 px-3 py-1.5 text-xs font-medium text-slate-200 hover:bg-slate-800 cursor-pointer"
          >
            <Volume2 className="h-4 w-4 text-emerald-400" />
            Read Aloud (TTS)
          </button>
        </div>
        <p className="text-sm sm:text-base text-slate-200 leading-relaxed">{passage.passage}</p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="rounded-2xl border border-slate-800 bg-slate-900/70 p-6 space-y-6"
      >
        {passage.questions.map((q, idx) => (
          <div key={q.id} className="space-y-2.5">
            <div className="text-sm font-medium text-slate-100">
              {idx + 1}. {q.question}
            </div>
            <div className="grid sm:grid-cols-2 gap-2.5">
              {q.options.map((opt) => (
                <label
                  key={opt}
                  className={`flex items-center gap-2.5 rounded-xl border p-3 text-xs cursor-pointer transition ${
                    answers[q.id] === opt
                      ? 'border-emerald-500 bg-emerald-500/10 text-emerald-200'
                      : 'border-slate-800 bg-slate-950/60 text-slate-300 hover:border-slate-700'
                  }`}
                >
                  <input
                    type="radio"
                    name={q.id}
                    value={opt}
                    checked={answers[q.id] === opt}
                    onChange={() => setAnswers((prev) => ({ ...prev, [q.id]: opt }))}
                    className="accent-emerald-500"
                  />
                  <span>{opt}</span>
                </label>
              ))}
            </div>
          </div>
        ))}

        <div>
          <label className="block text-sm font-medium text-slate-200 mb-1.5">
            Write a 2–3 sentence summary in your own words
          </label>
          <textarea
            rows={4}
            required
            value={summary}
            onChange={(e) => setSummary(e.target.value)}
            placeholder="Summarize the main idea and key takeaway..."
            className="w-full rounded-xl border border-slate-700 bg-slate-950 p-3.5 text-sm text-slate-100 placeholder:text-slate-500 focus:border-emerald-500 focus:outline-none"
          />
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-emerald-500 disabled:opacity-60 transition cursor-pointer"
        >
          {submitting ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Sparkles className="h-4 w-4" />
          )}
          {submitting ? 'Analyzing Comprehension...' : 'Submit Reading Assessment'}
        </button>
      </form>

      {aiResult && (
        <AIFeedbackCard
          score={aiResult.score}
          feedback={aiResult.feedback}
          aiPowered={aiResult.aiPowered}
        />
      )}
    </div>
  );
}
