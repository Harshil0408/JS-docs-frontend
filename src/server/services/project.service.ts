import 'server-only';

import { cache } from 'react';
import { getTopicById, getTopicHref } from '@/config/curriculum';
import type { RealWorldProjectDefinition } from '@/content/types';
import { ALL_REAL_WORLD_PROJECTS } from '@/content/projects';

export interface PublicProjectSummary {
  id: string;
  title: string;
  difficulty: 'beginner' | 'intermediate' | 'advanced';
}

export interface ResolvedProjectTopicLink {
  id: string;
  title: string;
  href: string;
}

export interface PublicProjectDetail {
  project: RealWorldProjectDefinition;
  relatedTopicLinks: ResolvedProjectTopicLink[];
}

export const getPublicProjectSummaries = cache(
  (): PublicProjectSummary[] => {
    return ALL_REAL_WORLD_PROJECTS.map((p) => ({
      id: p.id,
      title: p.title,
      difficulty: p.difficulty,
    }));
  }
);

export const getAllPublicProjectIds = cache((): string[] => {
  return ALL_REAL_WORLD_PROJECTS.map((p) => p.id);
});

export const getPublicProjectDetail = cache(
  (projectId?: string): PublicProjectDetail | null => {
    const target = projectId
      ? ALL_REAL_WORLD_PROJECTS.find((p) => p.id === projectId)
      : ALL_REAL_WORLD_PROJECTS[0];

    if (!target) return null;

    const relatedTopicLinks: ResolvedProjectTopicLink[] = target.relatedTopicIds
      .map((id) => getTopicById(id))
      .filter((t): t is NonNullable<typeof t> => Boolean(t))
      .map((t) => ({
        id: t.id,
        title: t.title,
        href: getTopicHref(t),
      }));

    return {
      project: target,
      relatedTopicLinks,
    };
  }
);
