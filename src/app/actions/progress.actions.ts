'use server';

import crypto from 'node:crypto';
import { revalidatePath } from 'next/cache';
import { z } from 'zod';
import { getChallengesForTopic } from '@/config/challenges';
import { getTopicById, getTopicHref } from '@/config/curriculum';
import { getTopicContentBundle } from '@/content';
import { computeNextSpacedSchedule } from '@/features/revision/lib/revision-scheduler';
import { toLocalDateKey } from '@/lib/utils/streak';
import { fileProgressRepository } from '@/server/repositories/file-progress.repository';
import { ensureWritableServerSession } from '@/server/services/auth.service';
import {
  AnyLearningStateSchema,
  EditorPreferencesSchema,
  migrateLearningStateToV2,
  type LearningState,
  type TopicProgressRecord,
} from '@/types/progress';

const TopicIdSchema = z.object({
  topicId: z.string().min(1).max(120),
});

const RevisionPassSchema = z.object({
  topicId: z.string().min(1).max(120),
  drillScorePct: z.number().min(0).max(100).default(100),
});

const ChallengeAttemptInputSchema = z.object({
  challengeId: z.string().min(1).max(120),
  topicId: z.string().min(1).max(120),
  solved: z.boolean(),
  lastCode: z.string().max(50000).optional(),
  selectedOptionIndex: z.number().int().min(0).max(3).nullable().optional(),
});

const HintRevealSchema = z.object({
  challengeId: z.string().min(1).max(120),
  topicId: z.string().min(1).max(120),
  maxHints: z.number().int().min(0).max(20),
});

const RealWorldAttemptSchema = z.object({
  projectId: z.string().min(1).max(120),
  solved: z.boolean(),
  lastCode: z.string().max(60000),
});

const RealWorldExtensionSchema = z.object({
  projectId: z.string().min(1).max(120),
  taskLabel: z.string().min(1).max(300),
});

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

function appendToday(activeDays: string[]): string[] {
  const today = toLocalDateKey(new Date());
  return activeDays.includes(today) ? activeDays : [...activeDays, today];
}

function revalidateAffectedRoutes(topicId?: string, projectId?: string) {
  revalidatePath('/dashboard');
  revalidatePath('/revision');
  revalidatePath('/projects');
  revalidatePath('/settings');
  if (topicId) {
    const topic = getTopicById(topicId);
    if (topic) {
      revalidatePath(getTopicHref(topic));
    }
  }
  if (projectId) {
    revalidatePath(`/projects/${projectId}`);
  }
}

export async function visitTopicAction(
  rawInput: unknown
): Promise<{ ok: boolean; state?: LearningState }> {
  const parsed = TopicIdSchema.safeParse(rawInput);
  if (!parsed.success) return { ok: false };
  const topic = getTopicById(parsed.data.topicId);
  if (!topic) return { ok: false };

  const { ownerId } = await ensureWritableServerSession();
  const state = await fileProgressRepository.loadProgress(ownerId);
  const nowIso = new Date().toISOString();
  const existing = getOrCreateTopicRecord(state.topicProgress, topic.id);

  const nextState: LearningState = {
    ...state,
    topicProgress: {
      ...state.topicProgress,
      [topic.id]: {
        ...existing,
        status: existing.status === 'not_started' ? 'explored' : existing.status,
        exploredAt: existing.exploredAt ?? nowIso,
        lastVisitedAt: nowIso,
      },
    },
    lastVisitedTopicId: topic.id,
    activeDays: appendToday(state.activeDays),
  };

  await fileProgressRepository.saveProgress(ownerId, nextState);
  revalidateAffectedRoutes(topic.id);
  return { ok: true, state: nextState };
}

