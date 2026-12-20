import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Calendar,
  ChevronDown,
  Clock,
  User,
} from 'lucide-react';
import { WorkspaceMetaSync } from '@/components/layout/WorkspaceMetaSync';
import { JsonLd } from '@/components/shared/JsonLd';
import { TopicGuideSection } from '@/components/shared/TopicGuideSection';
import { Badge } from '@/components/ui/badge';
import {
  getAllTopics,
  getGroupHref,
  getModuleForTopic,
  getStageForTopic,
  getStageHref,
  getTopicHref,
} from '@/config/curriculum';
import { ChallengeRunnerLazy } from '@/features/challenges/components/ChallengeRunnerLazy';
import { PracticeSessionLazy } from '@/features/practice/components/PracticeSessionLazy';
import { ConnectedProjectsSection } from '@/features/roadmap/components/ConnectedProjectsSection';
import { TopicPrerequisitesBanner } from '@/features/roadmap/components/TopicPrerequisitesBanner';
import { TopicProgressActions } from '@/features/roadmap/components/TopicProgressActions';
import { TopicTabsWorkspace } from '@/features/roadmap/components/TopicTabsWorkspace';
import { TopicWorkspaceLabSlot } from '@/features/roadmap/components/TopicWorkspaceLabSlot';
import { getBlogPostsForLesson } from '@/content/blog/posts';
import {
  buildLessonFaqs,
  buildLessonKeywords,
  buildLessonSeoDescription,
  buildLessonSeoTitle,
} from '@/lib/seo/lesson-seo';
import { canonicalUrl, SITE_NAME } from '@/lib/seo/metadata';
import {
  getCachedTopicBySlug,
  getPublicTopicPagePayloadBySlug,
  getTopicLastModified,
} from '@/server/services/curriculum.service';

interface JavaScriptLessonPageProps {
  params: Promise<{ slug: string }>;
}

const EDITORIAL_AUTHOR = 'Mastery Lab Editorial';

