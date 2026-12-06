import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, Clock } from "lucide-react";
import { WorkspaceShell } from "@/components/layout/WorkspaceShell";
import { TopicGuideSection } from "@/components/shared/TopicGuideSection";
import { Badge } from "@/components/ui/badge";
import { JsonLd } from "@/components/shared/JsonLd";
import { getAllTopics, getTopicHref } from "@/config/curriculum";
import { ChallengeRunnerLazy } from "@/features/challenges/components/ChallengeRunnerLazy";
import { PracticeSessionLazy } from "@/features/practice/components/PracticeSessionLazy";
import { ConnectedProjectsSection } from "@/features/roadmap/components/ConnectedProjectsSection";
import { TopicProgressActions } from "@/features/roadmap/components/TopicProgressActions";
import { TopicTabsWorkspace } from "@/features/roadmap/components/TopicTabsWorkspace";
import { TopicWorkspaceLabSlot } from "@/features/roadmap/components/TopicWorkspaceLabSlot";
import { canonicalUrl, SITE_NAME } from "@/lib/seo/metadata";
import {
  getCachedTopicBySlugs,
  getPublicTopicPagePayload,
} from "@/server/services/curriculum.service";

interface TopicPageProps {
  params: Promise<{
    week: string;
    topic: string;
  }>;
}

export async function generateStaticParams() {
  return getAllTopics().map((t) => ({
    week: t.weekSlug,
    topic: t.slug,
  }));
}

export async function generateMetadata({
  params,
}: TopicPageProps): Promise<Metadata> {
  const { week, topic: topicSlug } = await params;
  const topic = getCachedTopicBySlugs(week, topicSlug);
  if (!topic) {
    return {
      title: "Topic Not Found",
    };
  }

  const href = getTopicHref(topic);

  return {
    title: topic.title,
    description: topic.shortProblem,
    alternates: {
      canonical: href,
    },
    openGraph: {
      type: "article",
      title: `${topic.title} — ${SITE_NAME}`,
      description: topic.shortProblem,
      url: canonicalUrl(href),
    },
    twitter: {
      card: "summary_large_image",
      title: `${topic.title} — ${SITE_NAME}`,
      description: topic.shortProblem,
    },
  };
}

