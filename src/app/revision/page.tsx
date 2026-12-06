import { Suspense } from 'react';
import type { Metadata } from 'next';
import { WorkspaceShell } from '@/components/layout/WorkspaceShell';
import { RevisionQueueSkeleton } from '@/features/revision/components/RevisionQueueSkeleton';
import { RevisionStreamView } from '@/features/revision/components/RevisionStreamView';

export const metadata: Metadata = {
  title: 'Spaced Revision Queue',
  description:
    'Topics flagged for reinforcement or unresolved concepts in your active recall workspace.',
  robots: {
    index: false,
    follow: false,
  },
};

export default function RevisionPage() {
  return (
    <WorkspaceShell breadcrumb="Workspace › Spaced Revision Queue">
      <Suspense fallback={<RevisionQueueSkeleton />}>
        <RevisionStreamView />
      </Suspense>
    </WorkspaceShell>
  );
}
