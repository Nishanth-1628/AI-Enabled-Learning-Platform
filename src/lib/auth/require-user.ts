import { cache } from 'react';
import { redirect } from 'next/navigation';
import { connection } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { isSupabaseConfigured } from '@/lib/supabase/env';
import type { StudentProfile } from '@/types/database';

export interface VerifiedUser {
  id: string;
  email: string;
  fullName: string;
  avatarUrl: string | null;
}

export const requireUser = cache(async function requireUser(redirectPath = '/login'): Promise<{
  user: VerifiedUser;
  supabase: Awaited<ReturnType<typeof createClient>>;
}> {
  await connection();

  if (!isSupabaseConfigured()) {
    redirect('/login?setup=required');
  }

  const supabase = await createClient();
  const { data, error } = await supabase.auth.getClaims();
  const claims = data?.claims;

  if (error || !claims?.sub) {
    redirect(redirectPath);
  }

  const metadata = (claims.user_metadata ?? {}) as Record<string, unknown>;
  const email = typeof claims.email === 'string' ? claims.email : '';
  const fullName =
    (typeof metadata.full_name === 'string' && metadata.full_name) ||
    email.split('@')[0] ||
    'Student';
  const avatarUrl = typeof metadata.avatar_url === 'string' ? metadata.avatar_url : null;

  return {
    user: {
      id: claims.sub,
      email,
      fullName,
      avatarUrl,
    },
    supabase,
  };
});

export const getAuthenticatedStudentContext = cache(async function getAuthenticatedStudentContext(): Promise<{
  user: VerifiedUser;
  profile: StudentProfile;
  supabase: Awaited<ReturnType<typeof createClient>>;
}> {
  const { user, supabase } = await requireUser();

  const { data: existing } = await supabase
    .from('student_profiles')
    .select('*')
    .eq('id', user.id)
    .maybeSingle();

  if (existing) {
    return { user, profile: existing as StudentProfile, supabase };
  }

  const { data: created, error: upsertError } = await supabase
    .from('student_profiles')
    .upsert(
      {
        id: user.id,
        email: user.email,
        full_name: user.fullName,
        avatar_url: user.avatarUrl,
      },
      { onConflict: 'id' }
    )
    .select('*')
    .single();

  if (upsertError || !created) {
    const placeholder: StudentProfile = {
      id: user.id,
      email: user.email,
      full_name: user.fullName,
      avatar_url: user.avatarUrl,
      education_level: 'Undergraduate',
      target_role: 'Full-Stack Developer',
      preferred_language: 'javascript',
      skill_level: 'beginner',
      coding_score: 0,
      communication_score: 0,
      reading_score: 0,
      overall_score: 0,
      streak_days: 0,
      xp_points: 0,
      onboarding_completed: false,
      weak_areas: [],
      strengths: [],
      reminder_enabled: true,
      reminder_time: '09:00',
      reminder_timezone: 'Asia/Kolkata',
      last_reminded_at: null,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };
    return { user, profile: placeholder, supabase };
  }

  return { user, profile: created as StudentProfile, supabase };
});
