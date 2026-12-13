import { z } from 'zod';
import type { PracticeQuestionType } from '@/content/types';
import type { ChallengeDifficulty } from '@/types/curriculum';

const QuestionAttemptEntrySchema = z.object({
  questionId: z.string(),
  topicId: z.string(),
  conceptTag: z.string(),
  type: z.enum([
    'mcq',
    'predict-output',
    'find-bug',
    'fill-the-code',
    'order-the-execution',
    'code',
    'scenario',
  ]),
  difficulty: z.enum(['beginner', 'intermediate', 'advanced']),
  attempts: z.number().int().nonnegative(),
  correctCount: z.number().int().nonnegative(),
  lastCorrect: z.boolean(),
  lastAttemptedAt: z.string(),
});

const PracticeSessionRecordSchema = z.object({
  sessionId: z.string(),
  topicId: z.string(),
  completedAt: z.string(),
  durationSeconds: z.number().nonnegative(),
  score: z.number().int().nonnegative(),
  totalQuestions: z.number().int().positive(),
  percentage: z.number().min(0).max(100),
  questionIds: z.array(z.string()),
  missedQuestionIds: z.array(z.string()),
  weakConcepts: z.array(z.string()),
  accuracyByType: z.record(
    z.string(),
    z.object({
      correct: z.number().int().nonnegative(),
      total: z.number().int().nonnegative(),
    })
  ),
});

const PracticeHistoryStoreSchema = z.object({
  questionHistory: z.record(z.string(), QuestionAttemptEntrySchema).default({}),
  sessions: z.array(PracticeSessionRecordSchema).default([]),
});

export type QuestionAttemptEntry = z.infer<typeof QuestionAttemptEntrySchema>;
export type PracticeSessionRecord = z.infer<typeof PracticeSessionRecordSchema>;
export type PracticeHistoryStore = z.infer<typeof PracticeHistoryStoreSchema>;

const STORAGE_KEY = 'fml_practice_history_v1';

export function createEmptyPracticeHistory(): PracticeHistoryStore {
  return {
    questionHistory: {},
    sessions: [],
  };
}

export function loadPracticeHistory(storageKey = STORAGE_KEY): PracticeHistoryStore {
  if (typeof window === 'undefined') {
    return createEmptyPracticeHistory();
  }
  try {
    const raw = window.localStorage.getItem(storageKey);
    if (!raw) return createEmptyPracticeHistory();
    const parsed = PracticeHistoryStoreSchema.safeParse(JSON.parse(raw));
    if (!parsed.success) return createEmptyPracticeHistory();
    return parsed.data;
  } catch {
    return createEmptyPracticeHistory();
  }
}

export function savePracticeHistory(
  history: PracticeHistoryStore,
  storageKey = STORAGE_KEY
): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(storageKey, JSON.stringify(history));
  } catch {
    // Ignore storage quota / private browsing errors silently
  }
}

export interface PracticeQuestionOutcomeInput {
  questionId: string;
  topicId: string;
  conceptTag: string;
  type: PracticeQuestionType;
  difficulty: ChallengeDifficulty;
  correct: boolean;
}

export function recordPracticeSessionOutcome(
  current: PracticeHistoryStore,
  input: {
    sessionId: string;
    topicId: string;
    completedAt?: string;
    durationSeconds: number;
    outcomes: PracticeQuestionOutcomeInput[];
  }
): PracticeHistoryStore {
  const completedAt = input.completedAt ?? new Date().toISOString();
  const nextHistory: Record<string, QuestionAttemptEntry> = {
    ...current.questionHistory,
  };

  const accuracyByType: Record<string, { correct: number; total: number }> = {};
  const missedQuestionIds: string[] = [];
  const weakConceptSet = new Set<string>();
  let score = 0;

  for (const outcome of input.outcomes) {
    if (outcome.correct) {
      score += 1;
    } else {
      missedQuestionIds.push(outcome.questionId);
      weakConceptSet.add(outcome.conceptTag);
    }

    const typeBucket = accuracyByType[outcome.type] ?? { correct: 0, total: 0 };
    accuracyByType[outcome.type] = {
      correct: typeBucket.correct + (outcome.correct ? 1 : 0),
      total: typeBucket.total + 1,
    };

    const prev = nextHistory[outcome.questionId];
    nextHistory[outcome.questionId] = {
      questionId: outcome.questionId,
      topicId: outcome.topicId,
      conceptTag: outcome.conceptTag,
      type: outcome.type,
      difficulty: outcome.difficulty,
      attempts: (prev?.attempts ?? 0) + 1,
      correctCount: (prev?.correctCount ?? 0) + (outcome.correct ? 1 : 0),
      lastCorrect: outcome.correct,
      lastAttemptedAt: completedAt,
    };
  }

  const totalQuestions = Math.max(1, input.outcomes.length);
  const percentage = Math.round((score / totalQuestions) * 100);

  const sessionRecord: PracticeSessionRecord = {
    sessionId: input.sessionId,
    topicId: input.topicId,
    completedAt,
    durationSeconds: Math.max(0, Math.round(input.durationSeconds)),
    score,
    totalQuestions: input.outcomes.length,
    percentage,
    questionIds: input.outcomes.map((o) => o.questionId),
    missedQuestionIds,
    weakConcepts: Array.from(weakConceptSet),
    accuracyByType,
  };

  return {
    questionHistory: nextHistory,
    sessions: [sessionRecord, ...current.sessions].slice(0, 100),
  };
}

export function getSortedRecentIdsForTopic(
  history: PracticeHistoryStore,
  topicId: string
): string[] {
  return Object.values(history.questionHistory)
    .filter((entry) => entry.topicId === topicId)
    .sort((a, b) => b.lastAttemptedAt.localeCompare(a.lastAttemptedAt))
    .map((entry) => entry.questionId);
}
