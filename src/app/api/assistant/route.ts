import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { askStudentAssistant } from '@/lib/ai/gemini';

export async function POST(request: Request) {
  try {
    const supabase = await createClient();
    const { data: claimsData, error: claimsError } = await supabase.auth.getClaims();
    const userId = claimsData?.claims?.sub;

    if (claimsError || !userId) {
      return NextResponse.json(
        { error: 'Your session expired. Please refresh or sign in again.' },
        { status: 401 }
      );
    }

    const body = (await request.json()) as {
      question?: string;
      topic?: string;
    };
    const question = (body.question ?? '').trim();
    const topic = (body.topic ?? 'general').trim();

    if (!question) {
      return NextResponse.json({ error: 'Question is required.' }, { status: 400 });
    }

    const [{ data: profile }, { data: recentMessages }] = await Promise.all([
      supabase
        .from('student_profiles')
        .select('skill_level, target_role, preferred_language')
        .eq('id', userId)
        .maybeSingle(),
      supabase
        .from('assistant_messages')
        .select('role, content')
        .eq('user_id', userId)
        .order('created_at', { ascending: false })
        .limit(6),
    ]);

    const history = (recentMessages ?? []).reverse() as Array<{
      role: 'user' | 'assistant';
      content: string;
    }>;

    const { reply, aiPowered } = await askStudentAssistant({
      question,
      topic,
      profile: profile ?? {},
      history,
    });

    const { error: insertError } = await supabase.from('assistant_messages').insert([
      {
        user_id: userId,
        topic,
        role: 'user',
        content: question,
      },
      {
        user_id: userId,
        topic,
        role: 'assistant',
        content: reply,
      },
    ]);

    if (insertError) {
      console.error('[assistant_messages insert error]:', insertError.message);
    }

    return NextResponse.json({ reply, aiPowered });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Assistant request failed.';
    console.error('[/api/assistant error]:', message);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
