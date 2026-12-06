import type { RealWorldProjectDefinition } from '@/content/types';
import { WEEK_1_REAL_WORLD_PROJECTS } from '@/content/week-1/real-world-projects';
import { WEEK_2_REAL_WORLD_PROJECTS } from '@/content/week-2/real-world-projects';

export const ALL_REAL_WORLD_PROJECTS: RealWorldProjectDefinition[] = [
  ...WEEK_1_REAL_WORLD_PROJECTS,
  ...WEEK_2_REAL_WORLD_PROJECTS,
];

export function getRealWorldProjectsForTopic(
  topicId: string
): RealWorldProjectDefinition[] {
  return ALL_REAL_WORLD_PROJECTS.filter((p) =>
    p.relatedTopicIds.includes(topicId)
  );
}
