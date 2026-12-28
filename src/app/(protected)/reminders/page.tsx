import { getAuthenticatedStudentContext } from '@/lib/auth/require-user';
import { RemindersClient } from '@/components/learning/RemindersClient';
import type { ReminderLog } from '@/types/database';

export const instant = false;

export default async function RemindersPage() {
  const { user, profile, supabase } = await getAuthenticatedStudentContext();
  const { data } = await supabase
    .from('reminder_logs')
    .select('*')
    .eq('user_id', user.id)
    .order('sent_at', { ascending: false })
    .limit(10);

  return <RemindersClient profile={profile} initialLogs={(data ?? []) as ReminderLog[]} />;
}
