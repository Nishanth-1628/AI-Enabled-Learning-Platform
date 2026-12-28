import { getAuthenticatedStudentContext } from '@/lib/auth/require-user';
import { HistoryClient } from '@/components/learning/HistoryClient';
import type { AssessmentRecord } from '@/types/database';

export const instant = false;

export default async function HistoryPage() {
  const { user, supabase } = await getAuthenticatedStudentContext();
  const { data } = await supabase
    .from('assessments')
    .select('*')
    .eq('user_id', user.id)
    .order('created_at', { ascending: false });

  return <HistoryClient records={(data ?? []) as AssessmentRecord[]} />;
}
