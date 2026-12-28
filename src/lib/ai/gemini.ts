import { GoogleGenAI } from '@google/genai';
import type { AIFeedbackPayload, LearningModule, StudentProfile } from '@/types/database';

const DEFAULT_MODEL = 'gemini-3.1-flash-lite';

let cachedClient: GoogleGenAI | null = null;
let cachedKey: string | undefined;

function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY || process.env.GOOGLE_API_KEY;
  if (!apiKey || apiKey === 'your_gemini_api_key_here') {
    return null;
  }
  if (!cachedClient || cachedKey !== apiKey) {
    cachedClient = new GoogleGenAI({ apiKey });
    cachedKey = apiKey;
  }
  return cachedClient;
}

export async function generateStructuredJSON<T>(params: {
  systemInstruction: string;
  prompt: string;
  schema: Record<string, unknown>;
  fallback: () => T;
}): Promise<{ data: T; aiPowered: boolean }> {
  const ai = getGeminiClient();
  if (!ai) {
    return { data: params.fallback(), aiPowered: false };
  }

  try {
    const interaction = await ai.interactions.create({
      model: DEFAULT_MODEL,
      system_instruction: params.systemInstruction,
      input: params.prompt,
      store: false,
      generation_config: {
        thinking_level: 'minimal',
        max_output_tokens: 1024,
      },
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema: params.schema,
      },
    });

    const text = interaction.output_text?.trim();
    if (!text) {
      return { data: params.fallback(), aiPowered: false };
    }
    return { data: JSON.parse(text) as T, aiPowered: true };
  } catch (err) {
    console.error('[Gemini structured JSON error]:', err);
    return { data: params.fallback(), aiPowered: false };
  }
}

export async function askStudentAssistant(params: {
  question: string;
  topic: string;
  profile: Partial<StudentProfile>;
  history: Array<{ role: 'user' | 'assistant'; content: string }>;
}): Promise<{ reply: string; aiPowered: boolean }> {
  const ai = getGeminiClient();
  if (!ai) {
    return {
      aiPowered: false,
      reply: [
        `Here is a structured explanation for your ${params.topic} question:`,
        '',
        `1. **Core Concept**: Break "${params.question.slice(0, 80)}" into small steps—identify inputs, desired outputs, and edge cases.`,
        '2. **Practical Example**: Write a small working snippet or short 3-sentence response first, then refine.',
        '3. **Next Practice**: Try solving a related exercise in the Coding Lab or Communication Test.',
        '',
        '> *Tip: Add `GEMINI_API_KEY` in `.env.local` to unlock live Gemini AI responses.*',
      ].join('\n'),
    };
  }

  const recentHistory = params.history
    .slice(-6)
    .map((m) => `${m.role === 'user' ? 'Student' : 'Tutor'}: ${m.content}`)
    .join('\n');

  const systemInstruction = `You are SkillPulse AI Tutor, a patient, encouraging mentor helping a ${params.profile.skill_level ?? 'beginner'} student targeting ${params.profile.target_role ?? 'software engineering'} (preferred language: ${params.profile.preferred_language ?? 'javascript'}). Give clear, beginner-friendly explanations, concrete code or English examples, and a short practice tip. Keep answers concise and structured with markdown.`;

  try {
    const promptInput = recentHistory
      ? `Topic: ${params.topic}\nRecent conversation:\n${recentHistory}\n\nStudent Question: ${params.question}`
      : `Topic: ${params.topic}\nStudent Question: ${params.question}`;

    const interaction = await ai.interactions.create({
      model: DEFAULT_MODEL,
      system_instruction: systemInstruction,
      input: promptInput,
      store: false,
      generation_config: {
        thinking_level: 'minimal',
        max_output_tokens: 700,
      },
    });

    const reply = interaction.output_text?.trim();
    if (reply) {
      return { reply, aiPowered: true };
    }

    const fallbackResp = await ai.models.generateContent({
      model: DEFAULT_MODEL,
      contents: promptInput,
      config: {
        systemInstruction,
        maxOutputTokens: 700,
      },
    });
    const fallbackText = fallbackResp.text?.trim();
    if (!fallbackText) {
      throw new Error('Empty response from Gemini');
    }
    return { reply: fallbackText, aiPowered: true };
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unknown error';
    console.error('[Gemini assistant error]:', message);
    return {
      aiPowered: false,
      reply: `Could not reach Gemini AI right now (${message}). Please try again in a moment.`,
    };
  }
}

