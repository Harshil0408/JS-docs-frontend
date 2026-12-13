import type { PracticeQuestionType } from '@/content/types';

export interface ServerPracticeCompletionReport {
  sessionId: string;
  topicId: string;
  score: number;
  totalQuestions: number;
  percentage: number;
  durationSeconds: number;
  accuracyByType: Partial<
    Record<PracticeQuestionType, { correct: number; total: number }>
  >;
  weakConcepts: string[];
  missedDetails: Array<{
    questionId: string;
    prompt: string;
    conceptTag: string;
    type: PracticeQuestionType;
    difficulty: 'beginner' | 'intermediate' | 'advanced';
    codeSnippet?: string;
    userOptionIndex?: number;
    correctOptionIndex?: 0 | 1 | 2 | 3;
    options?: [string, string, string, string];
    explanation: string;
    optionExplanations?: [string, string, string, string];
    lessonSectionHint?: string;
    referenceSolution?: string;
    solutionWalkthrough?: string[];
  }>;
  recommendedTopics: Array<{ id: string; title: string; href: string }>;
}
