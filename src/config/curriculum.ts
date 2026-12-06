import { WEEK_1 } from '@/config/weeks/week-1';
import { WEEK_2 } from '@/config/weeks/week-2';
import type { ModuleDefinition, TopicDefinition, WeekDefinition } from '@/types/curriculum';

/**
 * Central curriculum registry.
 * To add Week 2..16, create `src/config/weeks/week-N.ts` and append it here.
 */
export const WEEKS: WeekDefinition[] = [WEEK_1, WEEK_2];

export function getAllTopics(): TopicDefinition[] {
  return WEEKS.flatMap((week) =>
    week.modules.flatMap((mod) => mod.topics)
  );
}

export function getWeekBySlug(weekSlug: string): WeekDefinition | undefined {
  return WEEKS.find((week) => week.slug === weekSlug);
}

export function getTopicBySlugs(
  weekSlug: string,
  topicSlug: string
): TopicDefinition | undefined {
  const week = getWeekBySlug(weekSlug);
  if (!week) return undefined;
  for (const mod of week.modules) {
    const found = mod.topics.find((t) => t.slug === topicSlug);
    if (found) return found;
  }
  return undefined;
}

export function getTopicById(topicId: string): TopicDefinition | undefined {
  return getAllTopics().find((topic) => topic.id === topicId);
}

export function getModuleForTopic(topicId: string): ModuleDefinition | undefined {
  for (const week of WEEKS) {
    for (const mod of week.modules) {
      if (mod.topics.some((t) => t.id === topicId)) {
        return mod;
      }
    }
  }
  return undefined;
}

export function getAdjacentTopics(topicId: string): {
  previous: TopicDefinition | null;
  next: TopicDefinition | null;
} {
  const all = getAllTopics();
  const idx = all.findIndex((t) => t.id === topicId);
  if (idx === -1) return { previous: null, next: null };
  return {
    previous: idx > 0 ? all[idx - 1] : null,
    next: idx < all.length - 1 ? all[idx + 1] : null,
  };
}

export function searchTopics(query: string): TopicDefinition[] {
  const normalized = query.trim().toLowerCase();
  if (!normalized) return getAllTopics();

  return getAllTopics().filter((topic) => {
    const haystack = [
      topic.title,
      topic.shortProblem,
      ...topic.concepts,
      ...topic.learningObjectives,
    ]
      .join(' ')
      .toLowerCase();
    return haystack.includes(normalized);
  });
}

export function getTopicHref(topic: TopicDefinition): string {
  return `/roadmap/${topic.weekSlug}/${topic.slug}`;
}
