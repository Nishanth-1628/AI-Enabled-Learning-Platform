import { getAuthenticatedStudentContext } from '@/lib/auth/require-user';
import { DailyTasksClient } from '@/components/learning/DailyTasksClient';
import type { DailyTask } from '@/types/database';

export const instant = false;

export default async function DailyTasksPage() {
  const { user, supabase } = await getAuthenticatedStudentContext();
  const { data } = await supabase
    .from('daily_tasks')
    .select('*')
    .eq('user_id', user.id)
    .order('created_at', { ascending: false });

  return <DailyTasksClient initialTasks={(data ?? []) as DailyTask[]} userId={user.id} />;
}
