import 'server-only';

import crypto from 'node:crypto';
import type {
  GradedPracticeQuestionFeedback,
  PracticeQuestion,
  PracticeQuestionType,
  SanitizedPracticeQuestion,
} from '@/content/types';
import { getTopicById, getTopicHref } from '@/config/curriculum';
import {
  DEFAULT_QUESTION_DISTRIBUTION,
  generatePracticeSession,
  inferLearnerPracticeLevel,
  type RequestedPracticeLevel,
} from '@/features/practice/lib/session-generator';
import { computeNextSpacedSchedule } from '@/features/revision/lib/revision-scheduler';
import { shuffleMcqOptions } from '@/lib/utils/shuffle-options';
import { toLocalDateKey } from '@/lib/utils/streak';
import { fileProgressRepository } from '@/server/repositories/file-progress.repository';
import { getServerTopicContentBundle } from '@/server/services/curriculum.service';
import type {
  PracticeQuestionAttempt,
  PracticeSessionSummary,
} from '@/types/progress';
import type { ServerPracticeCompletionReport } from '@/types/practice';

export type { ServerPracticeCompletionReport } from '@/types/practice';

/**
 * Deterministically shuffles MCQ/option-based questions per `(sessionId, question.id)`
 * so answer positions are randomized across A–D in every session while remaining
 * identical between session creation, answer checking, and completion review.
 */
function withShuffledSessionOptions(
  question: PracticeQuestion,
  sessionId: string
): PracticeQuestion {
  if (
    (question.type === 'mcq' ||
      question.type === 'scenario' ||
      question.type === 'predict-output' ||
      (question.type === 'find-bug' && question.mode === 'diagnosis')) &&
    Array.isArray(question.options) &&
    typeof question.correctOptionIndex === 'number'
  ) {
    const shuffled = shuffleMcqOptions({
      options: question.options,
      correctOptionIndex: question.correctOptionIndex,
      optionExplanations: question.optionExplanations,
      seed: `${sessionId}:${question.id}`,
    });
    return {
      ...question,
      options: shuffled.options as [string, string, string, string],
      correctOptionIndex: shuffled.correctOptionIndex as 0 | 1 | 2 | 3,
      ...(shuffled.optionExplanations
        ? {
            optionExplanations: shuffled.optionExplanations as [
              string,
              string,
              string,
              string,
            ],
          }
        : {}),
    } as PracticeQuestion;
  }
  return question;
}

/**
 * Strips private grading fields (`correctOptionIndex`, `optionExplanations`, `explanation`,
 * `executionSequence`, `referenceSolution`, `solutionWalkthrough`) before sending to the browser.
 */
export function sanitizePracticeQuestionForClient(
  q: PracticeQuestion
): SanitizedPracticeQuestion {
  const base: SanitizedPracticeQuestion = {
    id: q.id,
    topicId: q.topicId,
    type: q.type,
    difficulty: q.difficulty,
    skillTier: q.skillTier,
    conceptTag: q.conceptTag,
    learningObjective: q.learningObjective,
    prompt: q.prompt,
    codeSnippet: q.codeSnippet,
    hints: q.hints,
  };

  if (q.type === 'mcq' || q.type === 'scenario' || q.type === 'predict-output') {
    base.options = q.options;
  } else if (q.type === 'find-bug') {
    base.mode = q.mode;
    if (q.mode === 'diagnosis') {
      base.options = q.options;
    } else {
      base.requirements = q.requirements;
      base.examples = q.examples;
      base.starterCode = q.starterCode;
      base.testCases = q.testCases;
    }
  } else if (q.type === 'fill-the-code') {
    base.codeWithBlanks = q.codeWithBlanks;
    base.blanks = q.blanks.map((b) => ({
      id: b.id,
      placeholder: b.placeholder,
    }));
  } else if (q.type === 'order-the-execution') {
    base.steps = q.steps;
  } else if (q.type === 'code') {
    base.requirements = q.requirements;
    base.examples = q.examples;
    base.constraints = q.constraints;
    base.requiredConcepts = q.requiredConcepts;
    base.beforeYouCode = q.beforeYouCode;
    base.starterCode = q.starterCode;
    base.preludeCode = q.preludeCode;
    base.testCases = q.testCases;
  }

  return base;
}

