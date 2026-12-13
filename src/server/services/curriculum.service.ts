import 'server-only';

import { cache } from 'react';
import { getChallengeById } from '@/config/challenges';
import {
  getAdjacentTopics,
  getAllTopics,
  getModuleById,
  getModuleForTopic,
  getPrerequisitesForTopic,
  getStageForTopic,
  getTopicById,
  getTopicBySlug,
  getTopicBySlugs,
  getTopicHref,
  getWeekBySlug,
  WEEKS,
} from '@/config/curriculum';
import { getSidebarLabelForTopic } from '@/config/curriculum/sidebar-labels';
import { ALL_REAL_WORLD_PROJECTS, getRealWorldProjectsForTopic } from '@/content/projects';
import type {
  PracticeQuestion,
  PracticeQuestionType,
  TopicContentBundle,
} from '@/content/types';
import { getTopicContentBundle } from '@/content';
import { DEFAULT_QUESTION_DISTRIBUTION } from '@/features/practice/lib/session-generator';
import type { ChallengeDefinition, TopicDefinition } from '@/types/curriculum';
import type {
  PublicSidebarNav,
  PublicTopicPagePayload,
  ResolvedRelatedTopic,
  SidebarModuleNav,
  SidebarWeekNav,
} from '@/types/nav';

export type {
  PublicSidebarNav,
  PublicTopicPagePayload,
  ResolvedRelatedTopic,
  SidebarModuleNav,
  SidebarTopicNavItem,
  SidebarWeekNav,
} from '@/types/nav';

/**
 * Strips server-protected challenge fields (`referenceSolution`, `solutionExplanation`,
 * `complexityNote`, `hiddenTestCases`) before sending public payloads to the client.
 */
export function sanitizeChallengeForClient(
  challenge: ChallengeDefinition
): ChallengeDefinition {
  const {
    hiddenTestCases,
    referenceSolution,
    solutionExplanation: _solutionExplanation,
    complexityNote: _complexityNote,
    ...publicFields
  } = challenge;
  void _solutionExplanation;
  void _complexityNote;

  return {
    ...publicFields,
    hasReferenceSolution: Boolean(referenceSolution),
    hiddenChecksCount: hiddenTestCases?.length ?? 0,
  };
}

/**
 * Memoized per-request navigation tree containing ONLY lightweight serializable metadata.
 * Excludes full prose, question banks, hidden test suites, and challenge reference solutions.
 */
export const getPublicSidebarNav = cache((): PublicSidebarNav => {
  const weeks: SidebarWeekNav[] = WEEKS.map((week) => ({
    id: week.id,
    stageLabel: week.stageLabel,
    number: week.number,
    slug: week.slug,
    title: week.title,
    subtitle: week.subtitle,
    modules: week.modules.map((mod) => ({
      id: mod.id,
      code: mod.code,
      title: mod.title,
      description: mod.description,
      status: mod.status ?? 'available',
      topics: mod.topics
        .filter((t) => t.publicationStatus !== 'planned')
        .map((topic) => ({
          id: topic.id,
          slug: topic.slug,
          weekSlug: topic.weekSlug,
          title: topic.title,
          sidebarLabel: getSidebarLabelForTopic(topic),
          href: getTopicHref(topic),
          estimatedMinutes: topic.estimatedMinutes,
          concepts: topic.concepts,
          difficulty: topic.difficulty,
          skillTier: topic.skillTier,
          labKind: topic.labKind ?? null,
          hasChallenges: topic.challengeIds.length > 0,
        })),
    })),
  }));

  const modules: SidebarModuleNav[] = weeks.flatMap((w) => w.modules);

  return {
    totalTopics: getAllTopics().length,
    totalProjects: ALL_REAL_WORLD_PROJECTS.length,
    weekTitle: weeks.map((w) => w.title).join(' · '),
    weeks,
    modules,
  };
});

/**
 * Memoized lookup shared between `generateMetadata` and `TopicPage`.
 */
export const getCachedTopicBySlugs = cache(
  (weekSlug: string, topicSlug: string): TopicDefinition | undefined => {
    return getTopicBySlugs(weekSlug, topicSlug);
  }
);

