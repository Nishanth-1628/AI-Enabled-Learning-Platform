import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { evaluateCodingSubmission } from '@/lib/ai/gemini';
import { syncStudentScoreAndXp } from '@/lib/learning/profile-sync';

export async function POST(request: Request) {
  const supabase = await createClient();
  const { data: claimsData, error: claimsError } = await supabase.auth.getClaims();
  const userId = claimsData?.claims?.sub;

  if (claimsError || !userId) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const body = (await request.json()) as {
    problemTitle?: string;
    problemPrompt?: string;
    language?: string;
    code?: string;
    executionOutput?: string;
    passedTests?: number;
    totalTests?: number;
    durationSeconds?: number;
  };

  if (!body.code?.trim()) {
    return NextResponse.json({ error: 'Code submission is required.' }, { status: 400 });
  }

  const evaluation = await evaluateCodingSubmission({
    problemTitle: body.problemTitle ?? 'Coding Challenge',
    problemPrompt: body.problemPrompt ?? '',
    language: body.language ?? 'javascript',
    code: body.code,
    executionOutput: body.executionOutput ?? '',
    passedTests: body.passedTests ?? 0,
    totalTests: body.totalTests ?? 0,
  });

  const { data: saved, error } = await supabase
    .from('assessments')
    .insert({
      user_id: userId,
      type: 'coding',
      title: body.problemTitle ?? 'Coding Challenge',
      prompt: body.problemPrompt ?? '',
      submission: {
        language: body.language ?? 'javascript',
        code: body.code,
        passedTests: body.passedTests ?? 0,
        totalTests: body.totalTests ?? 0,
      },
      score: evaluation.score,
      ai_feedback: evaluation.feedback,
      duration_seconds: body.durationSeconds ?? 0,
    })
    .select('*')
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  await syncStudentScoreAndXp({
    supabase,
    userId,
    assessmentType: 'coding',
    score: evaluation.score,
    xpGain: 50,
    weaknesses: evaluation.feedback.weaknesses.slice(0, 2),
    strengths: evaluation.feedback.strengths.slice(0, 2),
  });

  return NextResponse.json({
    assessment: saved,
    score: evaluation.score,
    feedback: evaluation.feedback,
    aiPowered: evaluation.aiPowered,
  });
}
