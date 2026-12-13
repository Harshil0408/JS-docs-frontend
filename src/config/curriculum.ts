import { STAGE_1 } from '@/config/curriculum/stages/stage-1';
import { STAGE_2 } from '@/config/curriculum/stages/stage-2';
import { STAGE_3 } from '@/config/curriculum/stages/stage-3';
import { STAGE_4 } from '@/config/curriculum/stages/stage-4';
import { STAGE_5 } from '@/config/curriculum/stages/stage-5';
import { STAGE_6 } from '@/config/curriculum/stages/stage-6';
import { STAGE_7 } from '@/config/curriculum/stages/stage-7';
import { STAGE_8 } from '@/config/curriculum/stages/stage-8';
import { STAGE_9 } from '@/config/curriculum/stages/stage-9';
import type { ModuleDefinition, TopicDefinition, WeekDefinition } from '@/types/curriculum';

/**
 * Central JavaScript curriculum registry.
 * Preserves existing `week-1/*` and `week-2/*` stable IDs & URLs seamlessly while
 * supporting progressive multi-stage groups.
 */
export const WEEKS: WeekDefinition[] = [
  STAGE_1,
  STAGE_2,
  STAGE_3,
  STAGE_4,
  STAGE_5,
  STAGE_6,
  STAGE_7,
  STAGE_8,
  STAGE_9,
];

export function getAllTopics(): TopicDefinition[] {
  return WEEKS.flatMap((week) =>
    week.modules.flatMap((mod) =>
      mod.topics.filter((topic) => topic.publicationStatus !== 'planned')
    )
  );
}

export function getWeekBySlug(weekSlug: string): WeekDefinition | undefined {
  return (
    WEEKS.find((week) => week.slug === weekSlug) ??
    WEEKS.find((week) =>
      week.modules.some((mod) =>
        mod.topics.some((topic) => topic.weekSlug === weekSlug)
      )
    )
  );
}

export function getTopicBySlugs(
  weekSlug: string,
  topicSlug: string
): TopicDefinition | undefined {
  const directMatch = getAllTopics().find(
    (topic) => topic.weekSlug === weekSlug && topic.slug === topicSlug
  );
  if (directMatch) return directMatch;

  const week = getWeekBySlug(weekSlug);
  if (!week) return undefined;
  for (const mod of week.modules) {
    const found = mod.topics.find((t) => t.slug === topicSlug);
    if (found && found.publicationStatus !== 'planned') return found;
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

export function getStageForTopic(topicId: string): WeekDefinition | undefined {
  return WEEKS.find((week) =>
    week.modules.some((mod) => mod.topics.some((t) => t.id === topicId))
  );
}

export function getPrerequisitesForTopic(topicId: string): TopicDefinition[] {
  const topic = getTopicById(topicId);
  if (!topic?.prerequisites?.length) return [];
  return topic.prerequisites
    .map((id) => getTopicById(id))
    .filter((t): t is TopicDefinition => Boolean(t));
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

export function getTopicBySlug(topicSlug: string): TopicDefinition | undefined {
  return getAllTopics().find((topic) => topic.slug === topicSlug);
}

export function getModuleById(
  moduleId: string
): { week: WeekDefinition; module: ModuleDefinition } | undefined {
  for (const week of WEEKS) {
    const mod = week.modules.find((m) => m.id === moduleId);
    if (mod) return { week, module: mod };
  }
  return undefined;
}

export function getTopicHref(topic: TopicDefinition): string {
  return `/javascript/${topic.slug}`;
}

export function getStageHref(stageSlug: string): string {
  return `/javascript/stages/${stageSlug}`;
}

export function getGroupHref(groupId: string): string {
  return `/javascript/groups/${groupId}`;
}
