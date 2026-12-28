import { AlertCircle, CheckCircle2, Lightbulb, Sparkles } from 'lucide-react';
import type { AIFeedbackPayload } from '@/types/database';

export function AIFeedbackCard({
  score,
  feedback,
  aiPowered,
}: {
  score: number;
  feedback: AIFeedbackPayload;
  aiPowered?: boolean;
}) {
  return (
    <div className="rounded-2xl border border-indigo-500/30 bg-slate-900/80 p-6 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div className="h-9 w-9 rounded-xl bg-indigo-500/20 flex items-center justify-center text-indigo-300">
            <Sparkles className="h-5 w-5" />
          </div>
          <div>
            <h3 className="font-semibold text-base text-white">AI Evaluation &amp; Feedback</h3>
            <p className="text-xs text-slate-400">
              {aiPowered === false
                ? 'Heuristic review (add GEMINI_API_KEY for full Gemini AI feedback)'
                : 'Analyzed by Gemini AI'}
            </p>
          </div>
        </div>
        <div className="rounded-xl bg-indigo-600/20 border border-indigo-400/40 px-4 py-2 text-center">
          <div className="text-xs text-indigo-300">Score</div>
          <div className="text-xl font-bold text-white">{score}%</div>
        </div>
      </div>

      <p className="text-sm text-slate-200 leading-relaxed">{feedback.summary}</p>

      {feedback.subscores && Object.keys(feedback.subscores).length > 0 && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {Object.entries(feedback.subscores).map(([key, val]) => (
            <div
              key={key}
              className="rounded-xl border border-slate-800 bg-slate-950/60 p-3 text-center"
            >
              <div className="text-[11px] uppercase tracking-wide text-slate-400">
                {key.replaceAll('_', ' ')}
              </div>
              <div className="text-lg font-semibold text-slate-100 mt-0.5">{val}%</div>
            </div>
          ))}
        </div>
      )}

      <div className="grid md:grid-cols-3 gap-4 text-sm">
        <div className="rounded-xl border border-emerald-500/25 bg-emerald-500/5 p-4 space-y-2">
          <div className="flex items-center gap-1.5 font-semibold text-emerald-300">
            <CheckCircle2 className="h-4 w-4" />
            Strengths
          </div>
          <ul className="space-y-1.5 text-slate-300 text-xs list-disc pl-4">
            {feedback.strengths.map((s, idx) => (
              <li key={idx}>{s}</li>
            ))}
          </ul>
        </div>

        <div className="rounded-xl border border-amber-500/25 bg-amber-500/5 p-4 space-y-2">
          <div className="flex items-center gap-1.5 font-semibold text-amber-300">
            <AlertCircle className="h-4 w-4" />
            Weak Areas
          </div>
          <ul className="space-y-1.5 text-slate-300 text-xs list-disc pl-4">
            {feedback.weaknesses.map((w, idx) => (
              <li key={idx}>{w}</li>
            ))}
          </ul>
        </div>

        <div className="rounded-xl border border-cyan-500/25 bg-cyan-500/5 p-4 space-y-2">
          <div className="flex items-center gap-1.5 font-semibold text-cyan-300">
            <Lightbulb className="h-4 w-4" />
            Suggestions
          </div>
          <ul className="space-y-1.5 text-slate-300 text-xs list-disc pl-4">
            {feedback.suggestions.map((tip, idx) => (
              <li key={idx}>{tip}</li>
            ))}
          </ul>
        </div>
      </div>

      {feedback.improvedExample && (
        <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-4 space-y-1.5">
          <div className="text-xs font-semibold text-indigo-300">Improved Reference Example</div>
          <pre className="text-xs text-slate-200 whitespace-pre-wrap font-mono leading-relaxed">
            {feedback.improvedExample}
          </pre>
        </div>
      )}
    </div>
  );
}
