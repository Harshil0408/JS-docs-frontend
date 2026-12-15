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
  type ServerPublicProfile,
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

export interface ServerLearningSyncAdapter {
  visitTopic: (topicId: string) => Promise<{ ok: boolean; state?: LearningState }>;
  toggleUnderstood: (topicId: string) => Promise<{ ok: boolean; state?: LearningState }>;
  toggleBookmark: (topicId: string) => Promise<{ ok: boolean; state?: LearningState }>;
  toggleNeedsRevision: (topicId: string) => Promise<{ ok: boolean; state?: LearningState }>;
  recordRevisionPass: (
    topicId: string,
    drillScorePct?: number
  ) => Promise<{ ok: boolean; state?: LearningState }>;
  recordChallengeAttempt: (params: {
    challengeId: string;
    topicId: string;
    solved: boolean;
    lastCode?: string;
    selectedOptionIndex?: number | null;
  }) => Promise<{ ok: boolean; state?: LearningState }>;
  revealHint: (
    challengeId: string,
    topicId: string,
    maxHints: number
  ) => Promise<{ ok: boolean; state?: LearningState }>;
  recordRealWorldAttempt: (
    projectId: string,
    solved: boolean,
    lastCode: string
  ) => Promise<{ ok: boolean; state?: LearningState }>;
  toggleRealWorldExtension: (
    projectId: string,
    taskLabel: string
  ) => Promise<{ ok: boolean; state?: LearningState }>;
  updatePreferences: (
    partial: Partial<EditorPreferences>
  ) => Promise<{ ok: boolean; state?: LearningState }>;
  saveCodeSnippet?: (params: {
    id?: string;
    title: string;
    topicId?: string | null;
    code: string;
  }) => Promise<{ ok: boolean; state?: LearningState }>;
  deleteCodeSnippet?: (id: string) => Promise<{ ok: boolean; state?: LearningState }>;
  updateMistakeNote?: (
    id: string,
    note: string
  ) => Promise<{ ok: boolean; state?: LearningState }>;
  resolveMistakeEntry?: (
    id: string
  ) => Promise<{ ok: boolean; state?: LearningState }>;
  recordDailyPuzzle?: (params: {
    dateKey: string;
    puzzleId: string;
    selectedIndex: number;
    correct: boolean;
    timeSpentSec: number;
  }) => Promise<{ ok: boolean; state?: LearningState }>;
  recordFeedAnswer?: (params: {
    questionId: string;
    topicId: string;
    conceptTag: string;
    type: PracticeQuestionType;
    difficulty: ChallengeDifficulty;
    correct: boolean;
    currentCombo: number;
    blitzScore?: number;
  }) => Promise<{ ok: boolean; state?: LearningState }>;
  recordBugLabSolve?: (
    bugId: string
  ) => Promise<{ ok: boolean; state?: LearningState }>;
  importProgress: (
    rawJson: string
  ) => Promise<{ ok: boolean; state?: LearningState; error?: string }>;
  resetProgress: () => Promise<{ ok: true; state: LearningState }>;
  onServerMutated?: () => void;
}

let activeServerSyncAdapter: ServerLearningSyncAdapter | null = null;

export function registerServerLearningSyncAdapter(
  adapter: ServerLearningSyncAdapter | null
): void {
  activeServerSyncAdapter = adapter;
}

