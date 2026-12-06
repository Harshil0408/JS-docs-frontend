import { Suspense } from 'react';
import type { Metadata } from 'next';
import { WorkspaceShell } from '@/components/layout/WorkspaceShell';
import { JsonLd } from '@/components/shared/JsonLd';
import { DashboardCurriculumModules } from '@/features/progress/components/DashboardCurriculumModules';
import { DashboardProgressSkeleton } from '@/features/progress/components/DashboardProgressSkeleton';
import { DashboardUserProgressStream } from '@/features/progress/components/DashboardUserProgressStream';
import { canonicalUrl, SITE_NAME } from '@/lib/seo/metadata';
import { getPublicSidebarNav } from '@/server/services/curriculum.service';

export const metadata: Metadata = {
  title: {
    absolute: `${SITE_NAME} — JavaScript Execution, Memory & Functional Engineering`,
  },
  description:
    'Interactive JavaScript execution simulator, memory reachability visualizer, 304+ active recall questions, and 7 tested utility builds.',
  alternates: {
    canonical: '/',
  },
  openGraph: {
    type: 'website',
    title: `${SITE_NAME} — JavaScript Execution & Functional Engineering`,
    description:
      'Step through AST execution contexts, lexical environments, closures, and real-world JavaScript pipelines.',
    url: canonicalUrl('/'),
  },
  twitter: {
    card: 'summary_large_image',
    title: SITE_NAME,
    description:
      'Interactive engineering workspace for JavaScript execution internals, memory graphs, and practical builds.',
  },
};

export default function HomePage() {
  const nav = getPublicSidebarNav();

  const structuredData = [
    {
      '@context': 'https://schema.org',
      '@type': 'WebSite',
      name: SITE_NAME,
      url: canonicalUrl('/'),
    },
    {
      '@context': 'https://schema.org',
      '@type': 'Course',
      name: nav.weekTitle,
      description:
        'Hands-on JavaScript internals curriculum covering Execution Contexts, Memory & Copying, and Functional Data Pipelines.',
      provider: {
        '@type': 'Organization',
        name: SITE_NAME,
        url: canonicalUrl('/'),
      },
      numberOfCredits: nav.totalTopics,
      hasCourseInstance: {
        '@type': 'CourseInstance',
        courseMode: 'online',
      },
    },
  ];

  return (
    <WorkspaceShell breadcrumb="Dashboard › Week 1 Roadmap">
      <JsonLd data={structuredData} />
      <div className="space-y-6">
        <Suspense fallback={<DashboardProgressSkeleton />}>
          <DashboardUserProgressStream />
        </Suspense>

        <DashboardCurriculumModules />
      </div>
    </WorkspaceShell>
  );
}