export async function evaluateCodingSubmission(params: {
  problemTitle: string;
  problemPrompt: string;
  language: string;
  code: string;
  executionOutput: string;
  passedTests: number;
  totalTests: number;
}): Promise<{ score: number; feedback: AIFeedbackPayload; aiPowered: boolean }> {
  const passRatio =
    params.totalTests > 0 ? Math.round((params.passedTests / params.totalTests) * 100) : 60;

  return generateStructuredJSON<{ score: number; feedback: AIFeedbackPayload }>({
    systemInstruction:
      'You are a senior software engineer reviewing a student coding assessment. Analyze correctness, logic mistakes, edge cases, time/space complexity, and code readability. Return constructive, encouraging feedback.',
    prompt: `Problem: ${params.problemTitle}\nDescription: ${params.problemPrompt}\nLanguage: ${params.language}\nTests passed: ${params.passedTests}/${params.totalTests}\nExecution output:\n${params.executionOutput}\n\nStudent Code:\n\`\`\`${params.language}\n${params.code}\n\`\`\``,
    schema: {
      type: 'object',
      properties: {
        score: { type: 'integer', minimum: 0, maximum: 100 },
        feedback: {
          type: 'object',
          properties: {
            summary: { type: 'string' },
            strengths: { type: 'array', items: { type: 'string' } },
            weaknesses: { type: 'array', items: { type: 'string' } },
            suggestions: { type: 'array', items: { type: 'string' } },
            subscores: {
              type: 'object',
              properties: {
                correctness: { type: 'integer' },
                logic: { type: 'integer' },
                readability: { type: 'integer' },
                efficiency: { type: 'integer' },
              },
              required: ['correctness', 'logic', 'readability', 'efficiency'],
            },
            improvedExample: { type: 'string' },
          },
          required: ['summary', 'strengths', 'weaknesses', 'suggestions', 'subscores'],
        },
      },
      required: ['score', 'feedback'],
    },
    fallback: () => ({
      score: Math.min(100, Math.max(35, passRatio)),
      feedback: {
        summary: `Passed ${params.passedTests} of ${params.totalTests} test cases in ${params.language}.`,
        strengths: [
          params.code.length > 40 ? 'Attempted a structured solution.' : 'Submitted a concise snippet.',
          params.passedTests > 0 ? 'Core logic handles basic inputs.' : 'Clean syntax structure.',
        ],
        weaknesses:
          params.passedTests < params.totalTests
            ? ['Some test cases did not pass; review boundary and edge cases.']
            : ['Consider documenting time complexity and edge-case guards.'],
        suggestions: [
          'Trace your solution step-by-step on empty arrays, negative values, or single-element inputs.',
          'Check whether a hash map or two-pointer approach can simplify nested loops.',
        ],
        subscores: {
          correctness: passRatio,
          logic: Math.min(100, passRatio + 5),
          readability: 78,
          efficiency: 74,
        },
      },
    }),
  }).then((res) => ({
    score: res.data.score,
    feedback: res.data.feedback,
    aiPowered: res.aiPowered,
  }));
}

export async function evaluateCommunicationResponse(params: {
  prompt: string;
  transcript: string;
  durationSeconds: number;
}): Promise<{ score: number; feedback: AIFeedbackPayload; aiPowered: boolean }> {
  const wordCount = params.transcript.trim().split(/\s+/).filter(Boolean).length;
  const wpm = params.durationSeconds > 0 ? Math.round((wordCount / params.durationSeconds) * 60) : 110;

  return generateStructuredJSON<{ score: number; feedback: AIFeedbackPayload }>({
    systemInstruction:
      'You are an English communication coach evaluating a student spoken response transcript. Assess fluency, grammar accuracy, pronunciation/clarity indicators (sentence flow, filler words), vocabulary richness, and structure.',
    prompt: `Speaking Prompt: ${params.prompt}\nDuration: ${params.durationSeconds}s (~${wpm} WPM, ${wordCount} words)\nTranscript:\n"${params.transcript}"`,
    schema: {
      type: 'object',
      properties: {
        score: { type: 'integer', minimum: 0, maximum: 100 },
        feedback: {
          type: 'object',
          properties: {
            summary: { type: 'string' },
            strengths: { type: 'array', items: { type: 'string' } },
            weaknesses: { type: 'array', items: { type: 'string' } },
            suggestions: { type: 'array', items: { type: 'string' } },
            subscores: {
              type: 'object',
              properties: {
                fluency: { type: 'integer' },
                grammar: { type: 'integer' },
                pronunciation_clarity: { type: 'integer' },
                vocabulary: { type: 'integer' },
              },
              required: ['fluency', 'grammar', 'pronunciation_clarity', 'vocabulary'],
            },
            improvedExample: { type: 'string' },
          },
          required: ['summary', 'strengths', 'weaknesses', 'suggestions', 'subscores'],
        },
      },
      required: ['score', 'feedback'],
    },
    fallback: () => {
      const lengthScore = Math.min(92, Math.max(45, wordCount * 2));
      return {
        score: lengthScore,
        feedback: {
          summary: `Captured ${wordCount} words (${wpm} WPM). Good effort communicating your ideas clearly.`,
          strengths: ['Clear main idea addressing the prompt.', 'Consistent speaking pace.'],
          weaknesses:
            wordCount < 25
              ? ['Response is quite brief; aim for 40–80 words with a concrete example.']
              : ['Watch for filler words and vary transition phrases between points.'],
          suggestions: [
            'Use the PREP framework: Point, Reason, Example, Point.',
            'Practice reading your improved response aloud using the TTS playback button.',
          ],
          subscores: {
            fluency: lengthScore,
            grammar: Math.min(95, lengthScore + 3),
            pronunciation_clarity: Math.min(95, lengthScore + 2),
            vocabulary: Math.max(55, lengthScore - 4),
          },
          improvedExample:
            'In my opinion, consistent daily practice is essential because small improvements compound over time. For example, solving one coding challenge and summarizing an article every day builds both technical confidence and clear English communication.',
        },
      };
    },
  }).then((res) => ({
    score: res.data.score,
    feedback: res.data.feedback,
    aiPowered: res.aiPowered,
  }));
}

