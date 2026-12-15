import { Suspense } from 'react';
import type { Metadata } from 'next';
import { WorkspaceMetaSync } from '@/components/layout/WorkspaceMetaSync';
import { AccountSecurityCardClient } from '@/features/settings/components/AccountSecurityCardClient';
import { SettingsClientForm } from '@/features/settings/components/SettingsClientForm';
import { getEmailVerificationStatusForCurrentUser } from '@/server/services/auth-tokens.service';
import { getServerLearningStateForRead } from '@/server/services/progress.service';

export const metadata: Metadata = {
  title: 'Workspace Settings & Backup',
  description:
    'Manage color themes, editor settings, and export or restore your server-backed learning progress JSON.',
  robots: {
    index: false,
    follow: false,
  },
};

async function SettingsStreamSection() {
  const [{ session, state }, emailStatus] = await Promise.all([
    getServerLearningStateForRead(),
    getEmailVerificationStatusForCurrentUser(),
  ]);
  const profileLabel = session.profile
    ? `@${session.profile.username} (${session.profile.displayName})`
    : 'Guest Learner (Session Cookie)';

  return (
    <div className="space-y-6">
      <AccountSecurityCardClient
        authenticated={emailStatus.authenticated}
        email={emailStatus.email}
        verifiedAt={emailStatus.verifiedAt}
      />
      <SettingsClientForm
        initialState={state}
        initialProfileLabel={profileLabel}
      />
    </div>
  );
}

export default function SettingsPage() {
  return (
    <>
      <WorkspaceMetaSync breadcrumb="Settings › Preferences & Backups" />
      <Suspense
        fallback={
          <div className="space-y-4 animate-pulse">
            <div className="h-14 rounded-md border border-border bg-surface p-4" />
            <div className="h-44 rounded-md border border-border bg-surface p-4" />
          </div>
        }
      >
        <SettingsStreamSection />
      </Suspense>
    </>
  );
}