function stripMarkdown(input: string): string {
  return input.replace(/\*\*/g, '').replace(/`/g, '').trim();
}

export async function generateStaticParams() {
  return getAllTopics().map((t) => ({ slug: t.slug }));
}

export async function generateMetadata({
  params,
}: JavaScriptLessonPageProps): Promise<Metadata> {
  const { slug } = await params;
  const topic = getCachedTopicBySlug(slug);
  if (!topic) {
    return { title: 'Lesson Not Found' };
  }

  const href = getTopicHref(topic);
  const group = getModuleForTopic(topic.id);
  const payload = getPublicTopicPagePayloadBySlug(slug);
  const lastModified = getTopicLastModified(topic.id);
  const seoTitle = buildLessonSeoTitle(topic);
  const seoDescription = buildLessonSeoDescription(topic, payload?.guide);
  const seoKeywords = buildLessonKeywords(topic, group?.title);

  return {
    title: seoTitle,
    description: seoDescription,
    keywords: seoKeywords,
    alternates: {
      canonical: href,
    },
    openGraph: {
      type: 'article',
      title: `${seoTitle} | ${SITE_NAME}`,
      description: seoDescription,
      url: canonicalUrl(href),
      modifiedTime: `${lastModified}T00:00:00.000Z`,
      authors: [EDITORIAL_AUTHOR],
      tags: seoKeywords,
    },
    twitter: {
      card: 'summary_large_image',
      title: `${seoTitle} | ${SITE_NAME}`,
      description: seoDescription,
    },
  };
}

export default async function JavaScriptLessonPage({
  params,
}: JavaScriptLessonPageProps) {
  const { slug } = await params;
  const payload = getPublicTopicPagePayloadBySlug(slug);

  if (!payload) {
    notFound();
  }

  const { topic, moduleCode, guide, relatedTopics, previousTopic, nextTopic } =
    payload;
  const stage = getStageForTopic(topic.id);
  const group = getModuleForTopic(topic.id);
  const canonicalHref = getTopicHref(topic);
  const canonicalTopicUrl = canonicalUrl(canonicalHref);
  const lastModified = getTopicLastModified(topic.id);

  const directAnswer = stripMarkdown(
    guide.story?.mentalModel?.summary ??
      guide.officialDefinition?.simpleExplanation ??
      topic.shortProblem
  );
  const lessonFaqs = buildLessonFaqs(topic, guide);
  const lessonKeywords = buildLessonKeywords(topic, group?.title);
  const relatedBlogPosts = getBlogPostsForLesson(topic.slug);

  const breadcrumbItems = [
    { '@type': 'ListItem', position: 1, name: 'Home', item: canonicalUrl('/') },
    {
      '@type': 'ListItem',
      position: 2,
      name: 'JavaScript',
      item: canonicalUrl('/javascript'),
    },
    ...(stage
      ? [
          {
            '@type': 'ListItem',
            position: 3,
            name: stage.title,
            item: canonicalUrl(getStageHref(stage.slug)),
          },
        ]
      : []),
    ...(group
      ? [
          {
            '@type': 'ListItem',
            position: stage ? 4 : 3,
            name: group.title,
            item: canonicalUrl(getGroupHref(group.id)),
          },
        ]
      : []),
    {
      '@type': 'ListItem',
      position: (stage ? 1 : 0) + (group ? 1 : 0) + 3,
      name: topic.title,
      item: canonicalTopicUrl,
    },
  ];

  // Accurate TechArticle + BreadcrumbList JSON-LD matching visible content (no FAQPage spam)
  const structuredData = [
    {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: breadcrumbItems,
    },
    {
      '@context': 'https://schema.org',
      '@type': 'TechArticle',
      headline: topic.title,
      description: directAnswer,
      url: canonicalTopicUrl,
      mainEntityOfPage: {
        '@type': 'WebPage',
        '@id': canonicalTopicUrl,
      },
      author: {
        '@type': 'Organization',
        name: EDITORIAL_AUTHOR,
        url: canonicalUrl('/about'),
      },
      publisher: {
        '@type': 'Organization',
        name: SITE_NAME,
        url: canonicalUrl('/'),
      },
      datePublished: '2026-12-07',
      dateModified: lastModified,
      inLanguage: 'en',
      timeRequired: `PT${topic.estimatedMinutes}M`,
      about: topic.concepts,
      keywords: lessonKeywords.join(', '),
    },
    ...(lessonFaqs.length > 0
      ? [
          {
            '@context': 'https://schema.org',
            '@type': 'FAQPage',
            mainEntity: lessonFaqs.map((faq) => ({
              '@type': 'Question',
              name: faq.question,
              acceptedAnswer: {
                '@type': 'Answer',
                text: faq.answer,
              },
            })),
          },
        ]
      : []),
  ];

  const hasLab = Boolean(topic.labKind);
  const hasPractice = payload.practiceBankMeta.totalQuestions > 0;
  const hasChallenges =
    payload.challenges.length > 0 || payload.connectedProjects.length > 0;
  const stageOrWeekBreadcrumb = `JavaScript › ${group?.title ?? moduleCode} › ${topic.title}`;

  return (
    <>
      <WorkspaceMetaSync
        breadcrumb={stageOrWeekBreadcrumb}
        activeTopic={{
          id: topic.id,
          title: topic.title,
          learningObjectives: topic.learningObjectives,
          thingsToNotice: topic.thingsToNotice,
          challengeCount: topic.challengeIds.length,
        }}
      />
      <JsonLd data={structuredData} />

      <div className="space-y-5">
        <header className="space-y-3 border-b border-border pb-4">
          {/* Real <a> Breadcrumb Hierarchy */}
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
            {stage ? (
              <>
                <span>/</span>
                <Link
                  href={getStageHref(stage.slug)}
                  className="hover:text-foreground hover:underline"
                >
                  {stage.stageLabel ?? `Stage ${stage.number}`}
                </Link>
              </>
            ) : null}
            {group ? (
              <>
                <span>/</span>
                <Link
                  href={getGroupHref(group.id)}
                  className="hover:text-foreground hover:underline"
                >
                  {group.title}
                </Link>
              </>
            ) : null}
          </nav>

          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-1.5">
              <Badge variant="accent">{moduleCode}</Badge>
              <span className="inline-flex items-center gap-1 font-mono text-[11px] text-muted-foreground">
                <Clock className="h-3 w-3" />
                {topic.estimatedMinutes} min
              </span>
              {topic.concepts.slice(0, 4).map((concept) => (
                <Badge key={concept} variant="outline">
                  {concept}
                </Badge>
              ))}
            </div>

            <TopicProgressActions
              topicId={topic.id}
              hasAssessment={hasPractice || hasChallenges}
            />
          </div>

          {/* Single H1 */}
          <h1 className="text-xl font-semibold tracking-tight text-foreground sm:text-2xl">
            {topic.title}
          </h1>

          {/* Direct 2-3 Sentence Answer for Search & AI Readers */}
          <p className="max-w-3xl text-xs sm:text-[13.5px] leading-relaxed text-foreground/90">
            {directAnswer}
          </p>

          {/* Editorial Author, Last Updated & Official References Byline */}
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 pt-0.5 text-[11px] text-muted-foreground">
            <span className="inline-flex items-center gap-1">
              <User className="h-3 w-3 text-accent" />
              <span>By {EDITORIAL_AUTHOR}</span>
            </span>
            <span className="inline-flex items-center gap-1">
              <Calendar className="h-3 w-3 text-accent" />
              <time dateTime={lastModified}>Updated {lastModified}</time>
            </span>
            {guide.documentationLinks && guide.documentationLinks.length > 0 ? (
              <span className="inline-flex items-center gap-1">
                <BookOpen className="h-3 w-3 text-accent" />
                <span>
                  Verified against{' '}
                  {guide.documentationLinks.map((d) => d.source).join(' & ')}
                </span>
              </span>
            ) : null}
          </div>
        </header>

        <TopicPrerequisitesBanner prerequisites={payload.prerequisiteTopics} />

        {/* Inline Lesson Context (Learning Objectives & Key Observations) */}
        {topic.learningObjectives.length > 0 || topic.thingsToNotice.length > 0 ? (
          <details className="group rounded-md border border-border bg-surface/60 px-3.5 py-2.5 text-xs">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-2 font-medium text-foreground select-none">
              <span className="flex items-center gap-2">
                <span className="font-mono text-[10px] font-semibold uppercase tracking-wider text-accent">
                  Lesson Context
                </span>
                <span className="text-muted-foreground">
                  {topic.learningObjectives.length} learning objective
                  {topic.learningObjectives.length === 1 ? '' : 's'}
                  {topic.thingsToNotice.length > 0
                    ? ` · ${topic.thingsToNotice.length} key observation${topic.thingsToNotice.length === 1 ? '' : 's'}`
                    : ''}
                </span>
              </span>
              <span className="font-mono text-[10px] text-muted-foreground group-open:hidden">
                Expand ▾
              </span>
              <span className="hidden font-mono text-[10px] text-muted-foreground group-open:inline">
                Collapse ▴
              </span>
            </summary>

            <div className="mt-3 grid gap-4 border-t border-border pt-3 md:grid-cols-2">
              {topic.learningObjectives.length > 0 ? (
                <div className="space-y-1.5">
                  <h2 className="font-mono text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                    Learning Objectives
                  </h2>
                  <ul className="space-y-1.5 text-xs leading-relaxed text-foreground/90">
                    {topic.learningObjectives.map((obj) => (
                      <li key={obj} className="flex items-start gap-2">
                        <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-accent" />
                        <span>{obj}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              ) : null}

              {topic.thingsToNotice.length > 0 ? (
                <div className="space-y-1.5">
                  <h2 className="font-mono text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                    Important Observations
                  </h2>
                  <div className="space-y-2">
                    {topic.thingsToNotice.map((obs) => (
                      <div
                        key={obs.title}
                        className="rounded-sm border border-border/80 bg-surface-subtle/40 p-2.5 space-y-0.5"
                      >
                        <p className="text-xs font-medium text-foreground">
                          {obs.title}
                        </p>
                        <p className="text-[11px] leading-relaxed text-muted-foreground">
                          {obs.detail}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              ) : null}
            </div>
          </details>
        ) : null}

        <TopicTabsWorkspace
          topicId={topic.id}
          topicTitle={topic.title}
          labKind={topic.labKind}
          guideSlot={
            <TopicGuideSection
              topicId={topic.id}
              guide={guide}
              relatedTopics={relatedTopics}
              prerequisiteTopics={payload.prerequisiteTopics}
              previousTopic={previousTopic}
              nextTopic={nextTopic}
              defaultPresetId={topic.defaultPresetId ?? ''}
              topicTitle={topic.title}
              specOrigin={topic.specOrigin}
              hasLab={hasLab}
              labKind={topic.labKind}
            />
          }
          labSlot={
            topic.labKind ? (
              <div className="space-y-4">
                <TopicWorkspaceLabSlot
                  topicId={topic.id}
                  labKind={topic.labKind}
                  labTitle={topic.title}
                  defaultPresetId={topic.defaultPresetId ?? ''}
                />
              </div>
            ) : undefined
          }
          practiceSlot={
            hasPractice ? (
              <PracticeSessionLazy
                topicId={topic.id}
                topicTitle={topic.title}
                totalBankQuestions={payload.practiceBankMeta.totalQuestions}
                distribution={payload.practiceBankMeta.distribution}
              />
            ) : undefined
          }
          challengesSlot={
            hasChallenges ? (
              <div className="space-y-4">
                {payload.challenges.length > 0 ? (
                  <ChallengeRunnerLazy
                    topicId={topic.id}
                    challenges={payload.challenges}
                  />
                ) : null}
                <ConnectedProjectsSection
                  projects={payload.connectedProjects}
                />
              </div>
            ) : undefined
          }
        />

        {/* Related Deep-Dive Blog Guides */}
        {relatedBlogPosts.length > 0 ? (
          <section
            aria-label="Related deep-dive articles"
            className="rounded-md border border-border bg-surface p-4 space-y-3"
          >
            <p className="font-mono text-[11px] font-semibold uppercase tracking-wider text-accent">
              Deep-Dive Engineering Guides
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

        {/* Server-Rendered SEO FAQs (Visible in HTML for Learners & Search Engines) */}
        {lessonFaqs.length > 0 ? (
          <section
            id="faq"
            aria-labelledby="lesson-faq-heading"
            className="space-y-3 border-t border-border pt-6"
          >
            <h2
              id="lesson-faq-heading"
              className="text-base font-semibold tracking-tight text-foreground"
            >
              Frequently Asked Questions about {topic.title}
            </h2>
            <div className="space-y-2">
              {lessonFaqs.map((faq) => (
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
        ) : null}

        {/* Previous / Next Real <a> Links */}
        <nav
          aria-label="Lesson sequence"
          className="flex flex-wrap items-center justify-between gap-3 border-t border-border pt-5 text-xs"
        >
          {previousTopic ? (
            <Link
              href={previousTopic.href}
              className="inline-flex items-center gap-1.5 font-medium text-muted-foreground hover:text-foreground"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Previous: {previousTopic.title}</span>
            </Link>
          ) : (
            <Link
              href={group ? getGroupHref(group.id) : '/javascript'}
              className="inline-flex items-center gap-1.5 font-medium text-muted-foreground hover:text-foreground"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Back to {group?.title ?? 'JavaScript Hub'}</span>
            </Link>
          )}

          {nextTopic ? (
            <Link
              href={nextTopic.href}
              className="inline-flex items-center gap-1.5 font-medium text-accent hover:underline"
            >
              <span>Next: {nextTopic.title}</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          ) : null}
        </nav>
      </div>
    </>
  );
}