export const getCachedTopicBySlug = cache(
  (topicSlug: string): TopicDefinition | undefined => {
    return getTopicBySlug(topicSlug);
  }
);

export function getTopicLastModified(topicId: string): string {
  if (topicId === 'week-1/closures-lexical-env') {
    return '2026-12-13';
  }
  if (topicId.startsWith('js-flow/')) {
    return '2026-12-10';
  }
  return '2026-12-07';
}

export const getCachedModuleById = cache((moduleId: string) => {
  return getModuleById(moduleId);
});

export const getPublicTopicPagePayloadBySlug = cache(
  (topicSlug: string): PublicTopicPagePayload | null => {
    const topic = getCachedTopicBySlug(topicSlug);
    if (!topic) return null;
    return getPublicTopicPagePayload(topic.weekSlug, topic.slug);
  }
);

function mapTopicLink(t: TopicDefinition): ResolvedRelatedTopic {
  return {
    id: t.id,
    slug: t.slug,
    title: t.title,
    href: getTopicHref(t),
  };
}

/**
 * Returns complete public educational data for a topic WITHOUT exposing
 * practice answer keys, hidden challenge checks, or challenge solutions upfront.
 */
export const getPublicTopicPagePayload = cache(
  (weekSlug: string, topicSlug: string): PublicTopicPagePayload | null => {
    const topic = getCachedTopicBySlugs(weekSlug, topicSlug);
    if (!topic) return null;

    const stage = getStageForTopic(topic.id) ?? getWeekBySlug(topic.weekSlug);
    const mod = getModuleForTopic(topic.id);
    const bundle = getTopicContentBundle(topic.id);
    if (!bundle) return null;

    const { previous, next } = getAdjacentTopics(topic.id);

    const relatedTopics: ResolvedRelatedTopic[] = bundle.guide.relatedTopicIds
      .map((id) => getTopicById(id))
      .filter((t): t is TopicDefinition => Boolean(t))
      .map(mapTopicLink);

    const prerequisiteTopics: ResolvedRelatedTopic[] =
      getPrerequisitesForTopic(topic.id).map(mapTopicLink);

    const challenges = topic.challengeIds
      .map((id) => getChallengeById(id))
      .filter((c): c is ChallengeDefinition => Boolean(c))
      .map(sanitizeChallengeForClient);

    const connectedProjects = getRealWorldProjectsForTopic(topic.id).map(
      (p) => ({
        id: p.id,
        title: p.title,
        difficulty: p.difficulty,
        realWorldProblem: p.realWorldProblem,
      })
    );

    return {
      topic,
      stageLabel: stage?.stageLabel,
      weekNumber: stage?.number ?? 1,
      weekTitle: stage?.title ?? 'Frontend Mastery Lab',
      moduleCode: mod?.code ?? '',
      moduleTitle: mod?.title ?? '',
      specOrigin: topic.specOrigin ?? bundle.guide.officialDefinition?.specOrigin,
      guide: bundle.guide,
      relatedTopics,
      prerequisiteTopics,
      previousTopic: previous ? mapTopicLink(previous) : null,
      nextTopic: next ? mapTopicLink(next) : null,
      challenges,
      connectedProjects,
      practiceBankMeta: {
        totalQuestions: bundle.questions.length,
        distribution: bundle.questionDistribution ?? {
          ...(DEFAULT_QUESTION_DISTRIBUTION as Record<
            PracticeQuestionType,
            number
          >),
        },
      },
    };
  }
);

/**
 * Server-only access to full question bank (contains answer keys and solutions).
 */
export const getServerTopicContentBundle = cache(
  (topicId: string): TopicContentBundle | undefined => {
    return getTopicContentBundle(topicId);
  }
);

export const getServerTopicQuestionById = cache(
  (topicId: string, questionId: string): PracticeQuestion | undefined => {
    const bundle = getTopicContentBundle(topicId);
    return bundle?.questions.find((q) => q.id === questionId);
  }
);
