import { Suspense, type ReactNode } from 'react';
import { getAuthenticatedStudentContext } from '@/lib/auth/require-user';
import { AppShell } from '@/components/layout/AppShell';

export const instant = false;

async function AuthenticatedShell({ children }: { children: ReactNode }) {
  const { profile } = await getAuthenticatedStudentContext();
  return <AppShell profile={profile}>{children}</AppShell>;
}

export default function ProtectedLayout({ children }: { children: ReactNode }) {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-slate-950 text-slate-300 flex items-center justify-center text-sm">
          Loading your workspace...
        </div>
      }
    >
      <AuthenticatedShell>{children}</AuthenticatedShell>
    </Suspense>
  );
}