export async function toggleUnderstoodAction(
  rawInput: unknown
): Promise<{ ok: boolean; state?: LearningState; error?: string }> {
  const parsed = TopicIdSchema.safeParse(rawInput);
  if (!parsed.success) return { ok: false };
  const topic = getTopicById(parsed.data.topicId);
  if (!topic) return { ok: false };

  const { ownerId } = await ensureWritableServerSession();
  const state = await fileProgressRepository.loadProgress(ownerId);
  const now = new Date();
  const nowIso = now.toISOString();
  const existing = getOrCreateTopicRecord(state.topicProgress, topic.id);
  const marking = existing.status !== 'understood';

  if (marking) {
    const bundle = getTopicContentBundle(topic.id);
    const topicHasQuiz = (bundle?.questions.length ?? 0) > 0;
    const topicHasChallenge = getChallengesForTopic(topic.id).length > 0;
    const requiresAssessment = topicHasQuiz || topicHasChallenge;

    const passedPractice = state.practiceSessions.some(
      (s) => s.topicId === topic.id && s.percentage >= 80
    );
    const solvedChallenge = Object.values(state.challengeAttempts).some(
      (c) => c.topicId === topic.id && c.solved
    );
    if (requiresAssessment && !passedPractice && !solvedChallenge) {
      return {
        ok: false,
        error:
          'Complete the lesson quiz (80%+) or pass a practice challenge to mark this lesson Understood.',
      };
    }
  }

  const nextState: LearningState = {
    ...state,
    topicProgress: {
      ...state.topicProgress,
      [topic.id]: {
        ...existing,
        status: marking ? 'understood' : 'practised',
        exploredAt: existing.exploredAt ?? nowIso,
        understoodAt: marking ? nowIso : null,
        needsRevision: marking ? false : existing.needsRevision,
        lastVisitedAt: nowIso,
      },
    },
    revisionSchedule: marking
      ? {
          ...state.revisionSchedule,
          [topic.id]: computeNextSpacedSchedule(
            topic.id,
            state.revisionSchedule[topic.id],
            100,
            [],
            now
          ),
        }
      : state.revisionSchedule,
    activeDays: appendToday(state.activeDays),
  };

  await fileProgressRepository.saveProgress(ownerId, nextState);
  revalidateAffectedRoutes(topic.id);
  return { ok: true, state: nextState };
}

export async function toggleBookmarkAction(
  rawInput: unknown
): Promise<{ ok: boolean; state?: LearningState }> {
  const parsed = TopicIdSchema.safeParse(rawInput);
  if (!parsed.success) return { ok: false };
  const topic = getTopicById(parsed.data.topicId);
  if (!topic) return { ok: false };

  const { ownerId } = await ensureWritableServerSession();
  const state = await fileProgressRepository.loadProgress(ownerId);
  const existing = getOrCreateTopicRecord(state.topicProgress, topic.id);

  const nextState: LearningState = {
    ...state,
    topicProgress: {
      ...state.topicProgress,
      [topic.id]: {
        ...existing,
        bookmarked: !existing.bookmarked,
      },
    },
  };

  await fileProgressRepository.saveProgress(ownerId, nextState);
  revalidateAffectedRoutes(topic.id);
  return { ok: true, state: nextState };
}

export async function toggleNeedsRevisionAction(
  rawInput: unknown
): Promise<{ ok: boolean; state?: LearningState }> {
  const parsed = TopicIdSchema.safeParse(rawInput);
  if (!parsed.success) return { ok: false };
  const topic = getTopicById(parsed.data.topicId);
  if (!topic) return { ok: false };

  const { ownerId } = await ensureWritableServerSession();
  const state = await fileProgressRepository.loadProgress(ownerId);
  const existing = getOrCreateTopicRecord(state.topicProgress, topic.id);

  const nextState: LearningState = {
    ...state,
    topicProgress: {
      ...state.topicProgress,
      [topic.id]: {
        ...existing,
        needsRevision: !existing.needsRevision,
      },
    },
  };

  await fileProgressRepository.saveProgress(ownerId, nextState);
  revalidateAffectedRoutes(topic.id);
  return { ok: true, state: nextState };
}

