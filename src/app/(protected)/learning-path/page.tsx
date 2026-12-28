import { getAuthenticatedStudentContext } from '@/lib/auth/require-user';
import { LearningPathClient } from '@/components/learning/LearningPathClient';
import type { LearningPath } from '@/types/database';

export const instant = false;

export default async function LearningPathPage() {
  const { user, supabase } = await getAuthenticatedStudentContext();
  const { data } = await supabase
    .from('learning_paths')
    .select('*')
    .eq('user_id', user.id)
    .order('updated_at', { ascending: false })
    .limit(1)
    .maybeSingle();

  return <LearningPathClient initialPath={(data as LearningPath) ?? null} userId={user.id} />;
}
