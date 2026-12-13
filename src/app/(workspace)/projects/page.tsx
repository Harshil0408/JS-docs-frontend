import type { Metadata } from 'next';
import { JsonLd } from '@/components/shared/JsonLd';
import { RealWorldProjectServerView } from '@/features/real-world/components/RealWorldProjectServerView';
import { canonicalUrl, SITE_NAME } from '@/lib/seo/metadata';
import { getPublicProjectSummaries } from '@/server/services/project.service';

export const metadata: Metadata = {
  title: 'Build It in Real Life',
  description:
    'Eleven hands-on JavaScript utility builds tested in isolated Web Workers: state store, cycle-safe deep clone, event emitters, LRU memoizer, retry & backoff wrapper, bounded concurrency pool, deduplicated search client, and functional helpers.',
  alternates: {
    canonical: '/projects',
  },
  openGraph: {
    type: 'website',
    title: `Build It in Real Life — ${SITE_NAME}`,
    description:
      'Apply closures, prototypes, promises, retries & concurrency pools in 11 tested JavaScript utility builds.',
    url: canonicalUrl('/projects'),
  },
  twitter: {
    card: 'summary_large_image',
    title: `Build It in Real Life — ${SITE_NAME}`,
    description:
      'Eleven production JavaScript utility builds verified in isolated Web Workers.',
  },
};

export default function ProjectsPage() {
  const summaries = getPublicProjectSummaries();
  const structuredData = {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    name: 'Build It in Real Life — Frontend Mastery Lab',
    url: canonicalUrl('/projects'),
    mainEntity: {
      '@type': 'ItemList',
      itemListElement: summaries.map((p, index) => ({
        '@type': 'ListItem',
        position: index + 1,
        name: p.title,
        url: canonicalUrl(`/projects/${p.id}`),
      })),
    },
  };

  return (
    <>
      <JsonLd data={structuredData} />
      <RealWorldProjectServerView />
    </>
  );
}
