'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { BellRing, Loader2, Mail, Save } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import type { ReminderLog, StudentProfile } from '@/types/database';

export function RemindersClient({
  profile,
  initialLogs,
}: {
  profile: StudentProfile;
  initialLogs: ReminderLog[];
}) {
  const router = useRouter();
  const [enabled, setEnabled] = useState(profile.reminder_enabled);
  const [time, setTime] = useState(profile.reminder_time || '09:00');
  const [timezone, setTimezone] = useState(profile.reminder_timezone || 'Asia/Kolkata');
  const [saving, setSaving] = useState(false);
  const [sending, setSending] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [logs, setLogs] = useState<ReminderLog[]>(initialLogs);

  async function savePreferences(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setMessage(null);
    const supabase = createClient();

    const { error } = await supabase
      .from('student_profiles')
      .update({
        reminder_enabled: enabled,
        reminder_time: time,
        reminder_timezone: timezone,
      })
      .eq('id', profile.id);

    setSaving(false);
    setMessage(error ? error.message : 'Email reminder preferences saved.');
    router.refresh();
  }

  async function sendTestReminder() {
    setSending(true);
    setMessage(null);
    try {
      const res = await fetch('/api/reminders/send', { method: 'POST' });
      const data = (await res.json()) as {
        message?: string;
        log?: ReminderLog;
      };
      if (data.message) setMessage(data.message);
      if (data.log) setLogs((prev) => [data.log!, ...prev]);
      router.refresh();
    } finally {
      setSending(false);
    }
  }

  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <h1 className="text-2xl font-bold flex items-center gap-2">
          <Mail className="h-6 w-6 text-indigo-400" />
          Email Study Reminders
        </h1>
        <p className="text-sm text-slate-400 mt-1">
          Configure daily learning notifications sent to {profile.email}.
        </p>
      </div>

      <form
        onSubmit={savePreferences}
        className="rounded-2xl border border-slate-800 bg-slate-900/70 p-6 space-y-5"
      >
        <label className="flex items-center justify-between gap-4 cursor-pointer">
          <div>
            <div className="font-medium text-sm text-white">Enable Daily Email Reminders</div>
            <div className="text-xs text-slate-400">
              Receive your pending daily tasks and streak summary by email.
            </div>
          </div>
          <input
            type="checkbox"
            checked={enabled}
            onChange={(e) => setEnabled(e.target.checked)}
            className="h-5 w-5 accent-indigo-500"
          />
        </label>

        <div className="grid sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-1.5">
              Preferred Time
            </label>
            <input
              type="time"
              value={time}
              onChange={(e) => setTime(e.target.value)}
              className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm text-slate-100"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-1.5">Timezone</label>
            <select
              value={timezone}
              onChange={(e) => setTimezone(e.target.value)}
              className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm text-slate-100"
            >
              <option value="Asia/Kolkata">Asia/Kolkata (IST)</option>
              <option value="UTC">UTC</option>
              <option value="America/New_York">America/New_York (EST)</option>
              <option value="Europe/London">Europe/London (GMT)</option>
            </select>
          </div>
        </div>

        {message && (
          <div className="rounded-xl border border-indigo-500/30 bg-indigo-500/10 px-3.5 py-2.5 text-xs text-indigo-200">
            {message}
          </div>
        )}

        <div className="flex flex-wrap gap-3">
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-500 disabled:opacity-60 transition cursor-pointer"
          >
            {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
            Save Schedule
          </button>
          <button
            type="button"
            onClick={sendTestReminder}
            disabled={sending}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-700 bg-slate-800 px-4 py-2.5 text-sm font-semibold text-white hover:bg-slate-700 disabled:opacity-60 transition cursor-pointer"
          >
            {sending ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <BellRing className="h-4 w-4 text-cyan-400" />
            )}
            Send Reminder Now
          </button>
        </div>
      </form>

      <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-6 space-y-4">
        <h2 className="font-semibold text-base">Recent Notification Log</h2>
        {logs.length === 0 ? (
          <p className="text-xs text-slate-400">No reminders sent yet.</p>
        ) : (
          <div className="space-y-3">
            {logs.map((log) => (
              <div
                key={log.id}
                className="rounded-xl border border-slate-800 bg-slate-950/60 p-4 space-y-1.5"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                  <span className="font-semibold text-slate-100">{log.subject}</span>
                  <span className="rounded-full border border-slate-700 px-2 py-0.5 uppercase text-[10px] text-cyan-300">
                    {log.status}
                  </span>
                </div>
                <pre className="text-xs text-slate-400 whitespace-pre-wrap font-sans">
                  {log.body}
                </pre>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