export async function recordRevisionPassAction(
  rawInput: unknown
): Promise<{ ok: boolean; state?: LearningState }> {
  const parsed = RevisionPassSchema.safeParse(rawInput);
  if (!parsed.success) return { ok: false };
  const topic = getTopicById(parsed.data.topicId);
  if (!topic) return { ok: false };

  const { ownerId } = await ensureWritableServerSession();
  const state = await fileProgressRepository.loadProgress(ownerId);
  const now = new Date();
  const nowIso = now.toISOString();
  const existing = getOrCreateTopicRecord(state.topicProgress, topic.id);
  const passedDrill = parsed.data.drillScorePct >= 75;

  const nextState: LearningState = {
    ...state,
    topicProgress: {
      ...state.topicProgress,
      [topic.id]: {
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
      [topic.id]: computeNextSpacedSchedule(
        topic.id,
        state.revisionSchedule[topic.id],
        parsed.data.drillScorePct,
        passedDrill
          ? []
          : (state.revisionSchedule[topic.id]?.failedConcepts ?? []),
        now
      ),
    },
    activeDays: appendToday(state.activeDays),
  };

  await fileProgressRepository.saveProgress(ownerId, nextState);
  revalidateAffectedRoutes(topic.id);
  return { ok: true, state: nextState };
}

export async function recordChallengeAttemptAction(
  rawInput: unknown
): Promise<{ ok: boolean; state?: LearningState }> {
  const parsed = ChallengeAttemptInputSchema.safeParse(rawInput);
  if (!parsed.success) return { ok: false };

  const { ownerId } = await ensureWritableServerSession();
  const state = await fileProgressRepository.loadProgress(ownerId);
  const nowIso = new Date().toISOString();

  const existingAttempt = state.challengeAttempts[parsed.data.challengeId] ?? {
    challengeId: parsed.data.challengeId,
    topicId: parsed.data.topicId,
    solved: false,
    attempts: 0,
    hintsRevealed: 0,
    solvedAt: null,
  };
  const existingTopic = getOrCreateTopicRecord(
    state.topicProgress,
    parsed.data.topicId
  );

  const nextState: LearningState = {
    ...state,
    challengeAttempts: {
      ...state.challengeAttempts,
      [parsed.data.challengeId]: {
        ...existingAttempt,
        solved: existingAttempt.solved || parsed.data.solved,
        attempts: existingAttempt.attempts + 1,
        lastCode: parsed.data.lastCode ?? existingAttempt.lastCode,
        selectedOptionIndex:
          parsed.data.selectedOptionIndex !== undefined
            ? parsed.data.selectedOptionIndex
            : existingAttempt.selectedOptionIndex,
        solvedAt: existingAttempt.solvedAt ?? (parsed.data.solved ? nowIso : null),
      },
    },
    topicProgress: {
      ...state.topicProgress,
      [parsed.data.topicId]: {
        ...existingTopic,
        status: parsed.data.solved
          ? existingTopic.status === 'understood'
            ? 'understood'
            : state.practiceSessions.some(
                  (s) => s.topicId === parsed.data.topicId && s.percentage >= 80
                )
              ? 'understood'
              : 'practised'
          : existingTopic.status === 'not_started'
            ? 'explored'
            : existingTopic.status,
        exploredAt: existingTopic.exploredAt ?? nowIso,
        understoodAt:
          parsed.data.solved &&
          existingTopic.status !== 'understood' &&
          state.practiceSessions.some(
            (s) => s.topicId === parsed.data.topicId && s.percentage >= 80
          )
            ? nowIso
            : existingTopic.understoodAt,
        lastVisitedAt: nowIso,
      },
    },
    activeDays: appendToday(state.activeDays),
  };

  await fileProgressRepository.saveProgress(ownerId, nextState);
  revalidateAffectedRoutes(parsed.data.topicId);
  return { ok: true, state: nextState };
}

export async function revealHintAction(
  rawInput: unknown
): Promise<{ ok: boolean; state?: LearningState }> {
  const parsed = HintRevealSchema.safeParse(rawInput);
  if (!parsed.success) return { ok: false };

  const { ownerId } = await ensureWritableServerSession();
  const state = await fileProgressRepository.loadProgress(ownerId);
  const existing = state.challengeAttempts[parsed.data.challengeId] ?? {
    challengeId: parsed.data.challengeId,
    topicId: parsed.data.topicId,
    solved: false,
    attempts: 0,
    hintsRevealed: 0,
    solvedAt: null,
  };

  const nextState: LearningState = {
    ...state,
    challengeAttempts: {
      ...state.challengeAttempts,
      [parsed.data.challengeId]: {
        ...existing,
        hintsRevealed: Math.min(parsed.data.maxHints, existing.hintsRevealed + 1),
      },
    },
  };

  await fileProgressRepository.saveProgress(ownerId, nextState);
  revalidateAffectedRoutes(parsed.data.topicId);
  return { ok: true, state: nextState };
}

export async function recordRealWorldAttemptAction(
  rawInput: unknown
): Promise<{ ok: boolean; state?: LearningState }> {
  const parsed = RealWorldAttemptSchema.safeParse(rawInput);
  if (!parsed.success) return { ok: false };

  const { ownerId } = await ensureWritableServerSession();
  const state = await fileProgressRepository.loadProgress(ownerId);
  const nowIso = new Date().toISOString();
  const existing = state.realWorldProgress[parsed.data.projectId] ?? {
    projectId: parsed.data.projectId,
    solved: false,
    checkedExtensions: [],
    solvedAt: null,
  };

  const nextState: LearningState = {
    ...state,
    realWorldProgress: {
      ...state.realWorldProgress,
      [parsed.data.projectId]: {
        ...existing,
        solved: existing.solved || parsed.data.solved,
        lastCode: parsed.data.lastCode,
        solvedAt: existing.solvedAt ?? (parsed.data.solved ? nowIso : null),
      },
    },
    activeDays: appendToday(state.activeDays),
  };

  await fileProgressRepository.saveProgress(ownerId, nextState);
  revalidateAffectedRoutes(undefined, parsed.data.projectId);
  return { ok: true, state: nextState };
}

export async function toggleRealWorldExtensionAction(
  rawInput: unknown
): Promise<{ ok: boolean; state?: LearningState }> {
  const parsed = RealWorldExtensionSchema.safeParse(rawInput);
  if (!parsed.success) return { ok: false };

  const { ownerId } = await ensureWritableServerSession();
  const state = await fileProgressRepository.loadProgress(ownerId);
  const existing = state.realWorldProgress[parsed.data.projectId] ?? {
    projectId: parsed.data.projectId,
    solved: false,
    checkedExtensions: [],
    solvedAt: null,
  };
  const exists = existing.checkedExtensions.includes(parsed.data.taskLabel);
  const nextChecked = exists
    ? existing.checkedExtensions.filter((t) => t !== parsed.data.taskLabel)
    : [...existing.checkedExtensions, parsed.data.taskLabel];

  const nextState: LearningState = {
    ...state,
    realWorldProgress: {
      ...state.realWorldProgress,
      [parsed.data.projectId]: {
        ...existing,
        checkedExtensions: nextChecked,
      },
    },
  };

  await fileProgressRepository.saveProgress(ownerId, nextState);
  revalidateAffectedRoutes(undefined, parsed.data.projectId);
  return { ok: true, state: nextState };
}

export async function updatePreferencesAction(
  rawPartial: unknown
): Promise<{ ok: boolean; state?: LearningState }> {
  const parsed = EditorPreferencesSchema.partial().safeParse(rawPartial);
  if (!parsed.success) return { ok: false };

  const { ownerId } = await ensureWritableServerSession();
  const state = await fileProgressRepository.loadProgress(ownerId);
  const nextState: LearningState = {
    ...state,
    preferences: {
      ...state.preferences,
      ...parsed.data,
    },
  };

  await fileProgressRepository.saveProgress(ownerId, nextState);
  revalidatePath('/', 'layout');
  return { ok: true, state: nextState };
}

export async function importProgressAction(
  rawJson: string
): Promise<{ ok: boolean; state?: LearningState; error?: string }> {
  try {
    const rawParsed = JSON.parse(rawJson);
    const parsed = AnyLearningStateSchema.safeParse(rawParsed);
    if (!parsed.success) {
      return { ok: false, error: 'Invalid progress backup schema.' };
    }
    const { ownerId } = await ensureWritableServerSession();
    const migrated = migrateLearningStateToV2(parsed.data);
    await fileProgressRepository.saveProgress(ownerId, migrated);
    revalidatePath('/', 'layout');
    return { ok: true, state: migrated };
  } catch {
    return { ok: false, error: 'Unable to parse JSON backup file.' };
  }
}

export async function resetProgressAction(): Promise<{
  ok: true;
  state: LearningState;
}> {
  const { ownerId } = await ensureWritableServerSession();
  const fresh = await fileProgressRepository.resetProgress(ownerId);
  revalidatePath('/', 'layout');
  return { ok: true, state: fresh };
}

const SaveSnippetSchema = z.object({
  id: z.string().max(80).optional(),
  title: z.string().min(1).max(120),
  topicId: z.string().max(120).nullable().optional(),
  code: z.string().min(1).max(40000),
});

export async function saveCodeSnippetAction(
  rawInput: unknown
): Promise<{ ok: boolean; state?: LearningState }> {
  const parsed = SaveSnippetSchema.safeParse(rawInput);
  if (!parsed.success) return { ok: false };

  const { ownerId } = await ensureWritableServerSession();
  const state = await fileProgressRepository.loadProgress(ownerId);
  const nowIso = new Date().toISOString();
  const existing = state.savedSnippets ?? [];

  const targetId =
    parsed.data.id ?? `snip_${crypto.randomBytes(5).toString('hex')}`;
  const found = existing.find((s) => s.id === targetId);
  const nextSnippets = found
    ? existing.map((s) =>
        s.id === targetId
          ? {
              ...s,
              title: parsed.data.title.trim(),
              code: parsed.data.code,
              updatedAt: nowIso,
            }
          : s
      )
    : [
        {
          id: targetId,
          title: parsed.data.title.trim(),
          topicId: parsed.data.topicId ?? null,
          code: parsed.data.code,
          createdAt: nowIso,
          updatedAt: nowIso,
        },
        ...existing,
      ].slice(0, 60);

  const nextState: LearningState = {
    ...state,
    savedSnippets: nextSnippets,
  };
  await fileProgressRepository.saveProgress(ownerId, nextState);
  revalidatePath('/dashboard');
  revalidatePath('/playground');
  return { ok: true, state: nextState };
}

export async function deleteCodeSnippetAction(
  rawInput: unknown
): Promise<{ ok: boolean; state?: LearningState }> {
  const parsed = z.object({ id: z.string().min(1).max(80) }).safeParse(rawInput);
  if (!parsed.success) return { ok: false };

  const { ownerId } = await ensureWritableServerSession();
  const state = await fileProgressRepository.loadProgress(ownerId);
  const nextState: LearningState = {
    ...state,
    savedSnippets: (state.savedSnippets ?? []).filter(
      (s) => s.id !== parsed.data.id
    ),
  };
  await fileProgressRepository.saveProgress(ownerId, nextState);
  revalidatePath('/dashboard');
  revalidatePath('/playground');
  return { ok: true, state: nextState };
}

export async function updateMistakeNoteAction(
  rawInput: unknown
): Promise<{ ok: boolean; state?: LearningState }> {
  const parsed = z
    .object({
      id: z.string().min(1).max(80),
      note: z.string().max(1000),
    })
    .safeParse(rawInput);
  if (!parsed.success) return { ok: false };

  const { ownerId } = await ensureWritableServerSession();
  const state = await fileProgressRepository.loadProgress(ownerId);
  const nextState: LearningState = {
    ...state,
    mistakesLog: (state.mistakesLog ?? []).map((m) =>
      m.id === parsed.data.id ? { ...m, note: parsed.data.note.trim() } : m
    ),
  };
  await fileProgressRepository.saveProgress(ownerId, nextState);
  revalidatePath('/revision');
  return { ok: true, state: nextState };
}

export async function resolveMistakeEntryAction(
  rawInput: unknown
): Promise<{ ok: boolean; state?: LearningState }> {
  const parsed = z.object({ id: z.string().min(1).max(80) }).safeParse(rawInput);
  if (!parsed.success) return { ok: false };

  const { ownerId } = await ensureWritableServerSession();
  const state = await fileProgressRepository.loadProgress(ownerId);
  const nowIso = new Date().toISOString();
  const nextState: LearningState = {
    ...state,
    mistakesLog: (state.mistakesLog ?? []).map((m) =>
      m.id === parsed.data.id
        ? { ...m, resolvedAt: m.resolvedAt ? null : nowIso }
        : m
    ),
  };
  await fileProgressRepository.saveProgress(ownerId, nextState);
  revalidatePath('/revision');
  return { ok: true, state: nextState };
}

const DailyPuzzleInputSchema = z.object({
  dateKey: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  puzzleId: z.string().min(1).max(80),
  selectedIndex: z.number().int().min(0).max(10),
  correct: z.boolean(),
  timeSpentSec: z.number().int().min(0).max(3600).default(0),
});

export async function recordDailyPuzzleAction(
  rawInput: unknown
): Promise<{ ok: boolean; state?: LearningState }> {
  const parsed = DailyPuzzleInputSchema.safeParse(rawInput);
  if (!parsed.success) return { ok: false };

  const { ownerId } = await ensureWritableServerSession();
  const state = await fileProgressRepository.loadProgress(ownerId);
  const nowIso = new Date().toISOString();

  const nextState: LearningState = {
    ...state,
    activeDays: appendToday(state.activeDays),
    dailyPuzzleHistory: {
      ...(state.dailyPuzzleHistory ?? {}),
      [parsed.data.dateKey]: {
        dateKey: parsed.data.dateKey,
        puzzleId: parsed.data.puzzleId,
        selectedIndex: parsed.data.selectedIndex,
        correct: parsed.data.correct,
        solvedAt: nowIso,
        timeSpentSec: parsed.data.timeSpentSec,
      },
    },
  };

  await fileProgressRepository.saveProgress(ownerId, nextState);
  revalidatePath('/dashboard');
  revalidatePath('/daily');
  revalidatePath('/milestones');
  return { ok: true, state: nextState };
}

const FeedAnswerInputSchema = z.object({
  questionId: z.string().min(1).max(140),
  topicId: z.string().min(1).max(140),
  conceptTag: z.string().min(1).max(160),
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
  correct: z.boolean(),
  currentCombo: z.number().int().min(0).max(10000).default(0),
  blitzScore: z.number().int().min(0).max(10000).optional(),
});

export async function recordFeedAnswerAction(
  rawInput: unknown
): Promise<{ ok: boolean; state?: LearningState }> {
  const parsed = FeedAnswerInputSchema.safeParse(rawInput);
  if (!parsed.success) return { ok: false };

  const { ownerId } = await ensureWritableServerSession();
  const state = await fileProgressRepository.loadProgress(ownerId);
  const nowIso = new Date().toISOString();
  const q = parsed.data;

  const existingQ = state.questionHistory[q.questionId];
  const nextQuestionHistory = {
    ...state.questionHistory,
    [q.questionId]: {
      questionId: q.questionId,
      topicId: q.topicId,
      conceptTag: q.conceptTag,
      type: q.type,
      difficulty: q.difficulty,
      attempts: (existingQ?.attempts ?? 0) + 1,
      correctCount: (existingQ?.correctCount ?? 0) + (q.correct ? 1 : 0),
      lastCorrect: q.correct,
      lastAttemptedAt: nowIso,
    },
  };

  const nextReviewQueue = { ...(state.questionReviewQueue ?? {}) };
  let nextMistakesLog = [...(state.mistakesLog ?? [])];

  if (!q.correct) {
    const prevReview = nextReviewQueue[q.questionId];
    const nextReviewDate = new Date(Date.now() + 2 * 24 * 60 * 60 * 1000).toISOString();
    nextReviewQueue[q.questionId] = {
      questionId: q.questionId,
      topicId: q.topicId,
      conceptTag: q.conceptTag,
      missCount: (prevReview?.missCount ?? 0) + 1,
      lastMissedAt: nowIso,
      nextReviewAt: nextReviewDate,
    };

    const alreadyLogged = nextMistakesLog.some(
      (m) => m.questionId === q.questionId && !m.resolvedAt
    );
    if (!alreadyLogged) {
      nextMistakesLog = [
        {
          id: `mistake-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
          topicId: q.topicId,
          questionId: q.questionId,
          conceptTag: q.conceptTag,
          summary: `Missed in Quick Feed (${q.conceptTag})`,
          note: '',
          createdAt: nowIso,
          resolvedAt: null,
        },
        ...nextMistakesLog.slice(0, 99),
      ];
    }
  } else if (nextReviewQueue[q.questionId]) {
    delete nextReviewQueue[q.questionId];
  }

  const prevFeed = state.feedStats ?? {
    totalAnswered: 0,
    totalCorrect: 0,
    bestCombo: 0,
    bestBlitzScore: 0,
    lastPlayedAt: null,
  };

  const nextState: LearningState = {
    ...state,
    activeDays: appendToday(state.activeDays),
    questionHistory: nextQuestionHistory,
    questionReviewQueue: nextReviewQueue,
    mistakesLog: nextMistakesLog,
    feedStats: {
      totalAnswered: prevFeed.totalAnswered + 1,
      totalCorrect: prevFeed.totalCorrect + (q.correct ? 1 : 0),
      bestCombo: Math.max(prevFeed.bestCombo, q.currentCombo),
      bestBlitzScore: Math.max(prevFeed.bestBlitzScore, q.blitzScore ?? 0),
      lastPlayedAt: nowIso,
    },
  };

  await fileProgressRepository.saveProgress(ownerId, nextState);
  revalidatePath('/dashboard');
  revalidatePath('/feed');
  revalidatePath('/revision');
  revalidatePath('/milestones');
  return { ok: true, state: nextState };
}

export async function recordBugLabSolveAction(
  rawInput: unknown
): Promise<{ ok: boolean; state?: LearningState }> {
  const parsed = z
    .object({ bugId: z.string().min(1).max(80) })
    .safeParse(rawInput);
  if (!parsed.success) return { ok: false };

  const { ownerId } = await ensureWritableServerSession();
  const state = await fileProgressRepository.loadProgress(ownerId);
  const existing = state.solvedBugIds ?? [];
  const nextSolved = existing.includes(parsed.data.bugId)
    ? existing
    : [...existing, parsed.data.bugId];

  const nextState: LearningState = {
    ...state,
    activeDays: appendToday(state.activeDays),
    solvedBugIds: nextSolved,
  };

  await fileProgressRepository.saveProgress(ownerId, nextState);
  revalidatePath('/dashboard');
  revalidatePath('/bug-lab');
  revalidatePath('/milestones');
  return { ok: true, state: nextState };
}
