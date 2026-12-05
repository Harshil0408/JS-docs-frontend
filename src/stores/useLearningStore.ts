'use client';

import { create } from 'zustand';
import {
  createDefaultLearningState,
  loadLearningState,
  resetLearningStorage,
  saveLearningState,
} from '@/lib/storage/learning-storage';
import { toLocalDateKey } from '@/lib/utils/streak';
import {
  LearningStateSchema,
  type ChallengeAttempt,
  type EditorPreferences,
  type LearningState,
  type TopicProgressRecord,
} from '@/types/progress';

interface LearningStoreState extends LearningState {
  hydrated: boolean;
  hydrating: boolean;
  hydrate: () => Promise<void>;
  visitTopic: (topicId: string) => void;
  toggleUnderstood: (topicId: string) => void;
  toggleBookmark: (topicId: string) => void;
  toggleNeedsRevision: (topicId: string) => void;
  recordRevisionPass: (topicId: string) => void;
  recordChallengeAttempt: (attempt: {
    challengeId: string;
    topicId: string;
    solved: boolean;
    lastCode?: string;
    selectedOptionIndex?: number;
  }) => void;
  revealHint: (challengeId: string, topicId: string, maxHints: number) => void;
  updatePreferences: (partial: Partial<EditorPreferences>) => void;
  importStateJson: (rawJson: string) => { ok: boolean; error?: string };
  resetProgress: () => Promise<void>;
}

function appendActiveDay(days: string[]): string[] {
  const today = toLocalDateKey();
  return days.includes(today) ? days : [...days, today];
}

function getOrCreateTopicRecord(
  records: Record<string, TopicProgressRecord>,
  topicId: string
): TopicProgressRecord {
  return (
    records[topicId] ?? {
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
  attempts: Record<string, ChallengeAttempt>,
  challengeId: string,
  topicId: string
): ChallengeAttempt {
  return (
    attempts[challengeId] ?? {
      challengeId,
      topicId,
      solved: false,
      attempts: 0,
      hintsRevealed: 0,
      solvedAt: null,
    }
  );
}

function persistSnapshot(get: () => LearningStoreState): void {
  const s = get();
  const snapshot: LearningState = {
    version: 1,
    topicProgress: s.topicProgress,
    challengeAttempts: s.challengeAttempts,
    activeDays: s.activeDays,
    lastVisitedTopicId: s.lastVisitedTopicId,
    preferences: s.preferences,
  };
  void saveLearningState(snapshot);
}

export const useLearningStore = create<LearningStoreState>((set, get) => ({
  ...createDefaultLearningState(),
  hydrated: false,
  hydrating: false,

  hydrate: async () => {
    if (get().hydrated || get().hydrating) return;
    set({ hydrating: true });
    const loaded = await loadLearningState();
    set({
      ...loaded,
      hydrated: true,
      hydrating: false,
    });
  },

  visitTopic: (topicId) => {
    const nowIso = new Date().toISOString();
    set((state) => {
      const existing = getOrCreateTopicRecord(state.topicProgress, topicId);
      const nextStatus = existing.status === 'not_started' ? 'explored' : existing.status;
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
    const nowIso = new Date().toISOString();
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
      return {
        topicProgress: {
          ...state.topicProgress,
          [topicId]: updated,
        },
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

  recordRevisionPass: (topicId) => {
    const nowIso = new Date().toISOString();
    set((state) => {
      const existing = getOrCreateTopicRecord(state.topicProgress, topicId);
      return {
        topicProgress: {
          ...state.topicProgress,
          [topicId]: {
            ...existing,
            status: 'understood',
            understoodAt: existing.understoodAt ?? nowIso,
            needsRevision: false,
            lastReviewedAt: nowIso,
            revisionCount: existing.revisionCount + 1,
          },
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
        status: topicRecord.status === 'not_started' ? 'explored' : topicRecord.status,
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
      const parsed = LearningStateSchema.safeParse(JSON.parse(rawJson));
      if (!parsed.success) {
        return { ok: false, error: 'Invalid progress backup schema.' };
      }
      set({
        ...parsed.data,
        hydrated: true,
      });
      persistSnapshot(get);
      return { ok: true };
    } catch {
      return { ok: false, error: 'Unable to parse JSON backup file.' };
    }
  },

  resetProgress: async () => {
    const fresh = await resetLearningStorage();
    set({
      ...fresh,
      hydrated: true,
    });
  },
}));
