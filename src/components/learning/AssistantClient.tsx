'use client';

import { useEffect, useRef, useState } from 'react';
import { Bot, Loader2, Send, User } from 'lucide-react';
import type { AssistantMessage } from '@/types/database';

const QUICK_PROMPTS = [
  'Explain Big-O notation with a simple JavaScript example',
  'How can I speak more fluently in technical interviews?',
  'Give me 3 tips to understand dense reading passages faster',
];

export function AssistantClient({ initialMessages }: { initialMessages: AssistantMessage[] }) {
  const [messages, setMessages] = useState<
    Array<{ id: string; role: 'user' | 'assistant'; content: string }>
  >(initialMessages);
  const [topic, setTopic] = useState('coding');
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const idCounterRef = useRef(0);
  const endRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, [messages, loading]);

  async function sendQuestion(questionText: string) {
    const trimmed = questionText.trim();
    if (!trimmed || loading) return;

    idCounterRef.current += 1;
    const tempUserId = `user-${idCounterRef.current}`;
    setMessages((prev) => [...prev, { id: tempUserId, role: 'user', content: trimmed }]);
    setInput('');
    setLoading(true);

    try {
      const res = await fetch('/api/assistant', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ question: trimmed, topic }),
      });

      const raw = await res.text();
      let data: { reply?: string; error?: string } = {};
      try {
        data = JSON.parse(raw) as { reply?: string; error?: string };
      } catch {
        data = { error: `Unexpected server response (${res.status}). Please refresh and try again.` };
      }

      idCounterRef.current += 1;
      setMessages((prev) => [
        ...prev,
        {
          id: `ai-${idCounterRef.current}`,
          role: 'assistant',
          content: data.reply || data.error || `Request failed (${res.status}).`,
        },
      ]);
    } catch (err) {
      idCounterRef.current += 1;
      setMessages((prev) => [
        ...prev,
        {
          id: `ai-${idCounterRef.current}`,
          role: 'assistant',
          content:
            err instanceof Error
              ? `Network error: ${err.message}`
              : 'Could not reach the AI Assistant server.',
        },
      ]);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-5 max-w-4xl">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <Bot className="h-6 w-6 text-indigo-400" />
            AI Student Assistant
          </h1>
          <p className="text-sm text-slate-400 mt-1">
            Ask doubts in coding, English communication, or reading comprehension for simple
            explanations and examples.
          </p>
        </div>

        <select
          value={topic}
          onChange={(e) => setTopic(e.target.value)}
          className="rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-slate-100"
        >
          <option value="coding">Coding &amp; Logic</option>
          <option value="english">English Communication</option>
          <option value="reading">Reading &amp; Comprehension</option>
          <option value="career">Interview Prep</option>
        </select>
      </div>

      <div className="flex flex-wrap gap-2">
        {QUICK_PROMPTS.map((q) => (
          <button
            key={q}
            type="button"
            disabled={loading}
            onClick={() => sendQuestion(q)}
            className="rounded-full border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs text-slate-300 hover:border-indigo-500/40 hover:text-indigo-200 disabled:opacity-50 transition cursor-pointer"
          >
            {q}
          </button>
        ))}
      </div>

      <div className="rounded-2xl border border-slate-800 bg-slate-900/70 flex flex-col h-[520px]">
        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          {messages.length === 0 && (
            <div className="text-center text-sm text-slate-400 py-16">
              Ask any question below—your conversation is saved securely in Supabase.
            </div>
          )}
          {messages.map((m) => (
            <div
              key={m.id}
              className={`flex gap-3 ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              {m.role === 'assistant' && (
                <div className="h-8 w-8 rounded-lg bg-indigo-500/20 flex items-center justify-center text-indigo-300 shrink-0">
                  <Bot className="h-4 w-4" />
                </div>
              )}
              <div
                className={`max-w-[82%] rounded-2xl px-4 py-3 text-sm whitespace-pre-wrap leading-relaxed ${
                  m.role === 'user'
                    ? 'bg-indigo-600 text-white'
                    : 'bg-slate-950/80 border border-slate-800 text-slate-200'
                }`}
              >
                {m.content}
              </div>
              {m.role === 'user' && (
                <div className="h-8 w-8 rounded-lg bg-slate-800 flex items-center justify-center text-slate-300 shrink-0">
                  <User className="h-4 w-4" />
                </div>
              )}
            </div>
          ))}
          {loading && (
            <div className="flex items-center gap-2 text-xs text-slate-400">
              <Loader2 className="h-4 w-4 animate-spin text-indigo-400" />
              Thinking...
            </div>
          )}
          <div ref={endRef} />
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            sendQuestion(input);
          }}
          className="border-t border-slate-800 p-3 flex gap-2"
        >
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask a doubt (e.g., How does async/await work?)"
            className="flex-1 rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm text-slate-100 placeholder:text-slate-500 focus:border-indigo-500 focus:outline-none"
          />
          <button
            type="submit"
            disabled={loading || !input.trim()}
            className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-500 disabled:opacity-50 transition cursor-pointer"
          >
            <Send className="h-4 w-4" />
            Send
          </button>
        </form>
      </div>
    </div>
  );
}
