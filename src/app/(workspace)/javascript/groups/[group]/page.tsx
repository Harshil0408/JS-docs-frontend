import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft, ArrowRight, BookOpen, Clock } from 'lucide-react';
import { WorkspaceMetaSync } from '@/components/layout/WorkspaceMetaSync';
import { JsonLd } from '@/components/shared/JsonLd';
import { Badge } from '@/components/ui/badge';
import {
  getGroupHref,
  getModuleById,
  getStageHref,
  getTopicHref,
  WEEKS,
} from '@/config/curriculum';
import { canonicalUrl, SITE_NAME } from '@/lib/seo/metadata';

interface GroupPageProps {
  params: Promise<{ group: string }>;
}

export async function generateStaticParams() {
  return WEEKS.flatMap((w) => w.modules.map((m) => ({ group: m.id })));
}

export async function generateMetadata({
  params,
}: GroupPageProps): Promise<Metadata> {
  const { group: groupId } = await params;
  const match = getModuleById(groupId);
  if (!match) {
    return { title: 'Concept Group Not Found' };
  }

  const href = getGroupHref(match.module.id);
  const title = `${match.module.title} — JavaScript Concepts`;
  const description = `${match.module.description} ${match.module.topics.length} interactive lessons with runnable code, edge cases, and practice.`;

  return {
    title,
    description,
    alternates: { canonical: href },
    openGraph: {
      type: 'website',
      title: `${title} | ${SITE_NAME}`,
      description,
      url: canonicalUrl(href),
    },
    twitter: {
      card: 'summary_large_image',
      title: `${title} | ${SITE_NAME}`,
      description,
    },
  };
}

export default async function GroupHubPage({ params }: GroupPageProps) {
  const { group: groupId } = await params;
  const match = getModuleById(groupId);
  if (!match) {
    notFound();
  }

  const { week: stage, module: group } = match;
  const allGroups = WEEKS.flatMap((w) => w.modules);
  const idx = allGroups.findIndex((m) => m.id === group.id);
  const prevGroup = idx > 0 ? allGroups[idx - 1] : null;
  const nextGroup =
    idx >= 0 && idx < allGroups.length - 1 ? allGroups[idx + 1] : null;

  const href = getGroupHref(group.id);

  const structuredData = [
    {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Home', item: canonicalUrl('/') },
        {
          '@type': 'ListItem',
          position: 2,
          name: 'JavaScript',
          item: canonicalUrl('/javascript'),
        },
        {
          '@type': 'ListItem',
          position: 3,
          name: stage.title,
          item: canonicalUrl(getStageHref(stage.slug)),
        },
        {
          '@type': 'ListItem',
          position: 4,
          name: group.title,
          item: canonicalUrl(href),
        },
      ],
    },
  ];

  return (
    <>
      <WorkspaceMetaSync
        breadcrumb={`JavaScript › ${stage.title} › ${group.title}`}
      />
      <JsonLd data={structuredData} />

      <div className="space-y-7">
        <header className="space-y-3 border-b border-border pb-5">
          <nav
            aria-label="Breadcrumb"
            className="flex flex-wrap items-center gap-1.5 font-mono text-[11px] text-muted-foreground"
          >
            <Link href="/" className="hover:text-foreground hover:underline">
              Home
            </Link>
            <span>/</span>
            <Link
              href="/javascript"
              className="hover:text-foreground hover:underline"
            >
              JavaScript
            </Link>
            <span>/</span>
            <Link
              href={getStageHref(stage.slug)}
              className="hover:text-foreground hover:underline"
            >
              {stage.stageLabel ?? `Stage ${stage.number}`}
            </Link>
            <span>/</span>
            <span className="text-foreground">{group.title}</span>
          </nav>

          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="accent">{group.code}</Badge>
            <span className="font-mono text-[11px] text-muted-foreground">
              {group.topics.length} lessons
            </span>
          </div>

          <h1 className="text-2xl font-semibold tracking-tight text-foreground">
            {group.title}
          </h1>

          <p className="max-w-2xl text-xs sm:text-sm leading-relaxed text-muted-foreground">
            {group.description}
          </p>
        </header>

        <ol className="space-y-3">
          {group.topics.map((topic, index) => (
            <li key={topic.id}>
              <Link
                href={getTopicHref(topic)}
                className="group flex flex-col gap-2 rounded-md border border-border bg-surface p-4 transition-colors hover:border-accent/50"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-xs font-semibold text-accent">
                      {String(index + 1).padStart(2, '0')}
                    </span>
                    <BookOpen className="h-3.5 w-3.5 text-accent" />
                    <h2 className="text-sm font-semibold text-foreground group-hover:text-accent">
                      {topic.title}
                    </h2>
                  </div>
                  <span className="inline-flex items-center gap-1 font-mono text-[11px] text-muted-foreground">
                    <Clock className="h-3 w-3" />
                    {topic.estimatedMinutes} min
                  </span>
                </div>

                <p className="text-xs leading-relaxed text-muted-foreground">
                  {topic.shortProblem}
                </p>

                <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
                  {topic.concepts.slice(0, 4).map((c) => (
                    <Badge key={c} variant="outline" className="text-[10px]">
                      {c}
                    </Badge>
                  ))}
                </div>
              </Link>
            </li>
          ))}
        </ol>

        <nav
          aria-label="Concept group navigation"
          className="flex flex-wrap items-center justify-between gap-3 border-t border-border pt-5 text-xs"
        >
          {prevGroup ? (
            <Link
              href={getGroupHref(prevGroup.id)}
              className="inline-flex items-center gap-1.5 font-medium text-muted-foreground hover:text-foreground"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Previous: {prevGroup.title}</span>
            </Link>
          ) : (
            <Link
              href={getStageHref(stage.slug)}
              className="inline-flex items-center gap-1.5 font-medium text-muted-foreground hover:text-foreground"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Back to {stage.title}</span>
            </Link>
          )}

          {nextGroup ? (
            <Link
              href={getGroupHref(nextGroup.id)}
              className="inline-flex items-center gap-1.5 font-medium text-accent hover:underline"
            >
              <span>Next Group: {nextGroup.title}</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          ) : null}
        </nav>
      </div>
    </>
  );
}
