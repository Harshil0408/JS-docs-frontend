import type { PracticeQuestionType } from '@/content/types';
import type { ChallengeDifficulty } from '@/types/curriculum';

export type FeedFilter =
  | 'all'
  | 'predict-output'
  | 'find-bug'
  | 'async-closures'
  | 'weak-spots';

export interface FeedCardItem {
  id: string;
  topicId: string;
  topicTitle: string;
  topicHref: string;
  conceptTag: string;
  type: PracticeQuestionType;
  difficulty: ChallengeDifficulty;
  prompt: string;
  codeSnippet?: string;
  options: string[];
  correctOptionIndex: number;
  explanation: string;
  optionExplanations?: string[];
  isWeakSpot: boolean;
}
