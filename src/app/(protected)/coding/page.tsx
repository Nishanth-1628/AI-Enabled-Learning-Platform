'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { CheckCircle2, Code2, Loader2, Play, Sparkles, XCircle } from 'lucide-react';
import { AIFeedbackCard } from '@/components/learning/AIFeedbackCard';
import type { AIFeedbackPayload } from '@/types/database';
import type { ExecutionResult, TestCase } from '@/lib/code/executor';

interface CodingProblem {
  id: string;
  title: string;
  difficulty: 'Easy' | 'Medium';
  prompt: string;
  functionName: string;
  starterCode: Record<string, string>;
  testCases: TestCase[];
}

const PROBLEMS: CodingProblem[] = [
  {
    id: 'two-sum',
    title: 'Two Sum Indices',
    difficulty: 'Easy',
    prompt:
      'Write a function `twoSum(nums, target)` that returns the indices [i, j] of two numbers in `nums` that add up to `target`. Assume each input has one valid solution.',
    functionName: 'twoSum',
    starterCode: {
      javascript: `function twoSum(nums, target) {\n  const seen = new Map();\n  for (let i = 0; i < nums.length; i++) {\n    const need = target - nums[i];\n    if (seen.has(need)) return [seen.get(need), i];\n    seen.set(nums[i], i);\n  }\n  return [];\n}\n\nconsole.log(twoSum([2, 7, 11, 15], 9));`,
      python: `def two_sum(nums, target):\n    seen = {}\n    for i, n in enumerate(nums):\n        if target - n in seen:\n            return [seen[target - n], i]\n        seen[n] = i\n    return []\n\nprint(two_sum([2, 7, 11, 15], 9))`,
    },
    testCases: [
      { name: 'Basic pair', input: [[2, 7, 11, 15], 9], expected: [0, 1] },
      { name: 'Middle pair', input: [[3, 2, 4], 6], expected: [1, 2] },
      { name: 'Duplicates', input: [[3, 3], 6], expected: [0, 1] },
    ],
  },
  {
    id: 'palindrome',
    title: 'Valid Palindrome Check',
    difficulty: 'Easy',
    prompt:
      'Write a function `isPalindrome(str)` that returns true if `str` reads the same forward and backward ignoring case and non-alphanumeric characters.',
    functionName: 'isPalindrome',
    starterCode: {
      javascript: `function isPalindrome(str) {\n  const cleaned = str.toLowerCase().replace(/[^a-z0-9]/g, '');\n  let left = 0, right = cleaned.length - 1;\n  while (left < right) {\n    if (cleaned[left] !== cleaned[right]) return false;\n    left++;\n    right--;\n  }\n  return true;\n}\n\nconsole.log(isPalindrome("A man, a plan, a canal: Panama"));`,
      python: `import re\ndef is_palindrome(s):\n    c = re.sub(r'[^a-z0-9]', '', s.lower())\n    return c == c[::-1]\n\nprint(is_palindrome("A man, a plan, a canal: Panama"))`,
    },
    testCases: [
      { name: 'Classic phrase', input: ['A man, a plan, a canal: Panama'], expected: true },
      { name: 'Non-palindrome', input: ['race a car'], expected: false },
      { name: 'Empty string', input: [' '], expected: true },
    ],
  },
  {
    id: 'max-subarray',
    title: 'Maximum Subarray Sum',
    difficulty: 'Medium',
    prompt:
      'Write a function `maxSubArray(nums)` that finds the contiguous subarray with the largest sum and returns that sum.',
    functionName: 'maxSubArray',
    starterCode: {
      javascript: `function maxSubArray(nums) {\n  let best = nums[0];\n  let current = nums[0];\n  for (let i = 1; i < nums.length; i++) {\n    current = Math.max(nums[i], current + nums[i]);\n    best = Math.max(best, current);\n  }\n  return best;\n}\n\nconsole.log(maxSubArray([-2, 1, -3, 4, -1, 2, 1, -5, 4]));`,
      python: `def max_sub_array(nums):\n    best = current = nums[0]\n    for n in nums[1:]:\n        current = max(n, current + n)\n        best = max(best, current)\n    return best\n\nprint(max_sub_array([-2, 1, -3, 4, -1, 2, 1, -5, 4]))`,
    },
    testCases: [
      { name: 'Mixed negatives', input: [[-2, 1, -3, 4, -1, 2, 1, -5, 4]], expected: 6 },
      { name: 'Single element', input: [[1]], expected: 1 },
      { name: 'All negative', input: [[-5, -2, -9]], expected: -2 },
    ],
  },
];

