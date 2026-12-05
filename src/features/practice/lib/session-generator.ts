import type {
  PracticeQuestion,
  PracticeQuestionType,
  QuestionDistributionConfig,
  TopicContentBundle,
} from '@/content/types';
import type { ChallengeDifficulty } from '@/types/curriculum';
import type { PracticeHistoryStore } from '@/features/practice/lib/practice-history-storage';

export const DEFAULT_QUESTION_DISTRIBUTION: Record<PracticeQuestionType, number> = {
  mcq: 2,
  scenario: 0,
  'predict-output': 1,
  'find-bug': 1,
  code: 1,
};

export interface GeneratePracticeSessionOptions {
  sessionSize?: number;
  distribution?: QuestionDistributionConfig;
  history?: PracticeHistoryStore;
  recentIds?: string[];
  excludeIds?: string[];
  preferredQuestionIds?: string[];
  rng?: () => number;
}

export interface GeneratedPracticeSession {
  topicId: string;
  sessionId: string;
  questions: PracticeQuestion[];
  distributionUsed: QuestionDistributionConfig;
}

function shuffleWithRng<T>(items: T[], rng: () => number): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rng() * (i + 1));
    const temp = arr[i];
    arr[i] = arr[j] as T;
    arr[j] = temp as T;
  }
  return arr;
}

function getRecencyRank(
  questionId: string,
  recentOrderMap: Map<string, number>,
  history?: PracticeHistoryStore
): number {
  const explicitIdx = recentOrderMap.get(questionId);
  if (explicitIdx !== undefined) {
    // 0 = most recently attempted -> highest penalty
    return 1_000_000_000 - explicitIdx;
  }
  const entry = history?.questionHistory[questionId];
  if (!entry) return 0; // Fresh / unattempted
  const parsed = Date.parse(entry.lastAttemptedAt);
  return Number.isNaN(parsed) ? 1 : parsed;
}

/**
 * Picks a single best candidate from a pool while:
 * 1. Preferring questions not attempted recently (fresh first, oldest-attempted next).
 * 2. Encouraging balanced difficulty spread so sessions never collapse to all-beginner.
 */
function pickCandidate(
  candidates: PracticeQuestion[],
  selectedSoFar: PracticeQuestion[],
  recentOrderMap: Map<string, number>,
  history: PracticeHistoryStore | undefined,
  rng: () => number
): PracticeQuestion | undefined {
  if (candidates.length === 0) return undefined;

  const hasBeginner = selectedSoFar.some((q) => q.difficulty === 'beginner');
  const intermediateCount = selectedSoFar.filter(
    (q) => q.difficulty === 'intermediate'
  ).length;
  const advancedCount = selectedSoFar.filter(
    (q) => q.difficulty === 'advanced'
  ).length;

  const desiredDifficultyBonus = (diff: ChallengeDifficulty): number => {
    if (selectedSoFar.length === 0) {
      return diff === 'beginner' || diff === 'intermediate' ? 2 : 0;
    }
    if (advancedCount === 0 && diff === 'advanced') return 4;
    if (intermediateCount < 2 && diff === 'intermediate') return 3;
    if (!hasBeginner && diff === 'beginner') return 3;
    // Slight penalty for stacking too many beginner questions
    if (
      diff === 'beginner' &&
      selectedSoFar.filter((q) => q.difficulty === 'beginner').length >= 2
    ) {
      return -3;
    }
    return 1;
  };

  // Bucket candidates into fresh (never or least recently seen) vs stale
  const fresh = candidates.filter(
    (q) => getRecencyRank(q.id, recentOrderMap, history) === 0
  );
  const pool =
    fresh.length > 0
      ? fresh
      : [...candidates].sort(
          (a, b) =>
            getRecencyRank(a.id, recentOrderMap, history) -
            getRecencyRank(b.id, recentOrderMap, history)
        );

  // If falling back to stale candidates, take only the least-recent half to still respect recency
  const candidateSubset =
    fresh.length > 0
      ? pool
      : pool.slice(0, Math.max(1, Math.ceil(pool.length / 2)));

  // Pick from top-scoring difficulty-fit bucket with randomness among ties
  let bestScore = -Infinity;
  let tiedBest: PracticeQuestion[] = [];
  for (const item of candidateSubset) {
    const score = desiredDifficultyBonus(item.difficulty);
    if (score > bestScore) {
      bestScore = score;
      tiedBest = [item];
    } else if (score === bestScore) {
      tiedBest.push(item);
    }
  }

  const chosenIndex = Math.floor(rng() * tiedBest.length);
  return tiedBest[chosenIndex];
}

