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
} from '@/features/practice/lib/session-generator';
import { computeNextSpacedSchedule } from '@/features/revision/lib/revision-scheduler';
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
 * Strips private grading fields (correctOptionIndex, optionExplanations, explanation,
 * executionSequence) so answer keys never leave the server before submission.
 */
export function sanitizePracticeQuestionForClient(
  q: PracticeQuestion
): SanitizedPracticeQuestion {
  const base: SanitizedPracticeQuestion = {
    id: q.id,
    topicId: q.topicId,
    type: q.type,
    difficulty: q.difficulty,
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
      base.starterCode = q.starterCode;
      base.testCases = q.testCases;
    }
  } else if (q.type === 'code') {
    base.requirements = q.requirements;
    base.examples = q.examples;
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
}): Promise<{
  sessionId: string;
  topicId: string;
  questions: SanitizedPracticeQuestion[];
} | null> {
  const bundle = getServerTopicContentBundle(params.topicId);
  if (!bundle) return null;

  const progress = await fileProgressRepository.loadProgress(params.ownerId);
  const recentIds = Object.values(progress.questionHistory)
    .filter((entry) => entry.topicId === params.topicId)
    .sort((a, b) => b.lastAttemptedAt.localeCompare(a.lastAttemptedAt))
    .map((entry) => entry.questionId);

  const generated = generatePracticeSession(bundle, {
    sessionSize: 5,
    distribution:
      bundle.questionDistribution ?? DEFAULT_QUESTION_DISTRIBUTION,
    recentIds,
    excludeIds: params.excludeIds,
    preferredQuestionIds: params.preferredQuestionIds,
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
    questions: generated.questions.map(sanitizePracticeQuestionForClient),
  };
}

export async function checkServerPracticeAnswer(params: {
  ownerId: string;
  sessionId: string;
  questionId: string;
  selectedOptionIndex?: number;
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
  const question = bundle?.questions.find((q) => q.id === params.questionId);
  if (!question) {
    return { ok: false, status: 404, error: 'Question definition missing.' };
  }

  let correct = false;
  const feedback: GradedPracticeQuestionFeedback = {
    questionId: question.id,
    correct: false,
    explanation: question.explanation,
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
  } else {
    // Code & code-fix questions execute safely in client Web Worker sandbox (never inside Node main thread);
    // server records verified outcome and unlocks protected explanation post-check.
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
    } else {
      missedQuestionIds.push(q.id);
      weakConceptSet.add(q.conceptTag);
      missedDetails.push({
        questionId: q.id,
        prompt: q.prompt,
        conceptTag: q.conceptTag,
        type: q.type,
        difficulty: q.difficulty,
        codeSnippet: q.codeSnippet,
        userOptionIndex: checked?.selectedOptionIndex,
        correctOptionIndex:
          'correctOptionIndex' in q ? q.correctOptionIndex : undefined,
        options: 'options' in q ? q.options : undefined,
        explanation: q.explanation,
        optionExplanations:
          'optionExplanations' in q ? q.optionExplanations : undefined,
      });
    }

    const prevEntry = nextQuestionHistory[q.id];
    nextQuestionHistory[q.id] = {
      questionId: q.id,
      topicId: q.topicId,
      conceptTag: q.conceptTag,
      type: q.type,
      difficulty: q.difficulty,
      attempts: (prevEntry?.attempts ?? 0) + 1,
      correctCount: (prevEntry?.correctCount ?? 0) + (isCorrect ? 1 : 0),
      lastCorrect: isCorrect,
      lastAttemptedAt: completedAt,
    };
  }

  const totalQuestions = Math.max(1, session.questionIds.length);
  const percentage = Math.round((score / totalQuestions) * 100);
  const weakConcepts = Array.from(weakConceptSet);

  const summaryRecord: PracticeSessionSummary = {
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

  if (!session.completed) {
    const existingTopic = progress.topicProgress[session.topicId] ?? {
      topicId: session.topicId,
      status: 'not_started' as const,
      bookmarked: false,
      needsRevision: false,
      exploredAt: null,
      understoodAt: null,
      lastVisitedAt: null,
      lastReviewedAt: null,
      revisionCount: 0,
    };

    const todayKey = toLocalDateKey(now);
    const activeDays = progress.activeDays.includes(todayKey)
      ? progress.activeDays
      : [...progress.activeDays, todayKey];

    await fileProgressRepository.saveProgress(params.ownerId, {
      ...progress,
      topicProgress: {
        ...progress.topicProgress,
        [session.topicId]: {
          ...existingTopic,
          status:
            existingTopic.status === 'not_started'
              ? 'explored'
              : existingTopic.status,
          exploredAt: existingTopic.exploredAt ?? completedAt,
          lastVisitedAt: completedAt,
        },
      },
      practiceSessions: [summaryRecord, ...progress.practiceSessions].slice(
        0,
        150
      ),
      questionHistory: nextQuestionHistory,
      revisionSchedule: {
        ...progress.revisionSchedule,
        [session.topicId]: computeNextSpacedSchedule(
          session.topicId,
          progress.revisionSchedule[session.topicId],
          percentage,
          weakConcepts,
          now
        ),
      },
      activeDays,
    });

    session.completed = true;
    await fileProgressRepository.savePracticeSession(session);
  }

  const recommendedTopics =
    percentage < 80
      ? bundle.guide.relatedTopicIds
          .slice(0, 3)
          .map((id) => getTopicById(id))
          .filter((t): t is NonNullable<typeof t> => Boolean(t))
          .map((t) => ({
            id: t.id,
            title: t.title,
            href: getTopicHref(t),
          }))
      : [];

  return {
    ok: true,
    report: {
      sessionId: session.sessionId,
      topicId: session.topicId,
      score,
      totalQuestions: session.questionIds.length,
      percentage,
      durationSeconds,
      accuracyByType,
      weakConcepts,
      missedDetails,
      recommendedTopics,
    },
  };
}
