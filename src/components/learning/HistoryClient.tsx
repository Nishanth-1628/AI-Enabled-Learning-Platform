'use client';

import { useState } from 'react';
import { History } from 'lucide-react';
import { AIFeedbackCard } from '@/components/learning/AIFeedbackCard';
import type { AssessmentRecord, AssessmentType } from '@/types/database';

export function HistoryClient({ records }: { records: AssessmentRecord[] }) {
  const [filter, setFilter] = useState<'all' | AssessmentType>('all');
  const [expandedId, setExpandedId] = useState<string | null>(records[0]?.id ?? null);

  const filtered =
    filter === 'all' ? records : records.filter((r) => r.type === filter);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <History className="h-6 w-6 text-indigo-400" />
            Assessment History Management
          </h1>
          <p className="text-sm text-slate-400 mt-1">
            Review previous coding, communication, reading, and initial skill evaluations.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          {(['all', 'coding', 'communication', 'reading', 'initial'] as const).map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setFilter(tab)}
              className={`rounded-xl px-3 py-1.5 text-xs font-medium capitalize transition cursor-pointer ${
                filter === tab
                  ? 'bg-indigo-600 text-white'
                  : 'border border-slate-700 bg-slate-900 text-slate-300 hover:bg-slate-800'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-800 p-10 text-center text-sm text-slate-400">
          No assessment records found for this filter.
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((item) => {
            const open = expandedId === item.id;
            return (
              <div
                key={item.id}
                className="rounded-2xl border border-slate-800 bg-slate-900/60 overflow-hidden"
              >
                <button
                  type="button"
                  onClick={() => setExpandedId(open ? null : item.id)}
                  className="w-full p-5 flex items-center justify-between gap-4 text-left hover:bg-slate-900 transition cursor-pointer"
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs uppercase px-2 py-0.5 rounded-full border border-slate-700 text-slate-300">
                        {item.type}
                      </span>
                      <span className="font-semibold text-white">{item.title}</span>
                    </div>
                    <div className="text-xs text-slate-400 mt-1">
                      {new Date(item.created_at).toLocaleString()}
                    </div>
                  </div>
                  <div className="text-lg font-bold text-indigo-300">{item.score}%</div>
                </button>

                {open && item.ai_feedback && (
                  <div className="p-5 pt-0 border-t border-slate-800/80">
                    <AIFeedbackCard score={item.score} feedback={item.ai_feedback} />
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
