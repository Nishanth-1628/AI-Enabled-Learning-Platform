'use client';

import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { useRouter } from 'next/navigation';
import { Loader2, Mic, MicOff, Sparkles, Volume2 } from 'lucide-react';
import { AIFeedbackCard } from '@/components/learning/AIFeedbackCard';
import type { AIFeedbackPayload } from '@/types/database';

interface SpeechRecognitionEventLike {
  results: ArrayLike<ArrayLike<{ transcript: string }>>;
}

interface SpeechRecognitionLike {
  continuous: boolean;
  interimResults: boolean;
  lang: string;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  onerror: (() => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

const PROMPTS = [
  {
    title: 'Technical Project Walkthrough',
    prompt:
      'Describe a technical project or problem you solved recently. Explain the challenge, your approach, and what you learned.',
  },
  {
    title: 'Daily Standup & Career Goal',
    prompt:
      'Introduce yourself in English for a software developer interview. Share your strengths and the role you are aiming for.',
  },
  {
    title: 'Explaining AI Simply',
    prompt:
      'Explain how Artificial Intelligence helps students learn faster, using one simple real-world example.',
  },
];

export default function CommunicationPage() {
  const router = useRouter();
  const [promptIndex, setPromptIndex] = useState(0);
  const [transcript, setTranscript] = useState('');
  const [recording, setRecording] = useState(false);
  const [seconds, setSeconds] = useState(0);
  const speechSupported = useSyncExternalStore(
    () => () => {},
    () => {
      const win = window as unknown as {
        SpeechRecognition?: new () => SpeechRecognitionLike;
        webkitSpeechRecognition?: new () => SpeechRecognitionLike;
      };
      return Boolean(win.SpeechRecognition || win.webkitSpeechRecognition);
    },
    () => true
  );
  const [submitting, setSubmitting] = useState(false);
  const [aiResult, setAiResult] = useState<{
    score: number;
    feedback: AIFeedbackPayload;
    aiPowered: boolean;
  } | null>(null);

  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const activePrompt = PROMPTS[promptIndex];

  useEffect(() => {
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
      recognitionRef.current?.stop();
    };
  }, []);

  function speakPrompt() {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(activePrompt.prompt);
    utterance.rate = 0.95;
    utterance.lang = 'en-US';
    window.speechSynthesis.speak(utterance);
  }

  function startRecording() {
    const win = window as unknown as {
      SpeechRecognition?: new () => SpeechRecognitionLike;
      webkitSpeechRecognition?: new () => SpeechRecognitionLike;
    };
    const SpeechRec = win.SpeechRecognition || win.webkitSpeechRecognition;
    if (!SpeechRec) {
      return;
    }

    const recognition = new SpeechRec();
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.lang = 'en-US';

    recognition.onresult = (event) => {
      let text = '';
      for (let i = 0; i < event.results.length; i++) {
        text += `${event.results[i][0].transcript} `;
      }
      setTranscript(text.trim());
    };

    recognition.onerror = () => {
      setRecording(false);
      if (timerRef.current) clearInterval(timerRef.current);
    };

    recognition.onend = () => {
      setRecording(false);
      if (timerRef.current) clearInterval(timerRef.current);
    };

    recognitionRef.current = recognition;
    setSeconds(0);
    setRecording(true);
    recognition.start();
    timerRef.current = setInterval(() => setSeconds((s) => s + 1), 1000);
  }

  function stopRecording() {
    recognitionRef.current?.stop();
    setRecording(false);
    if (timerRef.current) clearInterval(timerRef.current);
  }

  async function handleSubmit() {
    if (!transcript.trim()) return;
    setSubmitting(true);
    try {
      const res = await fetch('/api/assessments/communication', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: activePrompt.title,
          prompt: activePrompt.prompt,
          transcript,
          durationSeconds: Math.max(15, seconds),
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
            <Mic className="h-6 w-6 text-cyan-400" />
            English Communication Assessment
          </h1>
          <p className="text-sm text-slate-400 mt-1">
            Practice speaking with Speech Recognition &amp; Text-to-Speech, evaluated by AI for
            fluency, grammar, and clarity.
          </p>
        </div>

        <select
          value={promptIndex}
          onChange={(e) => {
            setPromptIndex(Number(e.target.value));
            setTranscript('');
            setAiResult(null);
          }}
          className="rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-slate-100"
        >
          {PROMPTS.map((p, i) => (
            <option key={p.title} value={i}>
              {p.title}
            </option>
          ))}
        </select>
      </div>

      <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="font-semibold text-base text-cyan-300">{activePrompt.title}</h2>
          <button
            type="button"
            onClick={speakPrompt}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-950 px-3 py-1.5 text-xs font-medium text-slate-200 hover:bg-slate-800 transition cursor-pointer"
          >
            <Volume2 className="h-4 w-4 text-cyan-400" />
            Listen to Prompt (TTS)
          </button>
        </div>
        <p className="text-sm text-slate-200 leading-relaxed">{activePrompt.prompt}</p>

        <div className="flex flex-wrap items-center gap-3 pt-2">
          {!recording ? (
            <button
              type="button"
              onClick={startRecording}
              disabled={!speechSupported}
              className="inline-flex items-center gap-2 rounded-xl bg-cyan-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-cyan-500 disabled:opacity-50 transition cursor-pointer"
            >
              <Mic className="h-4 w-4" />
              Start Speaking
            </button>
          ) : (
            <button
              type="button"
              onClick={stopRecording}
              className="inline-flex items-center gap-2 rounded-xl bg-rose-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-rose-500 transition cursor-pointer"
            >
              <MicOff className="h-4 w-4" />
              Stop Recording ({seconds}s)
            </button>
          )}
          {!speechSupported && (
            <span className="text-xs text-amber-300">
              Web Speech Recognition is unavailable in this browser—type or paste your spoken
              response below.
            </span>
          )}
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-400 mb-1.5">
            Speech Transcript (live captured or editable)
          </label>
          <textarea
            rows={5}
            value={transcript}
            onChange={(e) => setTranscript(e.target.value)}
            placeholder="Click 'Start Speaking' and answer in English, or type your response here..."
            className="w-full rounded-xl border border-slate-700 bg-slate-950 p-3.5 text-sm text-slate-100 placeholder:text-slate-500 focus:border-cyan-500 focus:outline-none"
          />
        </div>

        <button
          type="button"
          onClick={handleSubmit}
          disabled={submitting || !transcript.trim()}
          className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-500 disabled:opacity-50 transition cursor-pointer"
        >
          {submitting ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Sparkles className="h-4 w-4" />
          )}
          {submitting ? 'Evaluating Fluency & Grammar...' : 'Submit for AI Communication Feedback'}
        </button>
      </div>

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
