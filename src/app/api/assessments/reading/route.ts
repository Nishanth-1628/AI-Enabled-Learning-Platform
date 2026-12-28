import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { evaluateReadingAssessment } from '@/lib/ai/gemini';
import { syncStudentScoreAndXp } from '@/lib/learning/profile-sync';

export async function POST(request: Request) {
  const supabase = await createClient();
  const { data: claimsData, error: claimsError } = await supabase.auth.getClaims();
  const userId = claimsData?.claims?.sub;

  if (claimsError || !userId) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const body = (await request.json()) as {
    passageTitle?: string;
    passage?: string;
    mcqScore?: number;
    answers?: Record<string, string>;
    studentSummary?: string;
    durationSeconds?: number;
  };

  if (!body.passage?.trim()) {
    return NextResponse.json({ error: 'Passage content is required.' }, { status: 400 });
  }

  const evaluation = await evaluateReadingAssessment({
    passageTitle: body.passageTitle ?? 'Reading Comprehension',
    passage: body.passage,
    mcqScore: body.mcqScore ?? 0,
    studentSummary: body.studentSummary ?? '',
  });

  const { data: saved, error } = await supabase
    .from('assessments')
    .insert({
      user_id: userId,
      type: 'reading',
      title: body.passageTitle ?? 'Reading Comprehension',
      prompt: body.passage,
      submission: {
        mcqScore: body.mcqScore ?? 0,
        answers: body.answers ?? {},
        studentSummary: body.studentSummary ?? '',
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
    assessmentType: 'reading',
    score: evaluation.score,
    xpGain: 40,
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