export function generatePracticeSession(
  bundle: Pick<TopicContentBundle, 'topicId' | 'questions' | 'questionDistribution'>,
  options: GeneratePracticeSessionOptions = {}
): GeneratedPracticeSession {
  const rng = options.rng ?? Math.random;
  const sessionSize = Math.min(
    options.sessionSize ?? 5,
    bundle.questions.length
  );
  const distribution: QuestionDistributionConfig = options.distribution ??
    bundle.questionDistribution ?? { ...DEFAULT_QUESTION_DISTRIBUTION };

  const excluded = new Set(options.excludeIds ?? []);
  const recentOrderMap = new Map<string, number>();
  (options.recentIds ?? []).forEach((id, idx) => recentOrderMap.set(id, idx));

  const selected: PracticeQuestion[] = [];
  const usedIds = new Set<string>();

  if (options.preferredQuestionIds && options.preferredQuestionIds.length > 0) {
    const preferredSet = new Set(options.preferredQuestionIds);
    for (const q of bundle.questions) {
      if (preferredSet.has(q.id) && !usedIds.has(q.id) && selected.length < sessionSize) {
        selected.push(q);
        usedIds.add(q.id);
      }
    }
  }

  const availablePool = bundle.questions.filter((q) => !excluded.has(q.id));
  const poolToDrawFrom =
    availablePool.length >= sessionSize ? availablePool : bundle.questions;

  const typeOrder: PracticeQuestionType[] = [
    'code',
    'find-bug',
    'predict-output',
    'scenario',
    'mcq',
  ];

  // Phase 1: satisfy configured counts per type (harder/richer types placed first
  // so their difficulty options influence balance cleanly)
  for (const qType of typeOrder) {
    const quota = distribution[qType] ?? 0;
    for (let i = 0; i < quota && selected.length < sessionSize; i += 1) {
      const eligible = poolToDrawFrom.filter(
        (q) => q.type === qType && !usedIds.has(q.id)
      );
      const picked = pickCandidate(
        eligible,
        selected,
        recentOrderMap,
        options.history,
        rng
      );
      if (picked) {
        selected.push(picked);
        usedIds.add(picked.id);
      }
    }
  }

  // Phase 2: backfill any remaining slots up to sessionSize
  while (selected.length < sessionSize) {
    const remaining = poolToDrawFrom.filter((q) => !usedIds.has(q.id));
    if (remaining.length === 0) break;
    const picked = pickCandidate(
      remaining,
      selected,
      recentOrderMap,
      options.history,
      rng
    );
    if (!picked) break;
    selected.push(picked);
    usedIds.add(picked.id);
  }

  // Ensure difficulty guard: if all selected happen to be 'beginner' and pool has non-beginner unused items, swap one
  if (
    selected.length >= 2 &&
    selected.every((q) => q.difficulty === 'beginner')
  ) {
    const nonBeginnerUnused = poolToDrawFrom.find(
      (q) => q.difficulty !== 'beginner' && !usedIds.has(q.id)
    );
    if (nonBeginnerUnused) {
      selected[selected.length - 1] = nonBeginnerUnused;
    }
  }

  const orderedQuestions = shuffleWithRng(selected, rng);

  return {
    topicId: bundle.topicId,
    sessionId: `ps-${Date.now()}-${Math.floor(rng() * 100000)}`,
    questions: orderedQuestions,
    distributionUsed: distribution,
  };
}

export interface PracticeQuestionResponse {
  questionId: string;
  selectedOptionIndex?: number;
  userCode?: string;
  correct: boolean;
}

export interface PracticeSessionEvaluation {
  score: number;
  totalQuestions: number;
  percentage: number;
  durationSeconds: number;
  accuracyByType: Partial<
    Record<PracticeQuestionType, { correct: number; total: number }>
  >;
  weakConcepts: string[];
  missedQuestions: Array<{
    question: PracticeQuestion;
    response: PracticeQuestionResponse;
  }>;
  recommendedTopicIds: string[];
}

export function evaluatePracticeSessionSummary(
  session: GeneratedPracticeSession,
  responsesById: Record<string, PracticeQuestionResponse>,
  durationSeconds: number,
  relatedTopicIds: string[] = []
): PracticeSessionEvaluation {
  let score = 0;
  const accuracyByType: Partial<
    Record<PracticeQuestionType, { correct: number; total: number }>
  > = {};
  const weakConceptSet = new Set<string>();
  const missedQuestions: Array<{
    question: PracticeQuestion;
    response: PracticeQuestionResponse;
  }> = [];

  for (const q of session.questions) {
    const res = responsesById[q.id] ?? {
      questionId: q.id,
      correct: false,
    };
    const bucket = accuracyByType[q.type] ?? { correct: 0, total: 0 };
    accuracyByType[q.type] = {
      correct: bucket.correct + (res.correct ? 1 : 0),
      total: bucket.total + 1,
    };

    if (res.correct) {
      score += 1;
    } else {
      weakConceptSet.add(q.conceptTag);
      missedQuestions.push({ question: q, response: res });
    }
  }

  const totalQuestions = Math.max(1, session.questions.length);
  const percentage = Math.round((score / totalQuestions) * 100);

  return {
    score,
    totalQuestions: session.questions.length,
    percentage,
    durationSeconds: Math.max(1, Math.round(durationSeconds)),
    accuracyByType,
    weakConcepts: Array.from(weakConceptSet),
    missedQuestions,
    recommendedTopicIds: percentage < 80 ? relatedTopicIds.slice(0, 3) : [],
  };
}
