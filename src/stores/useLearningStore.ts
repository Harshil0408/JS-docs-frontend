import { create } from 'zustand';
import {
  createDefaultLearningState,
  loadLearningState,
  resetLearningStorage,
  saveLearningState,
} from '@/lib/storage/learning-storage';
import { toLocalDateKey } from '@/lib/utils/streak';
import { computeNextSpacedSchedule } from '@/features/revision/lib/revision-scheduler';
import type { PracticeQuestionType } from '@/content/types';
import type { ChallengeDifficulty } from '@/types/curriculum';
import {
  AnyLearningStateSchema,
  migrateLearningStateToV2,
  type ChallengeAttempt,
  type EditorPreferences,
  type LearningState,
  type PracticeQuestionAttempt,
  type PracticeSessionSummary,
  type TopicProgressRecord,
} from '@/types/progress';

export interface PracticeOutcomeInput {
  questionId: string;
  topicId: string;
  conceptTag: string;
  type: PracticeQuestionType;
  difficulty: ChallengeDifficulty;
  correct: boolean;
}

export interface LearningStoreState extends LearningState {
  hydrated: boolean;
  hydrating: boolean;
  activeProfileId: string;
  hydrate: (profileId?: string) => Promise<void>;
  switchProfile: (profileId: string) => Promise<void>;
  visitTopic: (topicId: string) => void;
  toggleUnderstood: (topicId: string) => void;
  toggleBookmark: (topicId: string) => void;
  toggleNeedsRevision: (topicId: string) => void;
  recordRevisionPass: (topicId: string, drillScorePct?: number) => void;
  recordChallengeAttempt: (params: {
    challengeId: string;
    topicId: string;
    solved: boolean;
    lastCode?: string;
    selectedOptionIndex?: number | null;
  }) => void;
  revealHint: (challengeId: string, topicId: string, maxHints: number) => void;
  recordPracticeSession: (params: {
    sessionId: string;
    topicId: string;
    durationSeconds: number;
    outcomes: PracticeOutcomeInput[];
  }) => void;
  recordRealWorldAttempt: (
    projectId: string,
    solved: boolean,
    lastCode: string
  ) => void;
  toggleRealWorldExtension: (projectId: string, taskLabel: string) => void;
  updatePreferences: (partial: Partial<EditorPreferences>) => void;
  importStateJson: (rawJson: string) => { ok: boolean; error?: string };
  resetProgress: () => Promise<void>;
}

function getOrCreateTopicRecord(
  map: Record<string, TopicProgressRecord>,
  topicId: string
): TopicProgressRecord {
  return (
    map[topicId] ?? {
      topicId,
      status: 'not_started',
      bookmarked: false,
      needsRevision: false,
      exploredAt: null,
      understoodAt: null,
      lastVisitedAt: null,
      lastReviewedAt: null,
      revisionCount: 0,
    }
  );
}

function getOrCreateChallengeRecord(
  map: Record<string, ChallengeAttempt>,
  challengeId: string,
  topicId: string
): ChallengeAttempt {
  return (
    map[challengeId] ?? {
      challengeId,
      topicId,
      solved: false,
      attempts: 0,
      hintsRevealed: 0,
      solvedAt: null,
    }
  );
}

function appendActiveDay(days: string[]): string[] {
  const key = toLocalDateKey(new Date());
  if (days.includes(key)) return days;
  return [...days, key];
}

function persistSnapshot(get: () => LearningStoreState): void {
  const s = get();
  const snapshot: LearningState = {
    version: 2,
    topicProgress: s.topicProgress,
    challengeAttempts: s.challengeAttempts,
    activeDays: s.activeDays,
    lastVisitedTopicId: s.lastVisitedTopicId,
    preferences: s.preferences,
    practiceSessions: s.practiceSessions,
    questionHistory: s.questionHistory,
    revisionSchedule: s.revisionSchedule,
    realWorldProgress: s.realWorldProgress,
  };
  void saveLearningState(snapshot, s.activeProfileId);
}

