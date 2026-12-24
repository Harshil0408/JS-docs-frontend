import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft, ArrowRight, BookOpen, ChevronDown, Clock } from 'lucide-react';
import { WorkspaceMetaSync } from '@/components/layout/WorkspaceMetaSync';
import { JsonLd } from '@/components/shared/JsonLd';
import { Badge } from '@/components/ui/badge';
import { getStageCapstone } from '@/config/challenges/stage-capstones';
import { ChallengeRunnerLazy } from '@/features/challenges/components/ChallengeRunnerLazy';
import {
  getGroupHref,
  getStageHref,
  getTopicHref,
  getWeekBySlug,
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

interface StagePageProps {
  params: Promise<{ stage: string }>;
}

export async function generateStaticParams() {
  return WEEKS.map((w) => ({ stage: w.slug }));
}

export async function generateMetadata({
  params,
}: StagePageProps): Promise<Metadata> {
  const { stage: stageSlug } = await params;
  const stage = getWeekBySlug(stageSlug);
  if (!stage) {
    return { title: 'Stage Not Found' };
  }

  const href = getStageHref(stage.slug);
  const hasJs = /javascript|js\b/i.test(stage.title);
  const title = hasJs
    ? `${stage.title}: Complete Guide & Capstone`
    : `${stage.title} in JavaScript: Complete Guide & Capstone`;
  const cleanSubtitle = stripMarkdownPlainText(stage.subtitle);
  const totalStageLessons = stage.modules.reduce(
    (sum, mod) => sum + mod.topics.length,
    0
  );
  const description = `${cleanSubtitle} Master ${totalStageLessons} lessons across ${stage.modules.length} concept groups with runnable examples and a Worker-tested capstone.`;

  return buildPublicMetadata({
    title,
    description,
    pathname: href,
  });
}

export default async function StageHubPage({ params }: StagePageProps) {
  const { stage: stageSlug } = await params;
  const stage = getWeekBySlug(stageSlug);
  if (!stage) {
    notFound();
  }

  const idx = WEEKS.findIndex((w) => w.id === stage.id);
  const prevStage = idx > 0 ? WEEKS[idx - 1] : null;
  const nextStage = idx >= 0 && idx < WEEKS.length - 1 ? WEEKS[idx + 1] : null;
  const href = getStageHref(stage.slug);
  const capstone = getStageCapstone(stage.number);

  const cleanSubtitle = stripMarkdownPlainText(stage.subtitle);
  const totalStageLessons = stage.modules.reduce(
    (sum, mod) => sum + mod.topics.length,
    0
  );
  const stageFaqs = [
    {
      question: `What does ${stage.title} cover in JavaScript?`,
      answer: `${cleanSubtitle} This stage includes ${totalStageLessons} lessons organized into ${stage.modules.length} concept groups: ${stage.modules.map((m) => m.title).join(', ')}.`,
    },
    {
      question: `How should I practice ${stage.title} concepts?`,
      answer: `Read each lesson in order, edit and run the inline Web Worker examples, complete the randomized 5-question recall quiz, and finish with the Stage ${stage.number} capstone challenge.`,
    },
    {
      question: `Do I need an account to study ${stage.title}?`,
      answer: `No. Every lesson, code runner, and visualizer in ${stage.title} is free and open without signing up.`,
    },
  ];
  const relatedBlogPosts = getBlogPostsForLessonSlugs(
    stage.modules.flatMap((mod) => mod.topics.map((t) => t.slug))
  );
  const structuredData = [
    buildBreadcrumbSchema([
      { name: 'Home', pathname: '/' },
      { name: 'JavaScript', pathname: '/javascript' },
      { name: stage.title, pathname: href },
    ]),
    buildCollectionPageSchema({
      name: stage.title,
      description: cleanSubtitle,
      pathname: href,
      itemUrls: stage.modules.map((group) => ({
        name: group.title,
        pathname: getGroupHref(group.id),
      })),
    }),
    buildFaqSchema(stageFaqs),
  ];

  return (
    <>
      <WorkspaceMetaSync breadcrumb={`JavaScript › ${stage.title}`} />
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
            <span className="text-foreground">
              {stage.stageLabel ?? `Stage ${stage.number}`}
            </span>
          </nav>

          <Badge variant="accent">
            {stage.stageLabel ?? `Stage ${stage.number}`}
          </Badge>

          <h1 className="text-2xl font-semibold tracking-tight text-foreground">
            {stage.title}
          </h1>
          <p className="max-w-2xl text-xs sm:text-sm leading-relaxed text-muted-foreground">
            {cleanSubtitle}
          </p>
        </header>

        <div className="space-y-5">
          {stage.modules.map((group) => (
            <section
              key={group.id}
              id={group.id}
              className="rounded-md border border-border bg-surface p-5 space-y-3.5"
            >
              <div className="flex flex-wrap items-start justify-between gap-2 border-b border-border pb-3">
                <div className="space-y-1">
                  <span className="font-mono text-[11px] font-semibold text-accent">
                    {group.code}
                  </span>
                  <h2 className="text-base font-semibold text-foreground">
                    <Link
                      href={getGroupHref(group.id)}
                      className="hover:text-accent hover:underline"
                    >
                      {group.title}
                    </Link>
                  </h2>
                  <p className="text-xs text-muted-foreground">
                    {group.description}
                  </p>
                </div>

                <Link
                  href={getGroupHref(group.id)}
                  className="inline-flex items-center gap-1 text-xs font-medium text-accent hover:underline"
                >
                  <span>Group Overview</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>

              <div className="grid gap-2.5 sm:grid-cols-2">
                {group.topics.map((topic) => (
                  <Link
                    key={topic.id}
                    href={getTopicHref(topic)}
                    className="group flex flex-col justify-between gap-2 rounded-sm border border-border bg-background p-3.5 transition-colors hover:border-accent/50"
                  >
                    <div className="space-y-1">
                      <div className="flex items-center justify-between gap-2">
                        <span className="flex items-center gap-1.5 text-xs font-semibold text-foreground group-hover:text-accent">
                          <BookOpen className="h-3.5 w-3.5 shrink-0 text-accent" />
                          <span>{topic.title}</span>
                        </span>
                        <span className="inline-flex items-center gap-1 font-mono text-[10px] text-muted-foreground shrink-0">
                          <Clock className="h-3 w-3" />
                          {topic.estimatedMinutes}m
                        </span>
                      </div>
                      <p className="line-clamp-2 text-xs leading-relaxed text-muted-foreground">
                        {topic.shortProblem}
                      </p>
                    </div>
                  </Link>
                ))}
              </div>
            </section>
          ))}
        </div>

        {capstone ? (
          <section className="space-y-3 border-t border-border pt-6">
            <div className="space-y-1">
              <Badge variant="accent">Stage {stage.number} Mixed Capstone</Badge>
              <h2 className="text-base font-semibold text-foreground">
                Prove Mastery Across {stage.title}
              </h2>
              <p className="text-xs text-muted-foreground">
                Combines concepts from all {stage.modules.length} groups in this
                stage with automated browser Web Worker tests.
              </p>
            </div>
            <ChallengeRunnerLazy
              topicId={stage.id}
              challenges={[capstone]}
            />
          </section>
        ) : null}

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
          aria-labelledby="stage-faq-heading"
          className="space-y-3 border-t border-border pt-6"
        >
          <h2
            id="stage-faq-heading"
            className="text-base font-semibold tracking-tight text-foreground"
          >
            Frequently Asked Questions about {stage.title}
          </h2>
          <div className="space-y-2">
            {stageFaqs.map((faq) => (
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
          aria-label="Stage navigation"
          className="flex flex-wrap items-center justify-between gap-3 border-t border-border pt-5 text-xs"
        >
          {prevStage ? (
            <Link
              href={getStageHref(prevStage.slug)}
              className="inline-flex items-center gap-1.5 font-medium text-muted-foreground hover:text-foreground"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>
                {prevStage.stageLabel ?? `Stage ${prevStage.number}`}:{' '}
                {prevStage.title}
              </span>
            </Link>
          ) : (
            <Link
              href="/javascript"
              className="inline-flex items-center gap-1.5 font-medium text-muted-foreground hover:text-foreground"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>All JavaScript Stages</span>
            </Link>
          )}

          {nextStage ? (
            <Link
              href={getStageHref(nextStage.slug)}
              className="inline-flex items-center gap-1.5 font-medium text-accent hover:underline"
            >
              <span>
                Next: {nextStage.stageLabel ?? `Stage ${nextStage.number}`} —{' '}
                {nextStage.title}
              </span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          ) : null}
        </nav>
      </div>
    </>
  );
}
