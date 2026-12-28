import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { sendLearningReminderEmail } from '@/lib/email/mailer';

export async function POST() {
  const supabase = await createClient();
  const { data: claimsData, error: claimsError } = await supabase.auth.getClaims();
  const claims = claimsData?.claims;
  const userId = claims?.sub;

  if (claimsError || !userId) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const [{ data: profile }, { data: pendingTasks }] = await Promise.all([
    supabase.from('student_profiles').select('*').eq('id', userId).maybeSingle(),
    supabase
      .from('daily_tasks')
      .select('title, category, estimated_minutes')
      .eq('user_id', userId)
      .eq('status', 'pending')
      .limit(4),
  ]);

  const claimEmail = typeof claims.email === 'string' ? claims.email : '';
  const studentName = profile?.full_name || claimEmail.split('@')[0] || 'Student';
  const recipient = profile?.email || claimEmail;
  const tasksList =
    pendingTasks && pendingTasks.length > 0
      ? pendingTasks.map((t) => `- [${t.category.toUpperCase()}] ${t.title} (${t.estimated_minutes} min)`).join('\n')
      : '- Complete 1 Coding Challenge and 1 Speaking Drill today.';

  const subject = `SkillPulse AI Daily Study Reminder • Keep Your ${profile?.streak_days ?? 1}-Day Streak Going`;
  const bodyText = `Hi ${studentName},\n\nHere is your personalized daily learning plan:\n${tasksList}\n\nCurrent Overall Score: ${profile?.overall_score ?? 0}%\nWeak Areas to Focus On: ${(profile?.weak_areas ?? []).join(', ') || 'Balanced practice'}\n\nLog in to your SkillPulse AI dashboard to stay on track!`;
  const bodyHtml = `<div style="font-family:sans-serif;max-width:560px;margin:auto;padding:24px;background:#0f172a;color:#e2e8f0;border-radius:12px;">
    <h2 style="color:#818cf8;margin-top:0;">SkillPulse AI Daily Study Reminder</h2>
    <p>Hi <strong>${studentName}</strong>,</p>
    <p>Your personalized tasks for today:</p>
    <pre style="background:#1e293b;padding:12px;border-radius:8px;color:#f8fafc;white-space:pre-wrap;">${tasksList}</pre>
    <p><strong>Overall Score:</strong> ${profile?.overall_score ?? 0}% &bull; <strong>Streak:</strong> ${profile?.streak_days ?? 1} days</p>
    <p style="color:#94a3b8;font-size:12px;">Sent by SkillPulse AI Learning Platform</p>
  </div>`;

  const result = await sendLearningReminderEmail({
    to: recipient,
    studentName,
    subject,
    bodyText,
    bodyHtml,
  });

  const { data: log } = await supabase
    .from('reminder_logs')
    .insert({
      user_id: userId,
      recipient_email: recipient,
      subject,
      body: bodyText,
      status: result.status,
    })
    .select('*')
    .single();

  if (result.status !== 'failed') {
    await supabase
      .from('student_profiles')
      .update({ last_reminded_at: new Date().toISOString() })
      .eq('id', userId);
  }

  return NextResponse.json({
    ...result,
    log,
  });
}
