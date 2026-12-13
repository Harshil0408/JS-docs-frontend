import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { JsonLd } from '@/components/shared/JsonLd';
import { RealWorldProjectServerView } from '@/features/real-world/components/RealWorldProjectServerView';
import { canonicalUrl, SITE_NAME } from '@/lib/seo/metadata';
import {
  getAllPublicProjectIds,
  getPublicProjectDetail,
} from '@/server/services/project.service';

export function generateStaticParams() {
  return getAllPublicProjectIds().map((id) => ({ id }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const detail = getPublicProjectDetail(id);
  if (!detail) return { title: 'Real-World Build' };

  const href = `/projects/${detail.project.id}`;
  return {
    title: detail.project.title,
    description: detail.project.realWorldProblem,
    alternates: {
      canonical: href,
    },
    openGraph: {
      type: 'article',
      title: `${detail.project.title} — ${SITE_NAME}`,
      description: detail.project.realWorldProblem,
      url: canonicalUrl(href),
    },
    twitter: {
      card: 'summary_large_image',
      title: `${detail.project.title} — ${SITE_NAME}`,
      description: detail.project.realWorldProblem,
    },
  };
}

export default async function ProjectDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const detail = getPublicProjectDetail(id);
  if (!detail) notFound();

  const href = canonicalUrl(`/projects/${detail.project.id}`);
  const structuredData = [
    {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        {
          '@type': 'ListItem',
          position: 1,
          name: 'Home',
          item: canonicalUrl('/'),
        },
        {
          '@type': 'ListItem',
          position: 2,
          name: 'Build It in Real Life',
          item: canonicalUrl('/projects'),
        },
        {
          '@type': 'ListItem',
          position: 3,
          name: detail.project.title,
          item: href,
        },
      ],
    },
    {
      '@context': 'https://schema.org',
      '@type': 'LearningResource',
      name: detail.project.title,
      description: detail.project.realWorldProblem,
      url: href,
      learningResourceType: 'Interactive Coding Build',
      educationalLevel: detail.project.difficulty,
    },
  ];

  return (
    <>
      <JsonLd data={structuredData} />
      <RealWorldProjectServerView projectId={detail.project.id} />
    </>
  );
}
