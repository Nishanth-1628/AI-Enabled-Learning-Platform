import nodemailer from 'nodemailer';

export interface SendReminderEmailResult {
  status: 'sent' | 'preview' | 'failed';
  message: string;
}

export async function sendLearningReminderEmail(params: {
  to: string;
  studentName: string;
  subject: string;
  bodyText: string;
  bodyHtml: string;
}): Promise<SendReminderEmailResult> {
  const user = process.env.SMTP_USER;
  const pass = process.env.SMTP_PASS;
  const host = process.env.SMTP_HOST || 'smtp.gmail.com';
  const port = Number(process.env.SMTP_PORT || '587');
  const from = process.env.SMTP_FROM || 'SkillPulse AI <noreply@skillpulse.ai>';

  if (!user || !pass) {
    return {
      status: 'preview',
      message:
        'SMTP credentials are not configured in .env.local, so the reminder was logged in Preview mode.',
    };
  }

  try {
    const transporter = nodemailer.createTransport({
      host,
      port,
      secure: port === 465,
      auth: { user, pass },
    });

    await transporter.sendMail({
      from,
      to: params.to,
      subject: params.subject,
      text: params.bodyText,
      html: params.bodyHtml,
    });

    return {
      status: 'sent',
      message: `Reminder email delivered to ${params.to}.`,
    };
  } catch (err) {
    return {
      status: 'failed',
      message: err instanceof Error ? err.message : 'SMTP delivery failed.',
    };
  }
}
