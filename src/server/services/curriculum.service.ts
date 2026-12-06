import 'server-only';

import { cache } from 'react';
import { getChallengeById } from '@/config/challenges';
import {
  getAdjacentTopics,
  getAllTopics,
  getModuleForTopic,
  getTopicById,
  getTopicBySlugs,
  getTopicHref,
  getWeekBySlug,
  WEEKS,
} from '@/config/curriculum';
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
 * Memoized per-request multi-week navigation tree containing ONLY lightweight serializable metadata.
 * Excludes all full topic prose, question banks, and challenge test suites.
 */
export const getPublicSidebarNav = cache((): PublicSidebarNav => {
  const weeks: SidebarWeekNav[] = WEEKS.map((week) => ({
    id: week.id,
    number: week.number,
    slug: week.slug,
    title: week.title,
    subtitle: week.subtitle,
    modules: week.modules.map((mod) => ({
      id: mod.id,
      code: mod.code,
      title: mod.title,
      description: mod.description,
      topics: mod.topics.map((topic) => ({
        id: topic.id,
        slug: topic.slug,
        weekSlug: topic.weekSlug,
        title: topic.title,
        href: getTopicHref(topic),
        estimatedMinutes: topic.estimatedMinutes,
        concepts: topic.concepts,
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
 * Memoized lookup used by both `generateMetadata` and `TopicPage` in the same request.
 */
export const getCachedTopicBySlugs = cache(
  (weekSlug: string, topicSlug: string): TopicDefinition | undefined => {
    return getTopicBySlugs(weekSlug, topicSlug);
  }
);

/**
 * Returns complete public educational data for a topic WITHOUT leaking Practice question answer keys.
 */
export const getPublicTopicPagePayload = cache(
  (weekSlug: string, topicSlug: string): PublicTopicPagePayload | null => {
    const topic = getCachedTopicBySlugs(weekSlug, topicSlug);
    if (!topic) return null;

    const week = getWeekBySlug(topic.weekSlug);
    const mod = getModuleForTopic(topic.id);
    const bundle = getTopicContentBundle(topic.id);
    if (!bundle) return null;

    const { previous, next } = getAdjacentTopics(topic.id);

    const relatedTopics: ResolvedRelatedTopic[] = bundle.guide.relatedTopicIds
      .map((id) => getTopicById(id))
      .filter((t): t is TopicDefinition => Boolean(t))
      .map((t) => ({
        id: t.id,
        slug: t.slug,
        title: t.title,
        href: getTopicHref(t),
      }));

    const challenges = topic.challengeIds
      .map((id) => getChallengeById(id))
      .filter((c): c is ChallengeDefinition => Boolean(c));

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
      weekNumber: week?.number ?? 1,
      weekTitle: week?.title ?? 'Frontend Mastery Lab',
      moduleCode: mod?.code ?? '',
      moduleTitle: mod?.title ?? '',
      guide: bundle.guide,
      relatedTopics,
      previousTopic: previous
        ? {
            id: previous.id,
            slug: previous.slug,
            title: previous.title,
            href: getTopicHref(previous),
          }
        : null,
      nextTopic: next
        ? {
            id: next.id,
            slug: next.slug,
            title: next.title,
            href: getTopicHref(next),
          }
        : null,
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
 * Server-only access to full question bank (contains answer keys and explanations).
 * Never pass the raw output directly into Client Components.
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
