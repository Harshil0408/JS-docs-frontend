import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft, ArrowRight, BookOpen, ChevronDown, Clock } from 'lucide-react';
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
import { getBlogPostsForLessonSlugs } from '@/content/blog/posts';
import {
  buildPublicMetadata,
  stripMarkdownPlainText,
} from '@/lib/seo/metadata';
import {
  buildBreadcrumbSchema,
  buildCollectionPageSchema,
  buildFaqSchema,
} from '@/lib/seo/schema';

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
  const hasJs = /javascript|js\b/i.test(match.module.title);
  const title = hasJs
    ? `${match.module.title}: Complete Learning Guide`
    : `${match.module.title} in JavaScript: Concepts, Examples & Practice`;
  const cleanDesc = stripMarkdownPlainText(match.module.description);
  const description = `${cleanDesc} Study ${match.module.topics.length} interactive lessons with runnable code, common mistakes, and recall practice.`;

  return buildPublicMetadata({
    title,
    description,
    pathname: href,
  });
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
  const cleanGroupDesc = stripMarkdownPlainText(
    group.groupSummary ?? group.description
  );
  const groupFaqs = [
    {
      question: `What does ${group.title} cover in JavaScript?`,
      answer: `${cleanGroupDesc} This concept group includes ${group.topics.length} dedicated lessons: ${group.topics.map((t) => stripMarkdownPlainText(t.title)).join(', ')}.`,
    },
    {
      question: `In what order should I study ${group.title}?`,
      answer: `Follow the lessons from top to bottom—starting with ${stripMarkdownPlainText(group.topics[0]?.title ?? group.title)}—because each lesson builds directly on the previous mental model and examples.`,
    },
    {
      question: `How can I practice ${group.title} concepts interactively?`,
      answer: `Every lesson in ${group.title} includes editable Web Worker code examples, common mistakes, and randomized 5-question recall drills that automatically feed missed items into your Spaced Revision queue.`,
    },
  ];
  const relatedBlogPosts = getBlogPostsForLessonSlugs(
    group.topics.map((t) => t.slug)
  );

  const structuredData = [
    buildBreadcrumbSchema([
      { name: 'Home', pathname: '/' },
      { name: 'JavaScript', pathname: '/javascript' },
      { name: stage.title, pathname: getStageHref(stage.slug) },
      { name: group.title, pathname: href },
    ]),
    buildCollectionPageSchema({
      name: group.title,
      description: cleanGroupDesc,
      pathname: href,
      itemUrls: group.topics.map((topic) => ({
        name: stripMarkdownPlainText(topic.title),
        pathname: getTopicHref(topic),
      })),
    }),
    buildFaqSchema(groupFaqs),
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

        {relatedBlogPosts.length > 0 ? (
          <section
            aria-label="Related deep-dive guides"
            className="rounded-md border border-border bg-surface p-5 space-y-3"
          >
            <p className="font-mono text-[11px] font-semibold uppercase tracking-wider text-accent">
              Related Deep-Dive Guides
            </p>
            <div className="grid gap-2.5 sm:grid-cols-2">
              {relatedBlogPosts.map((post) => (
                <Link
                  key={post.slug}
                  href={`/blog/${post.slug}`}
                  className="flex items-center justify-between gap-2 rounded-sm border border-border bg-background px-3.5 py-2.5 text-xs font-medium text-foreground transition-colors hover:border-accent/60"
                >
                  <span>{post.title}</span>
                  <ArrowRight className="h-3.5 w-3.5 shrink-0 text-accent" />
                </Link>
              ))}
            </div>
          </section>
        ) : null}

        <section
          id="faq"
          aria-labelledby="group-faq-heading"
          className="space-y-3 border-t border-border pt-6"
        >
          <h2
            id="group-faq-heading"
            className="text-base font-semibold tracking-tight text-foreground"
          >
            Frequently Asked Questions about {group.title}
          </h2>
          <div className="space-y-2">
            {groupFaqs.map((faq) => (
              <details
                key={faq.question}
                className="group rounded-md border border-border bg-surface p-3.5"
              >
                <summary className="flex cursor-pointer list-none items-center justify-between gap-3 text-xs font-semibold text-foreground select-none sm:text-sm">
                  <span>{faq.question}</span>
                  <ChevronDown className="h-4 w-4 shrink-0 text-muted-foreground transition-transform duration-150 group-open:rotate-180 motion-reduce:transition-none" />
                </summary>
                <p className="mt-2 border-t border-border/60 pt-2 text-xs leading-relaxed text-muted-foreground sm:text-[13px]">
                  {faq.answer}
                </p>
              </details>
            ))}
          </div>
        </section>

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