export async function startServerPracticeSession(params: {
  ownerId: string;
  topicId: string;
  excludeIds?: string[];
  preferredQuestionIds?: string[];
  targetDifficulty?: RequestedPracticeLevel;
}): Promise<{
  sessionId: string;
  topicId: string;
  appliedLevel: RequestedPracticeLevel;
  questions: SanitizedPracticeQuestion[];
} | null> {
  const bundle = getServerTopicContentBundle(params.topicId);
  if (!bundle) return null;

  const topicMeta = getTopicById(params.topicId);
  const progress = await fileProgressRepository.loadProgress(params.ownerId);
  const recentIds = Object.values(progress.questionHistory)
    .filter((entry) => entry.topicId === params.topicId)
    .sort((a, b) => b.lastAttemptedAt.localeCompare(a.lastAttemptedAt))
    .map((entry) => entry.questionId);

  const requested = params.targetDifficulty ?? 'auto';
  const resolvedLevel: RequestedPracticeLevel =
    requested === 'auto'
      ? inferLearnerPracticeLevel({
          topicId: params.topicId,
          prerequisiteIds: topicMeta?.prerequisites ?? [],
          topicProgress: progress.topicProgress,
          questionHistory: progress.questionHistory,
        })
      : requested;

  const generated = generatePracticeSession(bundle, {
    sessionSize: 5,
    distribution:
      bundle.questionDistribution ?? DEFAULT_QUESTION_DISTRIBUTION,
    recentIds,
    excludeIds: params.excludeIds,
    preferredQuestionIds: params.preferredQuestionIds,
    targetDifficulty: resolvedLevel,
  });

  const sessionId = `ps_${crypto.randomUUID()}`;
  await fileProgressRepository.savePracticeSession({
    sessionId,
    ownerId: params.ownerId,
    topicId: params.topicId,
    createdAtMs: Date.now(),
    questionIds: generated.questions.map((q) => q.id),
    checkedByQuestionId: {},
    completed: false,
  });

  return {
    sessionId,
    topicId: params.topicId,
    appliedLevel: resolvedLevel,
    questions: generated.questions.map((q) =>
      sanitizePracticeQuestionForClient(withShuffledSessionOptions(q, sessionId))
    ),
  };
}

export async function checkServerPracticeAnswer(params: {
  ownerId: string;
  sessionId: string;
  questionId: string;
  selectedOptionIndex?: number;
  blankAnswers?: Record<string, string>;
  orderedIndices?: number[];
  userCode?: string;
  workerPassed?: boolean;
}): Promise<
  | { ok: true; feedback: GradedPracticeQuestionFeedback }
  | { ok: false; status: number; error: string }
> {
  const session = await fileProgressRepository.loadPracticeSession(
    params.sessionId
  );
  if (!session) {
    return { ok: false, status: 404, error: 'Practice session not found.' };
  }
  if (session.ownerId !== params.ownerId) {
    return {
      ok: false,
      status: 403,
      error: 'Unauthorized access to practice session.',
    };
  }
  if (!session.questionIds.includes(params.questionId)) {
    return {
      ok: false,
      status: 400,
      error: 'Question does not belong to this practice session.',
    };
  }

  const bundle = getServerTopicContentBundle(session.topicId);
  const rawQuestion = bundle?.questions.find((q) => q.id === params.questionId);
  if (!rawQuestion) {
    return { ok: false, status: 404, error: 'Question definition missing.' };
  }
  const question = withShuffledSessionOptions(rawQuestion, session.sessionId);

  let correct = false;
  const feedback: GradedPracticeQuestionFeedback = {
    questionId: question.id,
    correct: false,
    explanation: question.explanation,
    lessonSectionHint: question.lessonSectionHint,
    referenceSolution: question.referenceSolution,
    solutionWalkthrough: question.solutionWalkthrough,
  };

  if (
    question.type === 'mcq' ||
    question.type === 'scenario' ||
    question.type === 'predict-output' ||
    (question.type === 'find-bug' && question.mode === 'diagnosis')
  ) {
    if (
      params.selectedOptionIndex === undefined ||
      params.selectedOptionIndex < 0 ||
      params.selectedOptionIndex > 3
    ) {
      return {
        ok: false,
        status: 400,
        error: 'A valid option index (0-3) is required.',
      };
    }

    correct = params.selectedOptionIndex === question.correctOptionIndex;
    feedback.correct = correct;
    feedback.correctOptionIndex = question.correctOptionIndex;
    feedback.optionExplanations = question.optionExplanations;
    if (question.type === 'predict-output') {
      feedback.executionSequence = question.executionSequence;
    }
  } else if (question.type === 'fill-the-code') {
    const submitted = params.blankAnswers ?? {};
    const normalize = (v: string) => v.trim().replace(/\s+/g, ' ');
    const expectedBlanks: Record<string, string> = {};
    let allRight = true;
    for (const blank of question.blanks) {
      expectedBlanks[blank.id] = blank.acceptedAnswers[0] ?? '';
      const userVal = normalize(submitted[blank.id] ?? '');
      const matched = blank.acceptedAnswers.some(
        (ans) => normalize(ans) === userVal
      );
      if (!matched) allRight = false;
    }
    correct = allRight;
    feedback.correct = correct;
    feedback.expectedBlanks = expectedBlanks;
  } else if (question.type === 'order-the-execution') {
    const submitted = params.orderedIndices ?? [];
    correct =
      submitted.length === question.correctOrder.length &&
      submitted.every((val, idx) => val === question.correctOrder[idx]);
    feedback.correct = correct;
    feedback.correctOrder = question.correctOrder;
  } else {
    // Code & code-fix questions execute safely in client Web Worker sandbox;
    // server records verified outcome and unlocks worked solution post-check.
    correct = Boolean(params.workerPassed);
    feedback.correct = correct;
  }

  session.checkedByQuestionId[question.id] = {
    questionId: question.id,
    topicId: question.topicId,
    conceptTag: question.conceptTag,
    type: question.type,
    difficulty: question.difficulty,
    selectedOptionIndex: params.selectedOptionIndex,
    userCode: params.userCode,
    correct,
  };

  await fileProgressRepository.savePracticeSession(session);
  return { ok: true, feedback };
}