export default function CodingPage() {
  const router = useRouter();
  const [selectedId, setSelectedId] = useState(PROBLEMS[0].id);
  const [language, setLanguage] = useState<'javascript' | 'python'>('javascript');
  const [code, setCode] = useState(PROBLEMS[0].starterCode.javascript);
  const [running, setRunning] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [execResult, setExecResult] = useState<ExecutionResult | null>(null);
  const [aiResult, setAiResult] = useState<{
    score: number;
    feedback: AIFeedbackPayload;
    aiPowered: boolean;
  } | null>(null);

  const problem = PROBLEMS.find((p) => p.id === selectedId) ?? PROBLEMS[0];

  function handleProblemChange(id: string) {
    const next = PROBLEMS.find((p) => p.id === id) ?? PROBLEMS[0];
    setSelectedId(id);
    setCode(next.starterCode[language] ?? next.starterCode.javascript);
    setExecResult(null);
    setAiResult(null);
  }

  function handleLanguageChange(lang: 'javascript' | 'python') {
    setLanguage(lang);
    setCode(problem.starterCode[lang] ?? problem.starterCode.javascript);
    setExecResult(null);
  }

  async function handleRunCode(): Promise<ExecutionResult | null> {
    setRunning(true);
    try {
      const res = await fetch('/api/code/execute', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          language,
          code,
          functionName: problem.functionName,
          testCases: problem.testCases,
        }),
      });
      const data = (await res.json()) as ExecutionResult;
      setExecResult(data);
      return data;
    } finally {
      setRunning(false);
    }
  }

  async function handleSubmitForAI() {
    setSubmitting(true);
    try {
      const latestRun = execResult ?? (await handleRunCode());
      const res = await fetch('/api/assessments/coding', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          problemTitle: problem.title,
          problemPrompt: problem.prompt,
          language,
          code,
          executionOutput: `${latestRun?.stdout ?? ''}\n${latestRun?.stderr ?? ''}`.trim(),
          passedTests: latestRun?.passedTests ?? 0,
          totalTests: latestRun?.totalTests ?? problem.testCases.length,
          durationSeconds: 120,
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
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <Code2 className="h-6 w-6 text-indigo-400" />
            Coding Assessment &amp; Live Code Editor
          </h1>
          <p className="text-sm text-slate-400 mt-1">
            Write and execute code against automated test cases, then get Gemini AI logic feedback.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <select
            value={selectedId}
            onChange={(e) => handleProblemChange(e.target.value)}
            className="rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-slate-100"
          >
            {PROBLEMS.map((p) => (
              <option key={p.id} value={p.id}>
                {p.title} ({p.difficulty})
              </option>
            ))}
          </select>

          <select
            value={language}
            onChange={(e) => handleLanguageChange(e.target.value as 'javascript' | 'python')}
            className="rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-slate-100"
          >
            <option value="javascript">JavaScript (Instant Sandbox)</option>
            <option value="python">Python (Remote Runner)</option>
          </select>
        </div>
      </div>

      {/* Problem & Editor Grid */}
      <div className="grid lg:grid-cols-5 gap-6">
        <div className="lg:col-span-2 rounded-2xl border border-slate-800 bg-slate-900/70 p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-semibold text-lg">{problem.title}</h2>
            <span className="rounded-full border border-indigo-500/30 bg-indigo-500/10 px-2.5 py-0.5 text-xs text-indigo-300">
              {problem.difficulty}
            </span>
          </div>
          <p className="text-sm text-slate-300 leading-relaxed">{problem.prompt}</p>

          <div className="space-y-2 pt-2">
            <div className="text-xs font-semibold uppercase tracking-wide text-slate-400">
              Test Cases
            </div>
            {problem.testCases.map((tc, i) => {
              const result = execResult?.testResults?.[i];
              return (
                <div
                  key={tc.name}
                  className="rounded-xl border border-slate-800 bg-slate-950/60 p-3 text-xs space-y-1"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-medium text-slate-200">{tc.name}</span>
                    {result &&
                      (result.passed ? (
                        <span className="inline-flex items-center gap-1 text-emerald-400">
                          <CheckCircle2 className="h-3.5 w-3.5" /> Passed
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-rose-400">
                          <XCircle className="h-3.5 w-3.5" /> Failed
                        </span>
                      ))}
                  </div>
                  <div className="font-mono text-slate-400">
                    Input: {JSON.stringify(tc.input)} &rarr; Expected: {JSON.stringify(tc.expected)}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="lg:col-span-3 space-y-4">
          <div className="rounded-2xl border border-slate-800 bg-slate-900/70 overflow-hidden">
            <div className="px-4 py-2.5 border-b border-slate-800 flex items-center justify-between bg-slate-950/60">
              <span className="text-xs font-mono text-slate-400">
                solution.{language === 'javascript' ? 'js' : 'py'}
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleRunCode}
                  disabled={running}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-800 px-3 py-1.5 text-xs font-semibold text-white hover:bg-slate-700 disabled:opacity-60 transition cursor-pointer"
                >
                  {running ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <Play className="h-3.5 w-3.5 text-emerald-400" />
                  )}
                  Run Code
                </button>
                <button
                  type="button"
                  onClick={handleSubmitForAI}
                  disabled={submitting}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-indigo-500 disabled:opacity-60 transition cursor-pointer"
                >
                  {submitting ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <Sparkles className="h-3.5 w-3.5" />
                  )}
                  Submit &amp; Get AI Review
                </button>
              </div>
            </div>
            <textarea
              value={code}
              onChange={(e) => setCode(e.target.value)}
              spellCheck={false}
              rows={15}
              className="w-full bg-slate-950 p-4 font-mono text-sm text-slate-100 focus:outline-none resize-y"
            />
          </div>

          {execResult && (
            <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-4 space-y-2">
              <div className="flex items-center justify-between text-xs text-slate-400">
                <span>
                  Execution Output ({execResult.runner}, {execResult.durationMs}ms)
                </span>
                {execResult.totalTests > 0 && (
                  <span className="font-semibold text-indigo-300">
                    {execResult.passedTests}/{execResult.totalTests} tests passed
                  </span>
                )}
              </div>
              {execResult.stdout && (
                <pre className="rounded-xl bg-slate-950 p-3 font-mono text-xs text-emerald-300 whitespace-pre-wrap">
                  {execResult.stdout}
                </pre>
              )}
              {execResult.stderr && (
                <pre className="rounded-xl bg-rose-950/40 border border-rose-500/30 p-3 font-mono text-xs text-rose-300 whitespace-pre-wrap">
                  {execResult.stderr}
                </pre>
              )}
            </div>
          )}
        </div>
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