export async function evaluateReadingAssessment(params: {
  passageTitle: string;
  passage: string;
  mcqScore: number;
  studentSummary: string;
}): Promise<{ score: number; feedback: AIFeedbackPayload; aiPowered: boolean }> {
  return generateStructuredJSON<{ score: number; feedback: AIFeedbackPayload }>({
    systemInstruction:
      'You are an academic reading comprehension coach. Evaluate the student MCQ accuracy and their written summary for comprehension, main-idea extraction, vocabulary understanding, and conciseness.',
    prompt: `Passage Title: ${params.passageTitle}\nPassage:\n${params.passage}\n\nMCQ Accuracy: ${params.mcqScore}%\nStudent Written Summary:\n"${params.studentSummary}"`,
    schema: {
      type: 'object',
      properties: {
        score: { type: 'integer', minimum: 0, maximum: 100 },
        feedback: {
          type: 'object',
          properties: {
            summary: { type: 'string' },
            strengths: { type: 'array', items: { type: 'string' } },
            weaknesses: { type: 'array', items: { type: 'string' } },
            suggestions: { type: 'array', items: { type: 'string' } },
            subscores: {
              type: 'object',
              properties: {
                comprehension: { type: 'integer' },
                inference: { type: 'integer' },
                summary_clarity: { type: 'integer' },
              },
              required: ['comprehension', 'inference', 'summary_clarity'],
            },
          },
          required: ['summary', 'strengths', 'weaknesses', 'suggestions', 'subscores'],
        },
      },
      required: ['score', 'feedback'],
    },
    fallback: () => {
      const summaryBonus = params.studentSummary.trim().length >= 30 ? 80 : 55;
      const combined = Math.round(params.mcqScore * 0.65 + summaryBonus * 0.35);
      return {
        score: combined,
        feedback: {
          summary: `Scored ${params.mcqScore}% on comprehension questions with an overall reading score of ${combined}%.`,
          strengths: ['Identified key concepts from the passage.'],
          weaknesses:
            params.mcqScore < 75
              ? ['Re-read detail and inference paragraphs carefully before answering.']
              : ['Include one more supporting evidence point in your summary.'],
          suggestions: [
            'Highlight topic sentences in each paragraph before answering questions.',
            'Summarize each paragraph in 10 words to build active reading retention.',
          ],
          subscores: {
            comprehension: params.mcqScore,
            inference: Math.max(50, params.mcqScore - 5),
            summary_clarity: summaryBonus,
          },
        },
      };
    },
  }).then((res) => ({
    score: res.data.score,
    feedback: res.data.feedback,
    aiPowered: res.aiPowered,
  }));
}

