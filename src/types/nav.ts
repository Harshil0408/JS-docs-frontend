import type { QuestionDistributionConfig } from '@/content/types';
import type {
  ChallengeDefinition,
  ChallengeDifficulty,
  LabKind,
  SkillTier,
  SpecOrigin,
  TopicDefinition,
} from '@/types/curriculum';

export interface SidebarTopicNavItem {
  id: string;
  slug: string;
  weekSlug: string;
  title: string;
  /** Short MDN-style navigation label displayed in the left docs sidebar */
  sidebarLabel?: string;
  href: string;
  estimatedMinutes: number;
  concepts: string[];
  difficulty?: ChallengeDifficulty;
  skillTier?: SkillTier;
  labKind?: LabKind | null;
  hasChallenges?: boolean;
}

export interface SidebarModuleNav {
  id: string;
  code: string;
  title: string;
  description: string;
  status?: 'available' | 'planned';
  topics: SidebarTopicNavItem[];
}

export interface SidebarWeekNav {
  id: string;
  stageLabel?: string;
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
  stageLabel?: string;
  weekNumber: number;
  weekTitle: string;
  moduleCode: string;
  moduleTitle: string;
  specOrigin?: SpecOrigin;
  guide: import('@/content/types').DeepTopicGuide;
  relatedTopics: ResolvedRelatedTopic[];
  prerequisiteTopics: ResolvedRelatedTopic[];
  previousTopic: ResolvedRelatedTopic | null;
  nextTopic: ResolvedRelatedTopic | null;
  challenges: ChallengeDefinition[];
  connectedProjects: ConnectedProjectSummary[];
  practiceBankMeta: {
    totalQuestions: number;
    distribution: QuestionDistributionConfig;
  };
}
