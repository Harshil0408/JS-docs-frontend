import type { QuestionDistributionConfig } from '@/content/types';
import type { ChallengeDefinition, TopicDefinition } from '@/types/curriculum';

export interface SidebarTopicNavItem {
  id: string;
  slug: string;
  weekSlug: string;
  title: string;
  href: string;
  estimatedMinutes: number;
  concepts: string[];
}

export interface SidebarModuleNav {
  id: string;
  code: string;
  title: string;
  description: string;
  topics: SidebarTopicNavItem[];
}

export interface SidebarWeekNav {
  id: string;
  number: number;
  slug: string;
  title: string;
  subtitle: string;
  modules: SidebarModuleNav[];
}

export interface PublicSidebarNav {
  totalTopics: number;
  totalProjects: number;
  weekTitle: string;
  weeks: SidebarWeekNav[];
  modules: SidebarModuleNav[];
}

export interface ResolvedRelatedTopic {
  id: string;
  slug: string;
  title: string;
  href: string;
}

export interface ConnectedProjectSummary {
  id: string;
  title: string;
  difficulty: 'beginner' | 'intermediate' | 'advanced';
  realWorldProblem: string;
}

export interface PublicTopicPagePayload {
  topic: TopicDefinition;
  weekNumber: number;
  weekTitle: string;
  moduleCode: string;
  moduleTitle: string;
  guide: import('@/content/types').DeepTopicGuide;
  relatedTopics: ResolvedRelatedTopic[];
  previousTopic: ResolvedRelatedTopic | null;
  nextTopic: ResolvedRelatedTopic | null;
  challenges: ChallengeDefinition[];
  connectedProjects: ConnectedProjectSummary[];
  practiceBankMeta: {
    totalQuestions: number;
    distribution: QuestionDistributionConfig;
  };
}
