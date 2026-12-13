import { Suspense } from 'react';
import type { Metadata } from 'next';
import { WorkspaceMetaSync } from '@/components/layout/WorkspaceMetaSync';
import { DashboardCurriculumModules } from '@/features/progress/components/DashboardCurriculumModules';
import { DashboardProgressSkeleton } from '@/features/progress/components/DashboardProgressSkeleton';
import { DashboardUserProgressStream } from '@/features/progress/components/DashboardUserProgressStream';

export const metadata: Metadata = {
  title: 'Learning Dashboard',
  description:
    'Personal learning dashboard tracking understood topics, coding challenges, spaced revision schedule, and build progress.',
  robots: {
    index: false,
    follow: false,
  },
};

export default function DashboardPage() {
  return (
    <>
      <WorkspaceMetaSync breadcrumb="Workspace › Learning Overview" />
      <div className="space-y-6">
        <Suspense fallback={<DashboardProgressSkeleton />}>
          <DashboardUserProgressStream />
        </Suspense>

        <DashboardCurriculumModules />
      </div>
    </>
  );
}
