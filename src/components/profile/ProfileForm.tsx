'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Loader2, Save } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import type { SkillLevel, StudentProfile } from '@/types/database';

export function ProfileForm({ profile }: { profile: StudentProfile }) {
  const router = useRouter();
  const [fullName, setFullName] = useState(profile.full_name);
  const [educationLevel, setEducationLevel] = useState(profile.education_level);
  const [targetRole, setTargetRole] = useState(profile.target_role);
  const [preferredLanguage, setPreferredLanguage] = useState(profile.preferred_language);
  const [skillLevel, setSkillLevel] = useState<SkillLevel>(profile.skill_level);
  const [weakAreasText, setWeakAreasText] = useState((profile.weak_areas ?? []).join(', '));
  const [saving, setSaving] = useState(false);
  const [status, setStatus] = useState<string | null>(null);

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setStatus(null);
    const supabase = createClient();

    const { error } = await supabase
      .from('student_profiles')
      .update({
        full_name: fullName,
        education_level: educationLevel,
        target_role: targetRole,
        preferred_language: preferredLanguage,
        skill_level: skillLevel,
        weak_areas: weakAreasText
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean),
      })
      .eq('id', profile.id);

    setSaving(false);
    if (error) {
      setStatus(`Error: ${error.message}`);
    } else {
      setStatus('Profile updated successfully.');
      router.refresh();
    }
  }

  return (
    <form
      onSubmit={handleSave}
      className="rounded-2xl border border-slate-800 bg-slate-900/70 p-6 space-y-5"
    >
      <div className="grid sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-slate-300 mb-1.5">Full Name</label>
          <input
            type="text"
            required
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm text-slate-100"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-300 mb-1.5">Email</label>
          <input
            type="email"
            disabled
            value={profile.email}
            className="w-full rounded-xl border border-slate-800 bg-slate-950/50 px-3.5 py-2.5 text-sm text-slate-400"
          />
        </div>
      </div>

      <div className="grid sm:grid-cols-3 gap-4">
        <div>
          <label className="block text-sm font-medium text-slate-300 mb-1.5">
            Education Level
          </label>
          <input
            type="text"
            value={educationLevel}
            onChange={(e) => setEducationLevel(e.target.value)}
            className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm text-slate-100"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-300 mb-1.5">
            Preferred Language
          </label>
          <select
            value={preferredLanguage}
            onChange={(e) => setPreferredLanguage(e.target.value)}
            className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm text-slate-100"
          >
            <option value="javascript">JavaScript</option>
            <option value="python">Python</option>
            <option value="typescript">TypeScript</option>
            <option value="java">Java</option>
            <option value="cpp">C++</option>
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-300 mb-1.5">Skill Level</label>
          <select
            value={skillLevel}
            onChange={(e) => setSkillLevel(e.target.value as SkillLevel)}
            className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm text-slate-100"
          >
            <option value="beginner">Beginner</option>
            <option value="intermediate">Intermediate</option>
            <option value="advanced">Advanced</option>
          </select>
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-slate-300 mb-1.5">Target Role</label>
        <input
          type="text"
          value={targetRole}
          onChange={(e) => setTargetRole(e.target.value)}
          className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm text-slate-100"
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-slate-300 mb-1.5">
          Weak Areas (comma-separated)
        </label>
        <input
          type="text"
          value={weakAreasText}
          onChange={(e) => setWeakAreasText(e.target.value)}
          className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm text-slate-100"
        />
      </div>

      {status && (
        <div className="rounded-xl border border-indigo-500/30 bg-indigo-500/10 px-3.5 py-2 text-xs text-indigo-200">
          {status}
        </div>
      )}

      <button
        type="submit"
        disabled={saving}
        className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-500 disabled:opacity-60 transition cursor-pointer"
      >
        {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
        {saving ? 'Saving...' : 'Save Profile'}
      </button>
    </form>
  );
}