export interface LearningStoreState extends LearningState {
  hydrated: boolean;
  hydrating: boolean;
  activeProfileId: string;
  serverProfile: ServerPublicProfile | null;
  serverProfiles: ServerPublicProfile[];
  hydrate: (profileId?: string) => Promise<void>;
  hydrateFromServerPayload: (payload: {
    state: LearningState;
    activeProfileId: string;
    profile: ServerPublicProfile | null;
    profiles?: ServerPublicProfile[];
  }) => void;
  setServerProfiles: (
    profiles: ServerPublicProfile[],
    activeProfile: ServerPublicProfile | null,
    activeProfileId: string
  ) => void;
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
  saveCodeSnippet: (params: {
    id?: string;
    title: string;
    topicId?: string | null;
    code: string;
  }) => void;
  deleteCodeSnippet: (id: string) => void;
  updateMistakeNote: (id: string, note: string) => void;
  resolveMistakeEntry: (id: string) => void;
  recordDailyPuzzle: (params: {
    dateKey: string;
    puzzleId: string;
    selectedIndex: number;
    correct: boolean;
    timeSpentSec: number;
  }) => void;
  recordFeedAnswer: (params: {
    questionId: string;
    topicId: string;
    conceptTag: string;
    type: PracticeQuestionType;
    difficulty: ChallengeDifficulty;
    correct: boolean;
    currentCombo: number;
    blitzScore?: number;
  }) => void;
  recordBugLabSolve: (bugId: string) => void;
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

function persistLocalFallback(get: () => LearningStoreState): void {
  if (activeServerSyncAdapter) return;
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
    mistakesLog: s.mistakesLog ?? [],
    savedSnippets: s.savedSnippets ?? [],
    questionReviewQueue: s.questionReviewQueue ?? {},
    dailyPuzzleHistory: s.dailyPuzzleHistory ?? {},
    feedStats: s.feedStats ?? {
      totalAnswered: 0,
      totalCorrect: 0,
      bestCombo: 0,
      bestBlitzScore: 0,
      lastPlayedAt: null,
    },
    solvedBugIds: s.solvedBugIds ?? [],
  };
  void saveLearningState(snapshot, s.activeProfileId);
}

function syncWithServerAction(
  runAction: (
    adapter: ServerLearningSyncAdapter
  ) => Promise<{ ok: boolean; state?: LearningState }>,
  set: (partial: Partial<LearningStoreState>) => void
): void {
  const adapter = activeServerSyncAdapter;
  if (!adapter) return;
  void runAction(adapter)
    .then((res) => {
      if (res.ok && res.state) {
        set({
          ...res.state,
          hydrated: true,
          hydrating: false,
        });
      }
      adapter.onServerMutated?.();
    })
    .catch(() => {
      // Keep optimistic state if offline/transient error occurs.
    });
}

