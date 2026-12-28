import type { SupabaseClient } from '@supabase/supabase-js';
import type { AssessmentType } from '@/types/database';

export async function syncStudentScoreAndXp(params: {
  supabase: SupabaseClient;
  userId: string;
  assessmentType: AssessmentType;
  score: number;
  xpGain: number;
  weaknesses?: string[];
  strengths?: string[];
}) {
  const { data: profile } = await params.supabase
    .from('student_profiles')
    .select('*')
    .eq('id', params.userId)
    .maybeSingle();

  if (!profile) return;

  const coding =
    params.assessmentType === 'coding'
      ? Math.round(profile.coding_score ? profile.coding_score * 0.4 + params.score * 0.6 : params.score)
      : profile.coding_score;

  const communication =
    params.assessmentType === 'communication'
      ? Math.round(
          profile.communication_score
            ? profile.communication_score * 0.4 + params.score * 0.6
            : params.score
        )
      : profile.communication_score;

  const reading =
    params.assessmentType === 'reading'
      ? Math.round(profile.reading_score ? profile.reading_score * 0.4 + params.score * 0.6 : params.score)
      : profile.reading_score;

  const activeScores = [coding, communication, reading].filter((s) => s > 0);
  const overall =
    activeScores.length > 0
      ? Math.round(activeScores.reduce((a, b) => a + b, 0) / activeScores.length)
      : params.score;

  const skillLevel =
    overall >= 80 ? 'advanced' : overall >= 55 ? 'intermediate' : 'beginner';

  const mergedWeakAreas = Array.from(
    new Set([...(params.weaknesses ?? []), ...(profile.weak_areas ?? [])])
  ).slice(0, 5);

  const mergedStrengths = Array.from(
    new Set([...(params.strengths ?? []), ...(profile.strengths ?? [])])
  ).slice(0, 5);

  await params.supabase
    .from('student_profiles')
    .update({
      coding_score: coding,
      communication_score: communication,
      reading_score: reading,
      overall_score: overall,
      skill_level: skillLevel,
      xp_points: (profile.xp_points ?? 0) + params.xpGain,
      streak_days: Math.max(1, profile.streak_days ?? 0),
      weak_areas: mergedWeakAreas,
      strengths: mergedStrengths,
    })
    .eq('id', params.userId);
}