export const useLearningStore = create<LearningStoreState>((set, get) => ({
  ...createDefaultLearningState(),
  hydrated: false,
  hydrating: false,
  activeProfileId: 'guest',

  hydrate: async (profileId) => {
    if (get().hydrated || get().hydrating) return;
    const resolvedProfile = profileId ?? get().activeProfileId;
    set({ hydrating: true, activeProfileId: resolvedProfile });
    const loaded = await loadLearningState(resolvedProfile);
    set({
      ...loaded,
      hydrated: true,
      hydrating: false,
      activeProfileId: resolvedProfile,
    });
  },

  switchProfile: async (profileId) => {
    set({ hydrating: true, activeProfileId: profileId });
    const loaded = await loadLearningState(profileId);
    set({
      ...loaded,
      hydrated: true,
      hydrating: false,
      activeProfileId: profileId,
    });
  },

  visitTopic: (topicId) => {
    const nowIso = new Date().toISOString();
    set((state) => {
      const existing = getOrCreateTopicRecord(state.topicProgress, topicId);
      const nextStatus =
        existing.status === 'not_started' ? 'explored' : existing.status;
      const updated: TopicProgressRecord = {
        ...existing,
        status: nextStatus,
        exploredAt: existing.exploredAt ?? nowIso,
        lastVisitedAt: nowIso,
      };
      return {
        topicProgress: {
          ...state.topicProgress,
          [topicId]: updated,
        },
        lastVisitedTopicId: topicId,
        activeDays: appendActiveDay(state.activeDays),
      };
    });
    persistSnapshot(get);
  },

  toggleUnderstood: (topicId) => {
    const now = new Date();
    const nowIso = now.toISOString();
    set((state) => {
      const existing = getOrCreateTopicRecord(state.topicProgress, topicId);
      const markingUnderstood = existing.status !== 'understood';
      const updated: TopicProgressRecord = {
        ...existing,
        status: markingUnderstood ? 'understood' : 'explored',
        exploredAt: existing.exploredAt ?? nowIso,
        understoodAt: markingUnderstood ? nowIso : null,
        needsRevision: markingUnderstood ? false : existing.needsRevision,
        lastVisitedAt: nowIso,
      };

      const nextSchedule = markingUnderstood
        ? {
            ...state.revisionSchedule,
            [topicId]: computeNextSpacedSchedule(
              topicId,
              state.revisionSchedule[topicId],
              100,
              [],
              now
            ),
          }
        : state.revisionSchedule;

      return {
        topicProgress: {
          ...state.topicProgress,
          [topicId]: updated,
        },
        revisionSchedule: nextSchedule,
        activeDays: appendActiveDay(state.activeDays),
      };
    });
    persistSnapshot(get);
  },

  toggleBookmark: (topicId) => {
    set((state) => {
      const existing = getOrCreateTopicRecord(state.topicProgress, topicId);
      return {
        topicProgress: {
          ...state.topicProgress,
          [topicId]: {
            ...existing,
            bookmarked: !existing.bookmarked,
          },
        },
      };
    });
    persistSnapshot(get);
  },

  toggleNeedsRevision: (topicId) => {
    set((state) => {
      const existing = getOrCreateTopicRecord(state.topicProgress, topicId);
      return {
        topicProgress: {
          ...state.topicProgress,
          [topicId]: {
            ...existing,
            needsRevision: !existing.needsRevision,
          },
        },
      };
    });
    persistSnapshot(get);
  },

  recordRevisionPass: (topicId, drillScorePct = 100) => {
    const now = new Date();
    const nowIso = now.toISOString();
    set((state) => {
      const existing = getOrCreateTopicRecord(state.topicProgress, topicId);
      const passedDrill = drillScorePct >= 75;
      return {
        topicProgress: {
          ...state.topicProgress,
          [topicId]: {
            ...existing,
            status: passedDrill ? 'understood' : 'explored',
            exploredAt: existing.exploredAt ?? nowIso,
            understoodAt: existing.understoodAt ?? (passedDrill ? nowIso : null),
            needsRevision: !passedDrill,
            lastReviewedAt: nowIso,
            revisionCount: existing.revisionCount + 1,
          },
        },
        revisionSchedule: {
          ...state.revisionSchedule,
          [topicId]: computeNextSpacedSchedule(
            topicId,
            state.revisionSchedule[topicId],
            drillScorePct,
            passedDrill ? [] : state.revisionSchedule[topicId]?.failedConcepts ?? [],
            now
          ),
        },
        activeDays: appendActiveDay(state.activeDays),
      };
    });
    persistSnapshot(get);
  },

  recordChallengeAttempt: ({
    challengeId,
    topicId,
    solved,
    lastCode,
    selectedOptionIndex,
  }) => {
    const nowIso = new Date().toISOString();
    set((state) => {
      const existing = getOrCreateChallengeRecord(
        state.challengeAttempts,
        challengeId,
        topicId
      );
      const isSolvedNow = existing.solved || solved;
      const updatedAttempt: ChallengeAttempt = {
        ...existing,
        solved: isSolvedNow,
        attempts: existing.attempts + 1,
        lastCode: lastCode ?? existing.lastCode,
        selectedOptionIndex:
          selectedOptionIndex !== undefined
            ? selectedOptionIndex
            : existing.selectedOptionIndex,
        solvedAt: existing.solvedAt ?? (solved ? nowIso : null),
      };

      const topicRecord = getOrCreateTopicRecord(state.topicProgress, topicId);
      const updatedTopic: TopicProgressRecord = {
        ...topicRecord,
        status:
          topicRecord.status === 'not_started'
            ? 'explored'
            : topicRecord.status,
        exploredAt: topicRecord.exploredAt ?? nowIso,
        lastVisitedAt: nowIso,
      };

      return {
        challengeAttempts: {
          ...state.challengeAttempts,
          [challengeId]: updatedAttempt,
        },
        topicProgress: {
          ...state.topicProgress,
          [topicId]: updatedTopic,
        },
        activeDays: appendActiveDay(state.activeDays),
      };
    });
    persistSnapshot(get);
  },

  revealHint: (challengeId, topicId, maxHints) => {
    set((state) => {
      const existing = getOrCreateChallengeRecord(
        state.challengeAttempts,
        challengeId,
        topicId
      );
      const nextCount = Math.min(maxHints, existing.hintsRevealed + 1);
      return {
        challengeAttempts: {
          ...state.challengeAttempts,
          [challengeId]: {
            ...existing,
            hintsRevealed: nextCount,
          },
        },
      };
    });
    persistSnapshot(get);
  },

  recordPracticeSession: ({
    sessionId,
    topicId,
    durationSeconds,
    outcomes,
  }) => {
    const now = new Date();
    const completedAt = now.toISOString();

    set((state) => {
      const nextQuestionHistory: Record<string, PracticeQuestionAttempt> = {
        ...state.questionHistory,
      };

      const accuracyByType: Record<
        string,
        { correct: number; total: number }
      > = {};
      const missedQuestionIds: string[] = [];
      const weakConceptSet = new Set<string>();
      let score = 0;

      for (const outcome of outcomes) {
        if (outcome.correct) {
          score += 1;
        } else {
          missedQuestionIds.push(outcome.questionId);
          weakConceptSet.add(outcome.conceptTag);
        }

        const bucket = accuracyByType[outcome.type] ?? {
          correct: 0,
          total: 0,
        };
        accuracyByType[outcome.type] = {
          correct: bucket.correct + (outcome.correct ? 1 : 0),
          total: bucket.total + 1,
        };

        const prev = nextQuestionHistory[outcome.questionId];
        nextQuestionHistory[outcome.questionId] = {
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

      const totalQuestions = Math.max(1, outcomes.length);
      const percentage = Math.round((score / totalQuestions) * 100);
      const weakConcepts = Array.from(weakConceptSet);

      const sessionSummary: PracticeSessionSummary = {
        sessionId,
        topicId,
        completedAt,
        durationSeconds: Math.max(0, Math.round(durationSeconds)),
        score,
        totalQuestions: outcomes.length,
        percentage,
        questionIds: outcomes.map((o) => o.questionId),
        missedQuestionIds,
        weakConcepts,
        accuracyByType,
      };

      const existingTopic = getOrCreateTopicRecord(state.topicProgress, topicId);
      const updatedTopic: TopicProgressRecord = {
        ...existingTopic,
        status:
          existingTopic.status === 'not_started'
            ? 'explored'
            : existingTopic.status,
        exploredAt: existingTopic.exploredAt ?? completedAt,
        lastVisitedAt: completedAt,
      };

      const nextSchedule = computeNextSpacedSchedule(
        topicId,
        state.revisionSchedule[topicId],
        percentage,
        weakConcepts,
        now
      );

      return {
        practiceSessions: [sessionSummary, ...state.practiceSessions].slice(
          0,
          150
        ),
        questionHistory: nextQuestionHistory,
        topicProgress: {
          ...state.topicProgress,
          [topicId]: updatedTopic,
        },
        revisionSchedule: {
          ...state.revisionSchedule,
          [topicId]: nextSchedule,
        },
        activeDays: appendActiveDay(state.activeDays),
      };
    });

    persistSnapshot(get);
  },

  recordRealWorldAttempt: (projectId, solved, lastCode) => {
    const nowIso = new Date().toISOString();
    set((state) => {
      const existing = state.realWorldProgress[projectId] ?? {
        projectId,
        solved: false,
        checkedExtensions: [],
        solvedAt: null,
      };
      return {
        realWorldProgress: {
          ...state.realWorldProgress,
          [projectId]: {
            ...existing,
            solved: existing.solved || solved,
            lastCode,
            solvedAt: existing.solvedAt ?? (solved ? nowIso : null),
          },
        },
        activeDays: appendActiveDay(state.activeDays),
      };
    });
    persistSnapshot(get);
  },

  toggleRealWorldExtension: (projectId, taskLabel) => {
    set((state) => {
      const existing = state.realWorldProgress[projectId] ?? {
        projectId,
        solved: false,
        checkedExtensions: [],
        solvedAt: null,
      };
      const has = existing.checkedExtensions.includes(taskLabel);
      const nextChecked = has
        ? existing.checkedExtensions.filter((t) => t !== taskLabel)
        : [...existing.checkedExtensions, taskLabel];
      return {
        realWorldProgress: {
          ...state.realWorldProgress,
          [projectId]: {
            ...existing,
            checkedExtensions: nextChecked,
          },
        },
      };
    });
    persistSnapshot(get);
  },

  updatePreferences: (partial) => {
    set((state) => ({
      preferences: {
        ...state.preferences,
        ...partial,
      },
    }));
    persistSnapshot(get);
  },

  importStateJson: (rawJson) => {
    try {
      const parsed = AnyLearningStateSchema.safeParse(JSON.parse(rawJson));
      if (!parsed.success) {
        return { ok: false, error: 'Invalid progress backup schema.' };
      }
      const migrated = migrateLearningStateToV2(parsed.data);
      set({
        ...migrated,
        hydrated: true,
      });
      persistSnapshot(get);
      return { ok: true };
    } catch {
      return { ok: false, error: 'Unable to parse JSON backup file.' };
    }
  },

  resetProgress: async () => {
    const fresh = await resetLearningStorage(get().activeProfileId);
    set({
      ...fresh,
      hydrated: true,
    });
  },
}));
