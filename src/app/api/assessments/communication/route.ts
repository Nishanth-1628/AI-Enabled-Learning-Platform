import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { evaluateCommunicationResponse } from '@/lib/ai/gemini';
import { syncStudentScoreAndXp } from '@/lib/learning/profile-sync';

export async function POST(request: Request) {
  const supabase = await createClient();
  const { data: claimsData, error: claimsError } = await supabase.auth.getClaims();
  const userId = claimsData?.claims?.sub;

  if (claimsError || !userId) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const body = (await request.json()) as {
    title?: string;
    prompt?: string;
    transcript?: string;
    durationSeconds?: number;
  };

  if (!body.transcript?.trim()) {
    return NextResponse.json({ error: 'Spoken transcript is required.' }, { status: 400 });
  }

  const evaluation = await evaluateCommunicationResponse({
    prompt: body.prompt ?? '',
    transcript: body.transcript,
    durationSeconds: body.durationSeconds ?? 30,
  });

  const { data: saved, error } = await supabase
    .from('assessments')
    .insert({
      user_id: userId,
      type: 'communication',
      title: body.title ?? 'English Communication Assessment',
      prompt: body.prompt ?? '',
      submission: {
        transcript: body.transcript,
        wordCount: body.transcript.trim().split(/\s+/).filter(Boolean).length,
      },
      score: evaluation.score,
      ai_feedback: evaluation.feedback,
      duration_seconds: body.durationSeconds ?? 30,
    })
    .select('*')
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  await syncStudentScoreAndXp({
    supabase,
    userId,
    assessmentType: 'communication',
    score: evaluation.score,
    xpGain: 45,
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
