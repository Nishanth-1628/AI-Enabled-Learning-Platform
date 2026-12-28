import { getAuthenticatedStudentContext } from '@/lib/auth/require-user';
import { ProfileForm } from '@/components/profile/ProfileForm';

export const instant = false;

export default async function ProfilePage() {
  const { profile } = await getAuthenticatedStudentContext();

  return (
    <div className="max-w-3xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Student Profile &amp; Skill Details</h1>
        <p className="text-sm text-slate-400 mt-1">
          Keep your target role, language preferences, and skill info up to date so AI tasks match
          your goals.
        </p>
      </div>
      <ProfileForm profile={profile} />
    </div>
  );
}
