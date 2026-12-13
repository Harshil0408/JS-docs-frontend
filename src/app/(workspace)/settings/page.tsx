import { Suspense } from 'react';
import type { Metadata } from 'next';
import { WorkspaceMetaSync } from '@/components/layout/WorkspaceMetaSync';
import { SettingsClientForm } from '@/features/settings/components/SettingsClientForm';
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
  const { session, state } = await getServerLearningStateForRead();
  const profileLabel = session.profile
    ? `@${session.profile.username} (${session.profile.displayName})`
    : 'Guest Learner (Session Cookie)';

  return (
    <SettingsClientForm
      initialState={state}
      initialProfileLabel={profileLabel}
    />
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