export async function completeServerPracticeSession(params: {
  ownerId: string;
  sessionId: string;
}): Promise<
  | { ok: true; report: ServerPracticeCompletionReport }
  | { ok: false; status: number; error: string }
> {
  const session = await fileProgressRepository.loadPracticeSession(
    params.sessionId
  );
  if (!session) {
    return { ok: false, status: 404, error: 'Practice session not found.' };
  }
  if (session.ownerId !== params.ownerId) {
    return {
      ok: false,
      status: 403,
      error: 'Unauthorized access to practice session.',
    };
  }

  const bundle = getServerTopicContentBundle(session.topicId);
  if (!bundle) {
    return { ok: false, status: 404, error: 'Topic bundle not found.' };
  }

  const now = new Date();
  const completedAt = now.toISOString();
  const durationSeconds = Math.max(
    1,
    Math.round((now.getTime() - session.createdAtMs) / 1000)
  );

  let score = 0;
  const accuracyByType: Partial<
    Record<PracticeQuestionType, { correct: number; total: number }>
  > = {};
  const missedQuestionIds: string[] = [];
  const weakConceptSet = new Set<string>();
  const missedDetails: ServerPracticeCompletionReport['missedDetails'] = [];

  const progress = await fileProgressRepository.loadProgress(params.ownerId);
  const nextQuestionHistory: Record<string, PracticeQuestionAttempt> = {
    ...progress.questionHistory,
  };
  const nextQuestionReviewQueue = { ...(progress.questionReviewQueue ?? {}) };
  let nextMistakesLog = [...(progress.mistakesLog ?? [])];

  for (const qId of session.questionIds) {
    const q = bundle.questions.find((item) => item.id === qId);
    if (!q) continue;

    const checked = session.checkedByQuestionId[qId];
    const isCorrect = Boolean(checked?.correct);

    const bucket = accuracyByType[q.type] ?? { correct: 0, total: 0 };
    accuracyByType[q.type] = {
      correct: bucket.correct + (isCorrect ? 1 : 0),
      total: bucket.total + 1,
    };

    if (isCorrect) {
      score += 1;
      delete nextQuestionReviewQueue[q.id];
      nextMistakesLog = nextMistakesLog.map((m) =>
        m.questionId === q.id && !m.resolvedAt
          ? { ...m, resolvedAt: completedAt }
          : m
      );
    } else {
      missedQuestionIds.push(q.id);
      weakConceptSet.add(q.conceptTag);
      const prevMiss = nextQuestionReviewQueue[q.id];
      const nextMissCount = (prevMiss?.missCount ?? 0) + 1;
      const delayDays = nextMissCount >= 2 ? 1 : 2;
      const nextReviewDate = new Date(
        now.getTime() + delayDays * 24 * 60 * 60 * 1000
      ).toISOString();
      nextQuestionReviewQueue[q.id] = {
        questionId: q.id,
        topicId: session.topicId,
        conceptTag: q.conceptTag,
        missCount: nextMissCount,
        lastMissedAt: completedAt,
        nextReviewAt: nextReviewDate,
      };

      const alreadyLogged = nextMistakesLog.some(
        (m) => m.questionId === q.id && !m.resolvedAt
      );
      if (!alreadyLogged) {
        nextMistakesLog = [
          {
            id: `mk_${crypto.randomBytes(5).toString('hex')}`,
            topicId: session.topicId,
            questionId: q.id,
            conceptTag: q.conceptTag,
            summary: q.prompt.slice(0, 180),
            note: '',
            createdAt: completedAt,
            resolvedAt: null,
          },
          ...nextMistakesLog,
        ].slice(0, 100);
      }
      const shuffledQ = withShuffledSessionOptions(q, session.sessionId);
      const optionPayload =
        shuffledQ.type === 'mcq' ||
        shuffledQ.type === 'scenario' ||
        shuffledQ.type === 'predict-output' ||
        (shuffledQ.type === 'find-bug' && shuffledQ.mode === 'diagnosis')
          ? {
              correctOptionIndex: shuffledQ.correctOptionIndex,
              options: shuffledQ.options,
              optionExplanations: shuffledQ.optionExplanations,
            }
          : {};
      missedDetails.push({
        questionId: q.id,
        prompt: q.prompt,
        conceptTag: q.conceptTag,
        type: q.type,
        difficulty: q.difficulty,
        codeSnippet: q.codeSnippet,
        userOptionIndex: checked?.selectedOptionIndex,
        ...optionPayload,
        explanation: q.explanation,
        lessonSectionHint: q.lessonSectionHint,
        referenceSolution: q.referenceSolution,
        solutionWalkthrough: q.solutionWalkthrough,
      });
    }

    const prevAttempt = nextQuestionHistory[q.id];
    nextQuestionHistory[q.id] = {
      questionId: q.id,
      topicId: session.topicId,
      conceptTag: q.conceptTag,
      type: q.type,
      difficulty: q.difficulty,
      attempts: (prevAttempt?.attempts ?? 0) + 1,
      correctCount: (prevAttempt?.correctCount ?? 0) + (isCorrect ? 1 : 0),
      lastCorrect: isCorrect,
      lastAttemptedAt: completedAt,
    };
  }

  const totalQuestions = Math.max(1, session.questionIds.length);
  const percentage = Math.round((score / totalQuestions) * 100);
  const weakConcepts = Array.from(weakConceptSet);

  const summary: PracticeSessionSummary = {
    sessionId: session.sessionId,
    topicId: session.topicId,
    completedAt,
    durationSeconds,
    score,
    totalQuestions: session.questionIds.length,
    percentage,
    questionIds: session.questionIds,
    missedQuestionIds,
    weakConcepts,
    accuracyByType,
  };

  const today = toLocalDateKey(now);
  const nextActiveDays = progress.activeDays.includes(today)
    ? progress.activeDays
    : [...progress.activeDays, today];

  const prevTopicRecord = progress.topicProgress[session.topicId] ?? {
    topicId: session.topicId,
    status: 'explored' as const,
    bookmarked: false,
    needsRevision: false,
    exploredAt: completedAt,
    understoodAt: null,
    lastVisitedAt: completedAt,
    lastReviewedAt: null,
    revisionCount: 0,
  };

  const prevSchedule = progress.revisionSchedule[session.topicId];
  const nextSchedule = computeNextSpacedSchedule(
    session.topicId,
    prevSchedule,
    percentage,
    weakConcepts,
    now
  );

  const shouldFlagRevision = percentage < 80;
  const nextStatus =
    percentage >= 80
      ? ('understood' as const)
      : prevTopicRecord.status === 'understood'
        ? ('understood' as const)
        : ('practised' as const);

  const updatedProgress = {
    ...progress,
    activeDays: nextActiveDays,
    practiceSessions: [summary, ...progress.practiceSessions].slice(0, 100),
    questionHistory: nextQuestionHistory,
    mistakesLog: nextMistakesLog,
    questionReviewQueue: nextQuestionReviewQueue,
    topicProgress: {
      ...progress.topicProgress,
      [session.topicId]: {
        ...prevTopicRecord,
        status: nextStatus,
        exploredAt: prevTopicRecord.exploredAt ?? completedAt,
        understoodAt:
          nextStatus === 'understood'
            ? prevTopicRecord.understoodAt ?? completedAt
            : prevTopicRecord.understoodAt,
        lastVisitedAt: completedAt,
        lastReviewedAt: completedAt,
        needsRevision: shouldFlagRevision
          ? true
          : prevTopicRecord.needsRevision && percentage >= 80
            ? false
            : prevTopicRecord.needsRevision,
      },
    },
    revisionSchedule: {
      ...progress.revisionSchedule,
      [session.topicId]: nextSchedule,
    },
  };

  session.completed = true;
  await Promise.all([
    fileProgressRepository.savePracticeSession(session),
    fileProgressRepository.saveProgress(params.ownerId, updatedProgress),
  ]);

  const relatedTopics = bundle.guide.relatedTopicIds
    .map((id) => getTopicById(id))
    .filter((t): t is NonNullable<typeof t> => Boolean(t))
    .slice(0, 3)
    .map((t) => ({
      id: t.id,
      title: t.title,
      href: getTopicHref(t),
    }));

  return {
    ok: true,
    report: {
      sessionId: session.sessionId,
      topicId: session.topicId,
      score,
      totalQuestions: session.questionIds.length,
      percentage,
      durationSeconds,
      weakConcepts,
      accuracyByType,
      missedDetails,
      recommendedTopics: percentage < 80 ? relatedTopics : [],
    },
  };
}
