import type { Metadata } from 'next';
import { JsonLd } from '@/components/shared/JsonLd';
import { RealWorldProjectServerView } from '@/features/real-world/components/RealWorldProjectServerView';
import { buildPublicMetadata } from '@/lib/seo/metadata';
import {
  buildBreadcrumbSchema,
  buildCollectionPageSchema,
} from '@/lib/seo/schema';
import { getPublicProjectSummaries } from '@/server/services/project.service';

export const metadata: Metadata = buildPublicMetadata({
  title: 'Real-World JavaScript Projects & Utility Builds (11 Tested Labs)',
  description:
    'Implement 11 real-world JavaScript utilities tested in isolated Web Workers: state store, cycle-safe deep clone, event emitter, LRU memoizer, retry wrapper, and concurrency pool.',
  pathname: '/projects',
});

export default function ProjectsPage() {
  const summaries = getPublicProjectSummaries();
  const structuredData = [
    buildBreadcrumbSchema([
      { name: 'Home', pathname: '/' },
      { name: 'Real-World JavaScript Builds', pathname: '/projects' },
    ]),
    buildCollectionPageSchema({
      name: 'Real-World JavaScript Builds — Mastery Lab',
      description:
        'Eleven hands-on JavaScript utility builds verified in isolated browser Web Workers.',
      pathname: '/projects',
      itemUrls: summaries.map((p) => ({
        name: p.title,
        pathname: `/projects/${p.id}`,
      })),
    }),
  ];

  return (
    <>
      <JsonLd data={structuredData} />
      <RealWorldProjectServerView />
    </>
  );
}
