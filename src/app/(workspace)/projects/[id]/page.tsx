import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { JsonLd } from '@/components/shared/JsonLd';
import { RealWorldProjectServerView } from '@/features/real-world/components/RealWorldProjectServerView';
import { buildPublicMetadata } from '@/lib/seo/metadata';
import {
  buildBreadcrumbSchema,
  buildTechArticleSchema,
} from '@/lib/seo/schema';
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
  return buildPublicMetadata({
    title: `${detail.project.title}: JavaScript Implementation & Tests`,
    description: detail.project.realWorldProblem,
    pathname: href,
    type: 'article',
  });
}

export default async function ProjectDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const detail = getPublicProjectDetail(id);
  if (!detail) notFound();

  const pathname = `/projects/${detail.project.id}`;
  const structuredData = [
    buildBreadcrumbSchema([
      { name: 'Home', pathname: '/' },
      { name: 'Real-World Builds', pathname: '/projects' },
      { name: detail.project.title, pathname },
    ]),
    buildTechArticleSchema({
      headline: detail.project.title,
      description: detail.project.realWorldProblem,
      pathname,
      dateModified: '2026-12-07',
    }),
  ];

  return (
    <>
      <JsonLd data={structuredData} />
      <RealWorldProjectServerView projectId={detail.project.id} />
    </>
  );
}