export default async function TopicPage({ params }: TopicPageProps) {
  const { week, topic: topicSlug } = await params;
  const payload = getPublicTopicPagePayload(week, topicSlug);

  if (!payload) {
    notFound();
  }

  const { topic, moduleCode, guide, relatedTopics, previousTopic, nextTopic } =
    payload;

  const canonicalTopicUrl = canonicalUrl(
    `/roadmap/${topic.weekSlug}/${topic.slug}`,
  );
  const structuredData = [
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        {
          "@type": "ListItem",
          position: 1,
          name: "Home",
          item: canonicalUrl("/"),
        },
        {
          "@type": "ListItem",
          position: 2,
          name: `${moduleCode}: ${payload.moduleTitle}`,
          item: canonicalUrl("/"),
        },
        {
          "@type": "ListItem",
          position: 3,
          name: topic.title,
          item: canonicalTopicUrl,
        },
      ],
    },
    {
      "@context": "https://schema.org",
      "@type": "LearningResource",
      name: topic.title,
      description: topic.shortProblem,
      url: canonicalTopicUrl,
      learningResourceType: "Interactive Simulation & Concept Guide",
      timeRequired: `PT${topic.estimatedMinutes}M`,
      teaches: topic.learningObjectives,
      about: topic.concepts,
    },
  ];

  return (
    <WorkspaceShell
      staticShell
      breadcrumb={`Week ${payload.weekNumber} › ${moduleCode} › ${topic.title}`}
      activeTopic={{
        id: topic.id,
        title: topic.title,
        learningObjectives: topic.learningObjectives,
        thingsToNotice: topic.thingsToNotice,
        challengeCount: topic.challengeIds.length,
      }}
    >
      <JsonLd data={structuredData} />
      <div className="space-y-5">
        <header className="space-y-3 border-b border-border pb-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-1.5">
              <Badge variant="accent">{moduleCode}</Badge>
              <span className="inline-flex items-center gap-1 text-[11px] font-mono text-muted-foreground">
                <Clock className="h-3 w-3" />
                {topic.estimatedMinutes} min
              </span>
              {topic.concepts.map((concept) => (
                <Badge key={concept} variant="outline">
                  {concept}
                </Badge>
              ))}
            </div>

            <TopicProgressActions topicId={topic.id} />
          </div>

          <h1 className="text-xl font-semibold tracking-tight text-foreground sm:text-2xl">
            {topic.title}
          </h1>
        </header>

        <TopicTabsWorkspace
          topicId={topic.id}
          topicTitle={topic.title}
          labKind={topic.labKind}
          guideSlot={
            <TopicGuideSection guide={guide} relatedTopics={relatedTopics} />
          }
          labSlot={
            <div className="space-y-4">
              <TopicWorkspaceLabSlot
                topicId={topic.id}
                labKind={topic.labKind}
                labTitle={topic.title}
                defaultPresetId={topic.defaultPresetId}
              />

              {guide.furtherExperimentation.length > 0 ? (
                <div className="rounded-md border border-border bg-surface p-4 space-y-2">
                  <h2 className="text-xs font-semibold text-foreground">
                    Try these experiments in the lab above
                  </h2>
                  <div className="grid gap-2.5 sm:grid-cols-2">
                    {guide.furtherExperimentation.map((exp) => (
                      <div
                        key={exp.title}
                        className="rounded-sm border border-border bg-surface-subtle/40 p-2.5 space-y-1 text-xs"
                      >
                        <p className="font-semibold text-foreground">
                          {exp.title}
                        </p>
                        <p className="text-muted-foreground">
                          {exp.instruction}
                        </p>
                        <p className="text-[11px] text-accent">
                          Watch for: {exp.whatToWatch}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              ) : null}
            </div>
          }
          practiceSlot={
            <PracticeSessionLazy
              topicId={topic.id}
              topicTitle={topic.title}
              totalBankQuestions={payload.practiceBankMeta.totalQuestions}
              distribution={payload.practiceBankMeta.distribution}
            />
          }
          challengesSlot={
            <div className="space-y-4">
              <ChallengeRunnerLazy
                topicId={topic.id}
                challenges={payload.challenges}
              />
              <ConnectedProjectsSection projects={payload.connectedProjects} />
            </div>
          }
        />

        <nav
          aria-label="Topic sequence"
          className="flex items-center justify-between border-t border-border pt-4"
        >
          {previousTopic ? (
            <Link
              href={previousTopic.href}
              className="inline-flex items-center gap-2 rounded-md border border-border bg-surface px-3 py-2 text-xs font-medium text-foreground hover:bg-surface-subtle"
            >
              <ArrowLeft className="h-3.5 w-3.5 text-muted-foreground" />
              <span>{previousTopic.title}</span>
            </Link>
          ) : (
            <div />
          )}

          {nextTopic ? (
            <Link
              href={nextTopic.href}
              className="inline-flex items-center gap-2 rounded-md border border-border bg-surface px-3 py-2 text-xs font-medium text-foreground hover:bg-surface-subtle"
            >
              <span>{nextTopic.title}</span>
              <ArrowRight className="h-3.5 w-3.5 text-muted-foreground" />
            </Link>
          ) : (
            <Link
              href="/revision"
              className="inline-flex items-center gap-2 rounded-md border border-accent/30 bg-accent/10 px-3 py-2 text-xs font-medium text-accent hover:bg-accent/15"
            >
              <span>Review in Revision Queue</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          )}
        </nav>
      </div>
    </WorkspaceShell>
  );
}
