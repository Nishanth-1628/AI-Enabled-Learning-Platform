import { getAuthenticatedStudentContext } from '@/lib/auth/require-user';
import { AssistantClient } from '@/components/learning/AssistantClient';
import type { AssistantMessage } from '@/types/database';

export const instant = false;

export default async function AssistantPage() {
  const { user, supabase } = await getAuthenticatedStudentContext();
  const { data } = await supabase
    .from('assistant_messages')
    .select('*')
    .eq('user_id', user.id)
    .order('created_at', { ascending: true })
    .limit(50);

  return <AssistantClient initialMessages={(data ?? []) as AssistantMessage[]} />;
}
