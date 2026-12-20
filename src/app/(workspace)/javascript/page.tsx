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
import { getAllBlogPosts } from '@/content/blog/posts';
import {
  buildPublicMetadata,
  stripMarkdownPlainText,
} from '@/lib/seo/metadata';
import {
  buildBreadcrumbSchema,
  buildCollectionPageSchema,
} from '@/lib/seo/schema';

export const metadata: Metadata = buildPublicMetadata({
  title: 'JavaScript Tutorial & Roadmap: 124 Interactive Lessons',
  description:
    'Learn JavaScript from zero to engine internals across 9 stages, 21 concept groups, and 124 lessons with inline Web Worker code execution, visualizers, and practice.',
  pathname: '/javascript',
});

export default function JavaScriptHubPage() {
  const totalLessons = getAllTopics().length;
  const totalGroups = WEEKS.reduce((sum, w) => sum + w.modules.length, 0);
  const featuredGuides = getAllBlogPosts().slice(0, 4);

  const structuredData = [
    buildBreadcrumbSchema([
      { name: 'Home', pathname: '/' },
      { name: 'JavaScript', pathname: '/javascript' },
    ]),
    buildCollectionPageSchema({
      name: 'JavaScript Tutorial & Curriculum Roadmap',
      description: `Structured ${WEEKS.length}-stage JavaScript curriculum with ${totalGroups} concept groups and ${totalLessons} dedicated interactive lessons.`,
      pathname: '/javascript',
      itemUrls: WEEKS.map((stage) => ({
        name: stage.title,
        pathname: getStageHref(stage.slug),
      })),
    }),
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
                      {stripMarkdownPlainText(stage.subtitle)}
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

        {/* Contextual Engineering Blog Guides */}
        <section
          aria-label="JavaScript deep-dive engineering guides"
          className="rounded-md border border-border bg-surface p-5 space-y-4"
        >
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border pb-3">
            <div className="space-y-0.5">
              <p className="font-mono text-[11px] font-semibold uppercase tracking-wider text-accent">
                Deep-Dive Guides
              </p>
              <h2 className="text-base font-semibold text-foreground">
                JavaScript Concepts &amp; Interview Guides
              </h2>
            </div>
            <Link
              href="/blog"
              className="inline-flex items-center gap-1 text-xs font-medium text-accent hover:underline"
            >
              <span>Browse all guides</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
          <div className="grid gap-3 md:grid-cols-2">
            {featuredGuides.map((post) => (
              <Link
                key={post.slug}
                href={`/blog/${post.slug}`}
                className="flex flex-col justify-between gap-1.5 rounded-sm border border-border bg-background p-3.5 transition-colors hover:border-accent/60"
              >
                <span className="font-mono text-[10px] text-accent">
                  {post.category} · {post.readingMinutes} min read
                </span>
                <span className="text-xs font-semibold text-foreground">
                  {post.title}
                </span>
              </Link>
            ))}
          </div>
        </section>
      </div>
    </>
  );
}