export const useLearningStore = create<LearningStoreState>((set, get) => ({
  ...createDefaultLearningState(),
  hydrated: false,
  hydrating: false,
  activeProfileId: 'guest',
  serverProfile: null,
  serverProfiles: [],

  hydrate: async (profileId) => {
    if (get().hydrated || get().hydrating) return;
    if (activeServerSyncAdapter) {
      set({ hydrating: true });
      try {
        const res = await fetch('/api/session', { cache: 'no-store' });
        if (res.ok) {
          const data = (await res.json()) as {
            session: {
              authenticated: boolean;
              ownerId: string | null;
              profile: ServerPublicProfile | null;
            };
            profiles: ServerPublicProfile[];
            state: LearningState;
          };
          set({
            ...data.state,
            hydrated: true,
            hydrating: false,
            activeProfileId:
              data.session.profile?.id ?? data.session.ownerId ?? 'guest',
            serverProfile: data.session.profile,
            serverProfiles: data.profiles,
          });
          return;
        }
      } catch {
        // Fallback to local state if session route unavailable
      }
    }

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

  hydrateFromServerPayload: ({ state, activeProfileId, profile, profiles }) => {
    set({
      ...state,
      hydrated: true,
      hydrating: false,
      activeProfileId,
      serverProfile: profile,
      ...(profiles ? { serverProfiles: profiles } : {}),
    });
  },

  setServerProfiles: (profiles, activeProfile, activeProfileId) => {
    set({
      serverProfiles: profiles,
      serverProfile: activeProfile,
      activeProfileId,
    });
  },

  switchProfile: async (profileId) => {
    if (activeServerSyncAdapter) {
      set({ hydrating: true });
      try {
        const res = await fetch('/api/session', { cache: 'no-store' });
        if (res.ok) {
          const data = (await res.json()) as {
            session: {
              ownerId: string | null;
              profile: ServerPublicProfile | null;
            };
            profiles: ServerPublicProfile[];
            state: LearningState;
          };
          set({
            ...data.state,
            hydrated: true,
            hydrating: false,
            activeProfileId:
              data.session.profile?.id ?? data.session.ownerId ?? profileId,
            serverProfile: data.session.profile,
            serverProfiles: data.profiles,
          });
          return;
        }
      } catch {
        // Fallback below
      }
    }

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
    persistLocalFallback(get);
    syncWithServerAction((a) => a.visitTopic(topicId), set);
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
    persistLocalFallback(get);
    syncWithServerAction((a) => a.toggleUnderstood(topicId), set);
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
    persistLocalFallback(get);
    syncWithServerAction((a) => a.toggleBookmark(topicId), set);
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
    persistLocalFallback(get);
    syncWithServerAction((a) => a.toggleNeedsRevision(topicId), set);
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
    persistLocalFallback(get);
    syncWithServerAction((a) => a.recordRevisionPass(topicId, drillScorePct), set);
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
    persistLocalFallback(get);
    syncWithServerAction(
      (a) =>
        a.recordChallengeAttempt({
          challengeId,
          topicId,
          solved,
          lastCode,
          selectedOptionIndex,
        }),
      set
    );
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
    persistLocalFallback(get);
    syncWithServerAction((a) => a.revealHint(challengeId, topicId, maxHints), set);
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

    persistLocalFallback(get);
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
    persistLocalFallback(get);
    syncWithServerAction(
      (a) => a.recordRealWorldAttempt(projectId, solved, lastCode),
      set
    );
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
    persistLocalFallback(get);
    syncWithServerAction(
      (a) => a.toggleRealWorldExtension(projectId, taskLabel),
      set
    );
  },

  updatePreferences: (partial) => {
    set((state) => ({
      preferences: {
        ...state.preferences,
        ...partial,
      },
    }));
    persistLocalFallback(get);
    syncWithServerAction((a) => a.updatePreferences(partial), set);
  },

  saveCodeSnippet: (params) => {
    const nowIso = new Date().toISOString();
    const id = params.id ?? `snip_${Date.now().toString(36)}`;
    set((state) => {
      const existing = state.savedSnippets ?? [];
      const found = existing.some((s) => s.id === id);
      const nextSnippets = found
        ? existing.map((s) =>
            s.id === id
              ? { ...s, title: params.title.trim(), code: params.code, updatedAt: nowIso }
              : s
          )
        : [
            {
              id,
              title: params.title.trim(),
              topicId: params.topicId ?? null,
              code: params.code,
              createdAt: nowIso,
              updatedAt: nowIso,
            },
            ...existing,
          ].slice(0, 60);
      return { savedSnippets: nextSnippets };
    });
    persistLocalFallback(get);
    syncWithServerAction(
      (a) =>
        a.saveCodeSnippet
          ? a.saveCodeSnippet({ ...params, id })
          : Promise.resolve({ ok: false }),
      set
    );
  },

  deleteCodeSnippet: (id) => {
    set((state) => ({
      savedSnippets: (state.savedSnippets ?? []).filter((s) => s.id !== id),
    }));
    persistLocalFallback(get);
    syncWithServerAction(
      (a) =>
        a.deleteCodeSnippet
          ? a.deleteCodeSnippet(id)
          : Promise.resolve({ ok: false }),
      set
    );
  },

  updateMistakeNote: (id, note) => {
    set((state) => ({
      mistakesLog: (state.mistakesLog ?? []).map((m) =>
        m.id === id ? { ...m, note: note.trim() } : m
      ),
    }));
    persistLocalFallback(get);
    syncWithServerAction(
      (a) =>
        a.updateMistakeNote
          ? a.updateMistakeNote(id, note)
          : Promise.resolve({ ok: false }),
      set
    );
  },

  resolveMistakeEntry: (id) => {
    const nowIso = new Date().toISOString();
    set((state) => ({
      mistakesLog: (state.mistakesLog ?? []).map((m) =>
        m.id === id ? { ...m, resolvedAt: m.resolvedAt ? null : nowIso } : m
      ),
    }));
    persistLocalFallback(get);
    syncWithServerAction(
      (a) =>
        a.resolveMistakeEntry
          ? a.resolveMistakeEntry(id)
          : Promise.resolve({ ok: false }),
      set
    );
  },

  recordDailyPuzzle: (params) => {
    const nowIso = new Date().toISOString();
    set((state) => ({
      activeDays: appendActiveDay(state.activeDays),
      dailyPuzzleHistory: {
        ...(state.dailyPuzzleHistory ?? {}),
        [params.dateKey]: {
          ...params,
          solvedAt: nowIso,
        },
      },
    }));
    persistLocalFallback(get);
    syncWithServerAction(
      (a) =>
        a.recordDailyPuzzle
          ? a.recordDailyPuzzle(params)
          : Promise.resolve({ ok: false }),
      set
    );
  },

  recordFeedAnswer: (params) => {
    const nowIso = new Date().toISOString();
    set((state) => {
      const existingQ = state.questionHistory[params.questionId];
      const prevFeed = state.feedStats ?? {
        totalAnswered: 0,
        totalCorrect: 0,
        bestCombo: 0,
        bestBlitzScore: 0,
        lastPlayedAt: null,
      };
      const nextReviewQueue = { ...(state.questionReviewQueue ?? {}) };
      if (!params.correct) {
        const prevReview = nextReviewQueue[params.questionId];
        nextReviewQueue[params.questionId] = {
          questionId: params.questionId,
          topicId: params.topicId,
          conceptTag: params.conceptTag,
          missCount: (prevReview?.missCount ?? 0) + 1,
          lastMissedAt: nowIso,
          nextReviewAt: new Date(
            Date.now() + 2 * 24 * 60 * 60 * 1000
          ).toISOString(),
        };
      } else {
        delete nextReviewQueue[params.questionId];
      }

      return {
        activeDays: appendActiveDay(state.activeDays),
        questionHistory: {
          ...state.questionHistory,
          [params.questionId]: {
            questionId: params.questionId,
            topicId: params.topicId,
            conceptTag: params.conceptTag,
            type: params.type,
            difficulty: params.difficulty,
            attempts: (existingQ?.attempts ?? 0) + 1,
            correctCount: (existingQ?.correctCount ?? 0) + (params.correct ? 1 : 0),
            lastCorrect: params.correct,
            lastAttemptedAt: nowIso,
          },
        },
        questionReviewQueue: nextReviewQueue,
        feedStats: {
          totalAnswered: prevFeed.totalAnswered + 1,
          totalCorrect: prevFeed.totalCorrect + (params.correct ? 1 : 0),
          bestCombo: Math.max(prevFeed.bestCombo, params.currentCombo),
          bestBlitzScore: Math.max(
            prevFeed.bestBlitzScore,
            params.blitzScore ?? 0
          ),
          lastPlayedAt: nowIso,
        },
      };
    });
    persistLocalFallback(get);
    syncWithServerAction(
      (a) =>
        a.recordFeedAnswer
          ? a.recordFeedAnswer(params)
          : Promise.resolve({ ok: false }),
      set
    );
  },

  recordBugLabSolve: (bugId) => {
    set((state) => {
      const existing = state.solvedBugIds ?? [];
      return {
        activeDays: appendActiveDay(state.activeDays),
        solvedBugIds: existing.includes(bugId) ? existing : [...existing, bugId],
      };
    });
    persistLocalFallback(get);
    syncWithServerAction(
      (a) =>
        a.recordBugLabSolve
          ? a.recordBugLabSolve(bugId)
          : Promise.resolve({ ok: false }),
      set
    );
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
      persistLocalFallback(get);
      syncWithServerAction((a) => a.importProgress(rawJson), set);
      return { ok: true };
    } catch {
      return { ok: false, error: 'Unable to parse JSON backup file.' };
    }
  },

  resetProgress: async () => {
    if (activeServerSyncAdapter) {
      const res = await activeServerSyncAdapter.resetProgress();
      set({
        ...res.state,
        hydrated: true,
      });
      activeServerSyncAdapter.onServerMutated?.();
      return;
    }

    const fresh = await resetLearningStorage(get().activeProfileId);
    set({
      ...fresh,
      hydrated: true,
    });
  },
}));
