import type {
  PracticeQuestion,
  PracticeQuestionType,
  QuestionDistributionConfig,
  TopicContentBundle,
} from '@/content/types';
import type { ChallengeDifficulty, SkillTier } from '@/types/curriculum';
import type { PracticeHistoryStore } from '@/features/practice/lib/practice-history-storage';
import type {
  PracticeQuestionAttempt,
  TopicProgressRecord,
} from '@/types/progress';

export const DEFAULT_QUESTION_DISTRIBUTION: Record<PracticeQuestionType, number> = {
  mcq: 2,
  scenario: 0,
  'predict-output': 1,
  'find-bug': 1,
  'fill-the-code': 0,
  'order-the-execution': 0,
  code: 1,
};

export type RequestedPracticeLevel =
  | 'auto'
  | 'balanced'
  | 'beginner'
  | 'intermediate'
  | 'advanced';

export interface GeneratePracticeSessionOptions {
  sessionSize?: number;
  distribution?: QuestionDistributionConfig;
  history?: PracticeHistoryStore;
  recentIds?: string[];
  excludeIds?: string[];
  preferredQuestionIds?: string[];
  targetDifficulty?: RequestedPracticeLevel;
  rng?: () => number;
}

export interface GeneratedPracticeSession {
  topicId: string;
  sessionId: string;
  questions: PracticeQuestion[];
  distributionUsed: QuestionDistributionConfig;
  appliedLevel?: RequestedPracticeLevel;
}

/**
 * Computes learner readiness tier cleanly from saved attempts & prerequisites so
 * beginners are never ambushed with unexplained advanced edge-case traps.
 */
export function inferLearnerPracticeLevel(params: {
  topicId: string;
  prerequisiteIds?: string[];
  topicProgress: Record<string, TopicProgressRecord>;
  questionHistory: Record<string, PracticeQuestionAttempt>;
}): 'beginner' | 'intermediate' | 'advanced' {
  const {
    topicId,
    prerequisiteIds = [],
    topicProgress,
    questionHistory,
  } = params;

  const missingPrereqs = prerequisiteIds.filter((pid) => {
    const rec = topicProgress[pid];
    return !rec || rec.status === 'not_started';
  });

  const topicAttempts = Object.values(questionHistory).filter(
    (h) => h.topicId === topicId
  );

  if (topicAttempts.length < 3) {
    return 'beginner';
  }

  const totalTries = topicAttempts.reduce((acc, a) => acc + a.attempts, 0);
  const totalCorrect = topicAttempts.reduce(
    (acc, a) => acc + a.correctCount,
    0
  );
  const overallAccuracy = totalTries > 0 ? totalCorrect / totalTries : 0;

  if (overallAccuracy < 0.6 || (missingPrereqs.length > 0 && overallAccuracy < 0.75)) {
    return 'beginner';
  }

  const intermediateCorrect = topicAttempts.filter(
    (a) => a.difficulty === 'intermediate' && a.lastCorrect
  ).length;
  if (overallAccuracy >= 0.78 && intermediateCorrect >= 2) {
    return 'advanced';
  }

  return 'intermediate';
}

function getEffectiveTier(q: PracticeQuestion): SkillTier {
  return q.skillTier ?? q.difficulty;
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
    return 1_000_000_000 - explicitIdx;
  }
  const entry = history?.questionHistory[questionId];
  if (!entry) return 0;
  const parsed = Date.parse(entry.lastAttemptedAt);
  return Number.isNaN(parsed) ? 1 : parsed;
}

function scoreDifficultyForMode(
  q: PracticeQuestion,
  selectedSoFar: PracticeQuestion[],
  mode: RequestedPracticeLevel
): number {
  const diff: ChallengeDifficulty = q.difficulty;
  const tier = getEffectiveTier(q);

  if (mode === 'beginner') {
    if (tier === 'beginner' || tier === 'easy' || diff === 'beginner') return 6;
    if (diff === 'intermediate') return 2;
    return -10; // Never surface advanced traps to beginner sessions unless pool exhausted
  }

  if (mode === 'intermediate') {
    if (diff === 'intermediate') return 5;
    if (tier === 'easy' || diff === 'beginner') return 3;
    return 1;
  }

  if (mode === 'advanced') {
    if (tier === 'engineering' || diff === 'advanced') return 6;
    if (diff === 'intermediate') return 4;
    return 1;
  }

  // Default balanced mode (keeps variety across all difficulties)
  const hasBeginner = selectedSoFar.some((item) => item.difficulty === 'beginner');
  const intermediateCount = selectedSoFar.filter(
    (item) => item.difficulty === 'intermediate'
  ).length;
  const advancedCount = selectedSoFar.filter(
    (item) => item.difficulty === 'advanced'
  ).length;

  if (selectedSoFar.length === 0) {
    return diff === 'beginner' || diff === 'intermediate' ? 2 : 0;
  }
  if (advancedCount === 0 && diff === 'advanced') return 4;
  if (intermediateCount < 2 && diff === 'intermediate') return 3;
  if (!hasBeginner && diff === 'beginner') return 3;
  if (
    diff === 'beginner' &&
    selectedSoFar.filter((item) => item.difficulty === 'beginner').length >= 2
  ) {
    return -3;
  }
  return 1;
}

/**
 * Picks a single best candidate prioritizing fresh/least-recently attempted questions
 * and matching the target learner difficulty mode.
 */
function pickCandidate(
  candidates: PracticeQuestion[],
  selectedSoFar: PracticeQuestion[],
  recentOrderMap: Map<string, number>,
  history: PracticeHistoryStore | undefined,
  mode: RequestedPracticeLevel,
  rng: () => number
): PracticeQuestion | undefined {
  if (candidates.length === 0) return undefined;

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

  const candidateSubset =
    fresh.length > 0
      ? pool
      : pool.slice(0, Math.max(1, Math.ceil(pool.length / 2)));

  let bestScore = -Infinity;
  let tiedBest: PracticeQuestion[] = [];
  for (const item of candidateSubset) {
    const score = scoreDifficultyForMode(item, selectedSoFar, mode);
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
  const mode: RequestedPracticeLevel = options.targetDifficulty ?? 'balanced';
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
      if (
        preferredSet.has(q.id) &&
        !usedIds.has(q.id) &&
        selected.length < sessionSize
      ) {
        selected.push(q);
        usedIds.add(q.id);
      }
    }
  }

  const availablePool = bundle.questions.filter((q) => !excluded.has(q.id));
  const rawPool =
    availablePool.length >= sessionSize ? availablePool : bundle.questions;

  // Enforce strict beginner filter: never include `advanced` items when enough non-advanced exist
  const nonAdvancedCount = rawPool.filter(
    (q) => q.difficulty !== 'advanced' && getEffectiveTier(q) !== 'engineering'
  ).length;
  const poolToDrawFrom =
    mode === 'beginner' && nonAdvancedCount >= sessionSize
      ? rawPool.filter(
          (q) =>
            q.difficulty !== 'advanced' && getEffectiveTier(q) !== 'engineering'
        )
      : rawPool;

  const typeOrder: PracticeQuestionType[] = [
    'code',
    'find-bug',
    'predict-output',
    'fill-the-code',
    'order-the-execution',
    'scenario',
    'mcq',
  ];

  // Phase 1: satisfy configured counts per type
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
        mode,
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
      mode,
      rng
    );
    if (!picked) break;
    selected.push(picked);
    usedIds.add(picked.id);
  }

  // Preserve variety check for balanced mode without forcing advanced onto explicit beginner sessions
  if (
    mode === 'balanced' &&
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
    appliedLevel: mode,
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