export async function generatePersonalizedPlan(profile: Partial<StudentProfile>): Promise<{
  modules: LearningModule[];
  dailyTasks: Array<{
    title: string;
    description: string;
    category: 'coding' | 'communication' | 'reading' | 'concept';
    difficulty: 'easy' | 'medium' | 'hard';
    estimated_minutes: number;
    xp_reward: number;
  }>;
  aiPowered: boolean;
}> {
  return generateStructuredJSON<{
    modules: LearningModule[];
    dailyTasks: Array<{
      title: string;
      description: string;
      category: 'coding' | 'communication' | 'reading' | 'concept';
      difficulty: 'easy' | 'medium' | 'hard';
      estimated_minutes: number;
      xp_reward: number;
    }>;
  }>({
    systemInstruction:
      'You are an AI curriculum designer. Generate a 4-week personalized learning roadmap and 4 daily learning tasks tailored to the student profile, skill scores, and weak areas.',
    prompt: `Student Target Role: ${profile.target_role ?? 'Full-Stack Developer'}\nSkill Level: ${profile.skill_level ?? 'beginner'}\nPreferred Language: ${profile.preferred_language ?? 'javascript'}\nScores -> Coding: ${profile.coding_score ?? 50}, Communication: ${profile.communication_score ?? 50}, Reading: ${profile.reading_score ?? 50}\nWeak Areas: ${(profile.weak_areas ?? []).join(', ') || 'Algorithms, Spoken Fluency'}`,
    schema: {
      type: 'object',
      properties: {
        modules: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              id: { type: 'string' },
              week: { type: 'integer' },
              title: { type: 'string' },
              focusArea: { type: 'string', enum: ['coding', 'communication', 'reading', 'mixed'] },
              description: { type: 'string' },
              skills: { type: 'array', items: { type: 'string' } },
              actionItems: { type: 'array', items: { type: 'string' } },
              completed: { type: 'boolean' },
            },
            required: ['id', 'week', 'title', 'focusArea', 'description', 'skills', 'actionItems', 'completed'],
          },
        },
        dailyTasks: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              title: { type: 'string' },
              description: { type: 'string' },
              category: { type: 'string', enum: ['coding', 'communication', 'reading', 'concept'] },
              difficulty: { type: 'string', enum: ['easy', 'medium', 'hard'] },
              estimated_minutes: { type: 'integer' },
              xp_reward: { type: 'integer' },
            },
            required: ['title', 'description', 'category', 'difficulty', 'estimated_minutes', 'xp_reward'],
          },
        },
      },
      required: ['modules', 'dailyTasks'],
    },
    fallback: () => ({
      modules: [
        {
          id: 'week-1',
          week: 1,
          title: 'Core Problem Solving & Technical Foundations',
          focusArea: 'coding',
          description: `Strengthen ${profile.preferred_language ?? 'JavaScript'} fundamentals, arrays, strings, and clean logic patterns.`,
          skills: ['Arrays & Strings', 'Time Complexity', 'Debugging'],
          actionItems: [
            'Solve 3 coding exercises in the Code Editor',
            'Review edge-case checklist with AI Assistant',
          ],
          completed: false,
        },
        {
          id: 'week-2',
          week: 2,
          title: 'Structured English Communication & Fluency',
          focusArea: 'communication',
          description: 'Build spoken clarity, grammar accuracy, and confident technical explanations.',
          skills: ['Fluency', 'Grammar', 'PREP Framework'],
          actionItems: [
            'Complete 2 voice speaking assessments',
            'Practice shadowing with TTS feedback',
          ],
          completed: false,
        },
        {
          id: 'week-3',
          week: 3,
          title: 'Technical Reading & Comprehension Mastery',
          focusArea: 'reading',
          description: 'Improve active reading speed, inference, and technical documentation summarizing.',
          skills: ['Main Idea Extraction', 'Inference', 'Technical Summaries'],
          actionItems: [
            'Finish 2 timed reading comprehension assessments',
            'Write 50-word summaries without looking back',
          ],
          completed: false,
        },
        {
          id: 'week-4',
          week: 4,
          title: `Capstone Mock Evaluation for ${profile.target_role ?? 'Developer'}`,
          focusArea: 'mixed',
          description: 'Combine algorithmic coding, clear verbal walkthroughs, and system comprehension.',
          skills: ['End-to-End Problem Solving', 'Mock Interviewing', 'Performance Review'],
          actionItems: [
            'Pass a hard coding challenge with >80% AI review score',
            'Explain your solution aloud in Communication Test',
          ],
          completed: false,
        },
      ],
      dailyTasks: [
        {
          title: 'Solve Two-Sum Optimization Challenge',
          description: 'Practice hash-map lookup logic in the interactive Code Editor.',
          category: 'coding',
          difficulty: 'easy',
          estimated_minutes: 20,
          xp_reward: 35,
        },
        {
          title: '60-Second Self-Introduction Drill',
          description: 'Record your target-role introduction using Speech Recognition and review fluency.',
          category: 'communication',
          difficulty: 'easy',
          estimated_minutes: 10,
          xp_reward: 25,
        },
        {
          title: 'Active Technical Passage Summary',
          description: 'Read a system architecture passage and answer comprehension questions.',
          category: 'reading',
          difficulty: 'medium',
          estimated_minutes: 15,
          xp_reward: 30,
        },
        {
          title: 'Ask AI Tutor About Weakest Topic',
          description: 'Clarify one concept you struggled with recently in the AI Assistant.',
          category: 'concept',
          difficulty: 'easy',
          estimated_minutes: 10,
          xp_reward: 20,
        },
      ],
    }),
  }).then((res) => ({
    modules: res.data.modules,
    dailyTasks: res.data.dailyTasks,
    aiPowered: res.aiPowered,
  }));
}
