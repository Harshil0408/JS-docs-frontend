import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight, BookOpen, Layers } from 'lucide-react';
import { WorkspaceMetaSync } from '@/components/layout/WorkspaceMetaSync';
import { JsonLd } from '@/components/shared/JsonLd';
import { Badge } from '@/components/ui/badge';
import {
  getAllTopics,
  getGroupHref,
  getStageHref,
  getTopicHref,
  WEEKS,
} from '@/config/curriculum';
import { canonicalUrl, SITE_NAME } from '@/lib/seo/metadata';

export const metadata: Metadata = {
  title: 'JavaScript Documentation & Curriculum Hub',
  description:
    'Complete 9-stage, 124-lesson JavaScript engineering documentation covering syntax, closures, prototypes, promises, the Event Loop, DOM APIs, and engine internals with live runnable code.',
  alternates: {
    canonical: '/javascript',
  },
  openGraph: {
    type: 'website',
    title: `JavaScript Documentation & Curriculum Hub | ${SITE_NAME}`,
    description:
      'Explore all 9 stages, 21 concept groups, and 124 interactive JavaScript lessons with live Web Worker code examples.',
    url: canonicalUrl('/javascript'),
  },
  twitter: {
    card: 'summary_large_image',
    title: `JavaScript Documentation | ${SITE_NAME}`,
    description:
      '124 interactive JavaScript lessons from fundamentals to V8 engine internals.',
  },
};

export default function JavaScriptHubPage() {
  const totalLessons = getAllTopics().length;
  const totalGroups = WEEKS.reduce((sum, w) => sum + w.modules.length, 0);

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
          name: 'JavaScript',
          item: canonicalUrl('/javascript'),
        },
      ],
    },
    {
      '@context': 'https://schema.org',
      '@type': 'CollectionPage',
      name: 'JavaScript Engineering Documentation',
      description: `Structured ${WEEKS.length}-stage JavaScript curriculum with ${totalGroups} concept groups and ${totalLessons} dedicated interactive lessons.`,
      url: canonicalUrl('/javascript'),
    },
  ];

  return (
    <>
      <WorkspaceMetaSync breadcrumb="JavaScript › Documentation Hub" />
      <JsonLd data={structuredData} />

      <div className="space-y-8">
        <header className="space-y-3 border-b border-border pb-5">
          <nav
            aria-label="Breadcrumb"
            className="flex items-center gap-1.5 font-mono text-[11px] text-muted-foreground"
          >
            <Link href="/" className="hover:text-foreground hover:underline">
              Home
            </Link>
            <span>/</span>
            <span className="text-foreground">JavaScript</span>
          </nav>

          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="accent">JavaScript Path</Badge>
            <span className="font-mono text-[11px] text-muted-foreground">
              {WEEKS.length} Stages · {totalGroups} Concept Groups ·{' '}
              {totalLessons} Lessons
            </span>
          </div>

          <h1 className="text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
            JavaScript Engineering Documentation
          </h1>

          <p className="max-w-3xl text-xs sm:text-sm leading-relaxed text-muted-foreground">
            Learn JavaScript from programming foundations to ECMAScript engine
            internals. Every concept has its own dedicated page with runnable
            examples, mental models, edge cases, common mistakes, and automated
            practice.
          </p>
        </header>

        <div className="space-y-6">
          {WEEKS.map((stage) => {
            const lessonCount = stage.modules.reduce(
              (acc, mod) => acc + mod.topics.length,
              0
            );
            return (
              <section
                key={stage.id}
                id={`stage-${stage.number}`}
                className="rounded-md border border-border bg-surface p-5 space-y-4"
              >
                <div className="flex flex-wrap items-start justify-between gap-3 border-b border-border pb-3">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <Layers className="h-4 w-4 text-accent" />
                      <span className="font-mono text-[11px] font-semibold uppercase tracking-wider text-accent">
                        {stage.stageLabel ?? `Stage ${stage.number}`}
                      </span>
                      <span className="font-mono text-[11px] text-muted-foreground">
                        · {stage.modules.length} groups · {lessonCount} lessons
                      </span>
                    </div>
                    <h2 className="text-base font-semibold tracking-tight text-foreground sm:text-lg">
                      <Link
                        href={getStageHref(stage.slug)}
                        className="hover:text-accent hover:underline"
                      >
                        {stage.title}
                      </Link>
                    </h2>
                    <p className="text-xs text-muted-foreground">
                      {stage.subtitle}
                    </p>
                  </div>

                  <Link
                    href={getStageHref(stage.slug)}
                    className="inline-flex items-center gap-1 text-xs font-medium text-accent hover:underline"
                  >
                    <span>Open Stage Hub</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>

                <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
                  {stage.modules.map((group) => (
                    <div
                      key={group.id}
                      className="rounded-sm border border-border bg-background p-3.5 space-y-2.5"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <Link
                          href={getGroupHref(group.id)}
                          className="flex items-center gap-1.5 text-xs font-semibold text-foreground hover:text-accent hover:underline"
                        >
                          <BookOpen className="h-3.5 w-3.5 shrink-0 text-accent" />
                          <span>{group.title}</span>
                        </Link>
                        <span className="font-mono text-[10px] text-muted-foreground shrink-0">
                          {group.topics.length}
                        </span>
                      </div>

                      <ul className="space-y-1">
                        {group.topics.map((topic) => (
                          <li key={topic.id}>
                            <Link
                              href={getTopicHref(topic)}
                              className="block truncate rounded-xs px-1.5 py-0.5 text-xs text-muted-foreground transition-colors hover:bg-surface-subtle hover:text-foreground"
                            >
                              {topic.title}
                            </Link>
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              </section>
            );
          })}
        </div>
      </div>
    </>
  );
}
