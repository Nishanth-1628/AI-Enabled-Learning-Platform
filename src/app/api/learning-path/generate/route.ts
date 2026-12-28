import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { generatePersonalizedPlan } from '@/lib/ai/gemini';

export async function POST() {
  const supabase = await createClient();
  const { data: claimsData, error: claimsError } = await supabase.auth.getClaims();
  const userId = claimsData?.claims?.sub;

  if (claimsError || !userId) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { data: profile } = await supabase
    .from('student_profiles')
    .select('*')
    .eq('id', userId)
    .maybeSingle();

  const plan = await generatePersonalizedPlan(profile ?? {});

  const { data: savedPath, error: pathError } = await supabase
    .from('learning_paths')
    .insert({
      user_id: userId,
      title: `Personalized Roadmap: ${profile?.target_role ?? 'Software Developer'}`,
      goal: `Reach advanced proficiency in coding, communication, and reading for ${profile?.target_role ?? 'Software Developer'}`,
      current_week: 1,
      modules: plan.modules,
    })
    .select('*')
    .single();

  if (pathError) {
    return NextResponse.json({ error: pathError.message }, { status: 500 });
  }

  const today = new Date().toISOString().slice(0, 10);
  const { data: savedTasks } = await supabase
    .from('daily_tasks')
    .insert(
      plan.dailyTasks.map((task) => ({
        user_id: userId,
        task_date: today,
        title: task.title,
        description: task.description,
        category: task.category,
        difficulty: task.difficulty,
        estimated_minutes: task.estimated_minutes,
        xp_reward: task.xp_reward,
        status: 'pending',
        ai_generated: true,
      }))
    )
    .select('*');

  return NextResponse.json({
    learningPath: savedPath,
    dailyTasks: savedTasks ?? [],
    aiPowered: plan.aiPowered,
  });
}
