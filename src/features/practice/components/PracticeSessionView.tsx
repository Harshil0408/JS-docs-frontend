'use client';

import { useState } from 'react';
import Link from 'next/link';
import {
  ArrowLeft,
  ArrowRight,
  Award,
  CheckCircle2,
  Clock,
  Code2,
  History,
  Lightbulb,
  Play,
  RefreshCw,
  RotateCcw,
  Sparkles,
  Target,
  Terminal,
  XCircle,
} from 'lucide-react';
import { CodePlayground } from '@/components/shared/CodePlayground';
import { CopyableCodeBlock } from '@/components/shared/CopyableCodeBlock';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { getTopicById, getTopicHref } from '@/config/curriculum';
import type {
  PracticeQuestion,
  PracticeQuestionType,
  TopicContentBundle,
} from '@/content/types';
import {
  runCodeSnippetInWorker,
  type ChallengeEvaluationResult,
  type CodeSnippetRunResult,
} from '@/features/challenges/lib/challenge-evaluator';
import { evaluatePracticeCodeQuestion } from '@/features/practice/lib/practice-evaluator';
import { getSortedRecentIdsForTopic } from '@/features/practice/lib/practice-history-storage';
import {
  DEFAULT_QUESTION_DISTRIBUTION,
  evaluatePracticeSessionSummary,
  generatePracticeSession,
  type GeneratedPracticeSession,
  type PracticeQuestionResponse,
  type PracticeSessionEvaluation,
} from '@/features/practice/lib/session-generator';
import { useLearningStore } from '@/stores/useLearningStore';
import { cn } from '@/lib/utils/cn';

interface PracticeSessionViewProps {
  bundle: TopicContentBundle;
  topicTitle: string;
  preferredQuestionIds?: string[];
  onSessionCompleted?: (scorePct: number) => void;
}

const TYPE_LABELS: Record<PracticeQuestionType, string> = {
  mcq: 'Multiple Choice',
  scenario: 'Engineering Scenario',
  'predict-output': 'Predict Output',
  'find-bug': 'Find & Fix Bug',
  code: 'Write Code',
};

function difficultyVariant(diff: PracticeQuestion['difficulty']) {
  if (diff === 'beginner') return 'success';
  if (diff === 'intermediate') return 'warning';
  return 'info';
}

function formatDuration(seconds: number): string {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return mins > 0 ? `${mins}m ${secs}s` : `${secs}s`;
}

export function PracticeSessionView({
  bundle,
  topicTitle,
  preferredQuestionIds,
  onSessionCompleted,
}: PracticeSessionViewProps) {
  const practiceSessions = useLearningStore((s) => s.practiceSessions);
  const questionHistory = useLearningStore((s) => s.questionHistory);
  const recordPracticeSession = useLearningStore(
    (s) => s.recordPracticeSession
  );

  const [phase, setPhase] = useState<'idle' | 'active' | 'results'>('idle');
  const [session, setSession] = useState<GeneratedPracticeSession | null>(null);
  const [startedAtMs, setStartedAtMs] = useState<number>(0);
  const [currentIndex, setCurrentIndex] = useState<number>(0);

  // Per-question draft & submission state keyed by questionId
  const [selectedOptions, setSelectedOptions] = useState<Record<string, number>>(
    {}
  );
  const [draftCodeMap, setDraftCodeMap] = useState<Record<string, string>>({});
  const [codeEvalMap, setCodeEvalMap] = useState<
    Record<string, ChallengeEvaluationResult>
  >({});
  const [snippetPreviewMap, setSnippetPreviewMap] = useState<
    Record<string, CodeSnippetRunResult>
  >({});
  const [runningSnippet, setRunningSnippet] = useState<boolean>(false);
  const [revealedHintsMap, setRevealedHintsMap] = useState<
    Record<string, number>
  >({});
  const [responses, setResponses] = useState<
    Record<string, PracticeQuestionResponse>
  >({});
  const [runningCode, setRunningCode] = useState<boolean>(false);
  const [evaluation, setEvaluation] = useState<PracticeSessionEvaluation | null>(
    null
  );
  const [showAllReview, setShowAllReview] = useState<boolean>(false);

  const effectiveHistory = {
    questionHistory,
    sessions: practiceSessions,
  };
  const topicSessions = practiceSessions.filter(
    (s) => s.topicId === bundle.topicId
  );

  const startNewSession = () => {
    const recentIds = getSortedRecentIdsForTopic(
      effectiveHistory,
      bundle.topicId
    );
    const excludePreviousSession = session?.questions.map((q) => q.id) ?? [];
    const generated = generatePracticeSession(bundle, {
      sessionSize: 5,
      distribution: bundle.questionDistribution ?? DEFAULT_QUESTION_DISTRIBUTION,
      history: effectiveHistory,
      recentIds,
      excludeIds: excludePreviousSession,
      preferredQuestionIds,
    });

    setSession(generated);
    setStartedAtMs(Date.now());
    setCurrentIndex(0);
    setSelectedOptions({});
    setDraftCodeMap({});
    setCodeEvalMap({});
    setRevealedHintsMap({});
    setResponses({});
    setEvaluation(null);
    setShowAllReview(false);
    setPhase('active');
  };

  const activeQuestion = session?.questions[currentIndex];

  const isOptionQuestion = (
    q: PracticeQuestion
  ): q is Extract<
    PracticeQuestion,
    {
      options: [string, string, string, string];
      correctOptionIndex: 0 | 1 | 2 | 3;
    }
  > =>
    q.type === 'mcq' ||
    q.type === 'scenario' ||
    q.type === 'predict-output' ||
    (q.type === 'find-bug' && q.mode === 'diagnosis');

  const handleSubmitOptionAnswer = () => {
    if (!activeQuestion || !isOptionQuestion(activeQuestion)) return;
    const chosen = selectedOptions[activeQuestion.id];
    if (chosen === undefined) return;
    const isCorrect = chosen === activeQuestion.correctOptionIndex;
    setResponses((prev) => ({
      ...prev,
      [activeQuestion.id]: {
        questionId: activeQuestion.id,
        selectedOptionIndex: chosen,
        correct: isCorrect,
      },
    }));
  };

  const handleRunCodeQuestion = async () => {
    if (!activeQuestion) return;
    if (
      activeQuestion.type !== 'code' &&
      !(activeQuestion.type === 'find-bug' && activeQuestion.mode === 'code-fix')
    ) {
      return;
    }

    const code =
      draftCodeMap[activeQuestion.id] ??
      activeQuestion.starterCode ??
      activeQuestion.codeSnippet ??
      '';

    setRunningCode(true);
    const result = await evaluatePracticeCodeQuestion(activeQuestion, code);
    setRunningCode(false);

    setCodeEvalMap((prev) => ({
      ...prev,
      [activeQuestion.id]: result,
    }));
    setResponses((prev) => ({
      ...prev,
      [activeQuestion.id]: {
        questionId: activeQuestion.id,
        userCode: code,
        correct: result.allPassed,
      },
    }));
  };

  const handleRunSnippetPreview = async () => {
    if (!activeQuestion) return;
    if (
      activeQuestion.type !== 'code' &&
      !(activeQuestion.type === 'find-bug' && activeQuestion.mode === 'code-fix')
    ) {
      return;
    }

    const code =
      draftCodeMap[activeQuestion.id] ??
      activeQuestion.starterCode ??
      activeQuestion.codeSnippet ??
      '';
    const prelude =
      activeQuestion.type === 'code' ? activeQuestion.preludeCode : undefined;

    setRunningSnippet(true);
    const preview = await runCodeSnippetInWorker(code, prelude);
    setRunningSnippet(false);
    setSnippetPreviewMap((prev) => ({
      ...prev,
      [activeQuestion.id]: preview,
    }));
  };

  const handleFinishSession = () => {
    if (!session) return;
    const durationSeconds = Math.max(
      1,
      Math.round((Date.now() - startedAtMs) / 1000)
    );
    const summary = evaluatePracticeSessionSummary(
      session,
      responses,
      durationSeconds,
      bundle.guide.relatedTopicIds
    );

    recordPracticeSession({
      sessionId: session.sessionId,
      topicId: bundle.topicId,
      durationSeconds,
      outcomes: session.questions.map((q) => ({
        questionId: q.id,
        topicId: q.topicId,
        conceptTag: q.conceptTag,
        type: q.type,
        difficulty: q.difficulty,
        correct: Boolean(responses[q.id]?.correct),
      })),
    });

    setEvaluation(summary);
    setPhase('results');
    onSessionCompleted?.(summary.percentage);
  };

  const distributionEntries = Object.entries(
    bundle.questionDistribution ?? DEFAULT_QUESTION_DISTRIBUTION
  ).filter(([, count]) => (count ?? 0) > 0) as Array<
    [PracticeQuestionType, number]
  >;

  if (phase === 'idle') {
    const attemptedCount = Object.values(
      effectiveHistory.questionHistory
    ).filter((h) => h.topicId === bundle.topicId).length;

    return (
      <section className="min-w-0 overflow-hidden rounded-md border border-border bg-surface p-4 sm:p-5 space-y-5">
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-border pb-4">
          <div className="min-w-0 space-y-1.5">
            <div className="flex items-center gap-2">
              <Sparkles className="h-4 w-4 shrink-0 text-accent" />
              <h2 className="break-words text-base font-semibold text-foreground">
                Randomized Practice Session — {topicTitle}
              </h2>
            </div>
            <p className="max-w-2xl break-words text-xs leading-relaxed text-muted-foreground">
              Each session draws 5 unique questions across formats and difficulty levels,
              prioritizing unseen questions from the {bundle.questions.length}-question bank
              so you build real recall instead of memorizing a single quiz.
            </p>
          </div>

          <Button type="button" size="sm" onClick={startNewSession}>
            <Play className="h-3.5 w-3.5" />
            <span>Start 5-Question Session</span>
          </Button>
        </div>

        {/* Distribution & Bank Stats */}
        <div className="grid gap-3 sm:grid-cols-3">
          <div className="rounded-sm border border-border bg-surface-subtle/40 p-3 space-y-1">
            <span className="text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
              Question Bank
            </span>
            <p className="text-sm font-semibold text-foreground">
              {bundle.questions.length} verified questions
            </p>
            <p className="text-[11px] text-muted-foreground">
              {attemptedCount} explored so far
            </p>
          </div>

          <div className="rounded-sm border border-border bg-surface-subtle/40 p-3 space-y-1.5">
            <span className="text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
              5-Question Mix
            </span>
            <div className="flex flex-wrap gap-1.5">
              {distributionEntries.map(([qType, count]) => (
                <Badge key={qType} variant="outline" className="text-[10px]">
                  {count}× {TYPE_LABELS[qType]}
                </Badge>
              ))}
            </div>
          </div>

          <div className="rounded-sm border border-border bg-surface-subtle/40 p-3 space-y-1">
            <span className="text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
              Recent Accuracy
            </span>
            {topicSessions[0] ? (
              <>
                <p className="text-sm font-semibold text-foreground">
                  Last score: {topicSessions[0].score}/
                  {topicSessions[0].totalQuestions} ({topicSessions[0].percentage}%)
                </p>
                <p className="text-[11px] text-muted-foreground">
                  {topicSessions.length}{' '}
                  {topicSessions.length === 1 ? 'session' : 'sessions'} completed
                </p>
              </>
            ) : (
              <p className="text-xs text-muted-foreground">
                No completed sessions on this topic yet.
              </p>
            )}
          </div>
        </div>

        {/* Recent Session History */}
        {topicSessions.length > 0 ? (
          <div className="space-y-2">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-foreground">
              <History className="h-3.5 w-3.5 text-accent" />
              <span>Recent Sessions</span>
            </div>
            <div className="grid gap-2 sm:grid-cols-3">
              {topicSessions.slice(0, 3).map((rec) => (
                <div
                  key={rec.sessionId}
                  className="rounded-sm border border-border bg-surface-subtle/30 p-2.5 text-xs space-y-1"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-foreground">
                      {rec.score}/{rec.totalQuestions} ({rec.percentage}%)
                    </span>
                    <span className="font-mono text-[11px] text-muted-foreground">
                      {formatDuration(rec.durationSeconds)}
                    </span>
                  </div>
                  {rec.weakConcepts.length > 0 ? (
                    <p className="truncate text-[11px] text-amber-600 dark:text-amber-400">
                      Review: {rec.weakConcepts.join(', ')}
                    </p>
                  ) : (
                    <p className="text-[11px] text-emerald-600 dark:text-emerald-400">
                      All concepts solid
                    </p>
                  )}
                </div>
              ))}
            </div>
          </div>
        ) : null}
      </section>
    );
  }

  if (phase === 'results' && evaluation && session) {
    const questionsToReview = showAllReview
      ? session.questions.map((q) => ({
          question: q,
          response: responses[q.id] ?? { questionId: q.id, correct: false },
        }))
      : evaluation.missedQuestions;

    return (
      <section className="rounded-md border border-border bg-surface p-5 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border pb-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <Award className="h-5 w-5 text-accent" />
              <h2 className="text-base font-semibold text-foreground">
                Practice Session Results — {topicTitle}
              </h2>
            </div>
            <p className="text-xs text-muted-foreground">
              Completed in {formatDuration(evaluation.durationSeconds)} · Results saved
              to your practice history.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={() => setPhase('idle')}
            >
              Session Overview
            </Button>
            <Button type="button" size="sm" onClick={startNewSession}>
              <RefreshCw className="h-3.5 w-3.5" />
              <span>Retry With 5 New Questions</span>
            </Button>
          </div>
        </div>

        {/* Score Banner & Accuracy Grid */}
        <div className="grid gap-3 md:grid-cols-3">
          <div className="rounded-md border border-border bg-surface-subtle/40 p-4 space-y-2">
            <span className="text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
              Session Score
            </span>
            <div className="flex items-baseline gap-2">
              <span className="text-2xl font-bold text-foreground">
                {evaluation.score}/{evaluation.totalQuestions}
              </span>
              <Badge
                variant={
                  evaluation.percentage >= 80
                    ? 'success'
                    : evaluation.percentage >= 60
                      ? 'warning'
                      : 'danger'
                }
              >
                {evaluation.percentage}%
              </Badge>
            </div>
            <div className="h-1.5 w-full overflow-hidden rounded-full bg-border">
              <div
                className="h-full rounded-full bg-accent transition-all"
                style={{ width: `${evaluation.percentage}%` }}
              />
            </div>
          </div>

          <div className="rounded-md border border-border bg-surface-subtle/40 p-4 space-y-2">
            <span className="text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
              Accuracy by Question Type
            </span>
            <div className="space-y-1.5">
              {(
                Object.entries(evaluation.accuracyByType) as Array<
                  [PracticeQuestionType, { correct: number; total: number }]
                >
              ).map(([qType, stats]) => (
                <div
                  key={qType}
                  className="flex items-center justify-between text-xs"
                >
                  <span className="text-muted-foreground">
                    {TYPE_LABELS[qType]}
                  </span>
                  <span className="font-mono font-medium text-foreground">
                    {stats.correct}/{stats.total}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-md border border-border bg-surface-subtle/40 p-4 space-y-2">
            <span className="text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
              Concepts to Strengthen
            </span>
            {evaluation.weakConcepts.length > 0 ? (
              <div className="flex flex-wrap gap-1.5">
                {evaluation.weakConcepts.map((tag) => (
                  <Badge key={tag} variant="warning">
                    {tag}
                  </Badge>
                ))}
              </div>
            ) : (
              <p className="text-xs text-emerald-600 dark:text-emerald-400">
                Clean sweep — no missed concepts in this round.
              </p>
            )}

            {evaluation.recommendedTopicIds.length > 0 ? (
              <div className="pt-1 space-y-1">
                <p className="text-[11px] font-medium text-muted-foreground">
                  Recommended revision:
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {evaluation.recommendedTopicIds.map((relId) => {
                    const rel = getTopicById(relId);
                    if (!rel) return null;
                    return (
                      <Link
                        key={rel.id}
                        href={getTopicHref(rel)}
                        className="text-[11px] font-medium text-accent hover:underline"
                      >
                        {rel.title} →
                      </Link>
                    );
                  })}
                </div>
              </div>
            ) : null}
          </div>
        </div>

        {/* Review Breakdown */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              {showAllReview
                ? `All ${session.questions.length} Questions`
                : `Missed Questions (${evaluation.missedQuestions.length})`}
            </h3>
            <Button
              type="button"
              size="sm"
              variant="ghost"
              onClick={() => setShowAllReview((v) => !v)}
            >
              {showAllReview ? 'Show Missed Only' : 'Review All 5 Questions'}
            </Button>
          </div>

          {questionsToReview.length === 0 ? (
            <div className="rounded-md border border-emerald-500/30 bg-emerald-500/5 p-4 text-xs text-foreground">
              You answered every question in this session correctly. Click{' '}
              <strong>Retry With 5 New Questions</strong> to test deeper edge cases.
            </div>
          ) : (
            <div className="space-y-3">
              {questionsToReview.map(({ question, response }) => (
                <div
                  key={question.id}
                  className={cn(
                    'rounded-md border p-4 space-y-2.5 text-xs',
                    response.correct
                      ? 'border-emerald-500/30 bg-emerald-500/5'
                      : 'border-rose-500/30 bg-rose-500/5'
                  )}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      {response.correct ? (
                        <CheckCircle2 className="h-4 w-4 text-emerald-500" />
                      ) : (
                        <XCircle className="h-4 w-4 text-rose-500" />
                      )}
                      <span className="font-semibold text-foreground">
                        {question.conceptTag}
                      </span>
                      <Badge variant="outline">{TYPE_LABELS[question.type]}</Badge>
                    </div>
                    <Badge variant={difficultyVariant(question.difficulty)}>
                      {question.difficulty}
                    </Badge>
                  </div>

                  <p className="text-foreground leading-relaxed">{question.prompt}</p>

                  {question.codeSnippet ? (
                    <CopyableCodeBlock code={question.codeSnippet} />
                  ) : null}

                  {isOptionQuestion(question) ? (
                    <div className="space-y-1.5 rounded-sm border border-border bg-surface p-3">
                      <p className="text-[11px] text-muted-foreground">
                        Correct Answer:{' '}
                        <strong className="text-foreground">
                          {String.fromCharCode(65 + question.correctOptionIndex)}.{' '}
                          {question.options[question.correctOptionIndex]}
                        </strong>
                      </p>
                      {response.selectedOptionIndex !== undefined &&
                      response.selectedOptionIndex !== question.correctOptionIndex ? (
                        <p className="text-[11px] text-rose-600 dark:text-rose-400">
                          Your Choice:{' '}
                          {String.fromCharCode(65 + response.selectedOptionIndex)}.{' '}
                          {question.options[response.selectedOptionIndex]}
                        </p>
                      ) : null}
                      {question.optionExplanations ? (
                        <p className="text-[11px] text-muted-foreground">
                          {
                            question.optionExplanations[
                              question.correctOptionIndex
                            ]
                          }
                        </p>
                      ) : null}
                    </div>
                  ) : null}

                  <p className="text-muted-foreground leading-relaxed">
                    <strong className="text-foreground">Why: </strong>
                    {question.explanation}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>
    );
  }

  // Active 1-of-5 session
  if (!session || !activeQuestion) return null;

  const answeredCount = session.questions.filter(
    (q) => responses[q.id] !== undefined
  ).length;
  const currentResponse = responses[activeQuestion.id];
  const hintsShown = revealedHintsMap[activeQuestion.id] ?? 0;
  const codeEval = codeEvalMap[activeQuestion.id];
  const snippetPreview = snippetPreviewMap[activeQuestion.id];

  return (
    <section className="min-w-0 overflow-hidden rounded-md border border-border bg-surface p-4 sm:p-5 space-y-4">
      {/* Top Progress Bar & Stepper */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border pb-3">
        <div className="flex items-center gap-2">
          <Target className="h-4 w-4 text-accent" />
          <span className="text-xs font-semibold text-foreground">
            Question {currentIndex + 1} of {session.questions.length}
          </span>
          <span className="text-[11px] text-muted-foreground">
            ({answeredCount}/{session.questions.length} checked)
          </span>
        </div>

        <div className="flex items-center gap-1.5">
          {session.questions.map((q, idx) => {
            const resp = responses[q.id];
            const isCurrent = idx === currentIndex;
            return (
              <button
                key={q.id}
                type="button"
                onClick={() => setCurrentIndex(idx)}
                className={cn(
                  'flex h-7 w-7 items-center justify-center rounded-sm border text-xs font-mono transition-colors cursor-pointer',
                  isCurrent
                    ? 'border-accent bg-accent text-accent-foreground font-semibold'
                    : resp?.correct
                      ? 'border-emerald-500/40 bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                      : resp && !resp.correct
                        ? 'border-rose-500/40 bg-rose-500/15 text-rose-700 dark:text-rose-300'
                        : 'border-border bg-surface-subtle/50 text-muted-foreground hover:text-foreground'
                )}
                aria-label={`Question ${idx + 1}`}
              >
                {idx + 1}
              </button>
            );
          })}
        </div>
      </div>

      {/* Question Metadata + Prompt */}
      <div className="space-y-3">
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant="accent">{TYPE_LABELS[activeQuestion.type]}</Badge>
          <Badge
            variant={difficultyVariant(activeQuestion.difficulty)}
            className="capitalize"
          >
            {activeQuestion.difficulty}
          </Badge>
          <Badge variant="outline">{activeQuestion.conceptTag}</Badge>
          <span className="ml-auto inline-flex items-center gap-1 text-[11px] text-muted-foreground">
            <Clock className="h-3 w-3" />
            <span>{activeQuestion.learningObjective}</span>
          </span>
        </div>

        <p className="text-sm font-medium leading-relaxed text-foreground">
          {activeQuestion.prompt}
        </p>

        {activeQuestion.codeSnippet &&
        activeQuestion.type !== 'code' &&
        !(
          activeQuestion.type === 'find-bug' &&
          activeQuestion.mode === 'code-fix'
        ) ? (
          <CopyableCodeBlock code={activeQuestion.codeSnippet} />
        ) : null}

        {/* Option-based Questions: MCQ / Scenario / Predict Output / Find-Bug Diagnosis */}
        {isOptionQuestion(activeQuestion) ? (
          <div className="space-y-3">
            <div className="space-y-2">
              {activeQuestion.options.map((opt, idx) => {
                const selected = selectedOptions[activeQuestion.id] === idx;
                const submitted = currentResponse !== undefined;
                const isCorrectOpt = idx === activeQuestion.correctOptionIndex;
                const chosenWrong =
                  submitted &&
                  currentResponse.selectedOptionIndex === idx &&
                  !isCorrectOpt;

                return (
                  <button
                    key={`${activeQuestion.id}-opt-${idx}`}
                    type="button"
                    disabled={submitted}
                    onClick={() =>
                      setSelectedOptions((prev) => ({
                        ...prev,
                        [activeQuestion.id]: idx,
                      }))
                    }
                    className={cn(
                      'flex w-full items-start gap-2.5 rounded-sm border px-3 py-2.5 text-left text-xs transition-colors',
                      submitted ? 'cursor-default' : 'cursor-pointer',
                      submitted && isCorrectOpt
                        ? 'border-emerald-500/60 bg-emerald-500/10 text-foreground'
                        : chosenWrong
                          ? 'border-rose-500/60 bg-rose-500/10 text-foreground'
                          : selected
                            ? 'border-accent bg-accent/10 text-foreground'
                            : 'border-border bg-surface-subtle/40 text-muted-foreground hover:bg-surface-subtle hover:text-foreground'
                    )}
                  >
                    <span
                      className={cn(
                        'mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full border font-mono text-[10px]',
                        submitted && isCorrectOpt
                          ? 'border-emerald-500 bg-emerald-500 text-white'
                          : chosenWrong
                            ? 'border-rose-500 bg-rose-500 text-white'
                            : selected
                              ? 'border-accent bg-accent text-accent-foreground'
                              : 'border-border'
                      )}
                    >
                      {String.fromCharCode(65 + idx)}
                    </span>
                    <div className="space-y-1 flex-1">
                      <span className="font-mono text-foreground">{opt}</span>
                      {submitted && activeQuestion.optionExplanations ? (
                        <p className="text-[11px] text-muted-foreground leading-relaxed">
                          {activeQuestion.optionExplanations[idx]}
                        </p>
                      ) : null}
                    </div>
                  </button>
                );
              })}
            </div>

            {currentResponse === undefined ? (
              <Button
                type="button"
                size="sm"
                disabled={selectedOptions[activeQuestion.id] === undefined}
                onClick={handleSubmitOptionAnswer}
              >
                Check Answer
              </Button>
            ) : (
              <div
                className={cn(
                  'rounded-sm border p-3.5 space-y-2 text-xs',
                  currentResponse.correct
                    ? 'border-emerald-500/40 bg-emerald-500/10 text-foreground'
                    : 'border-rose-500/40 bg-rose-500/10 text-foreground'
                )}
              >
                <div className="flex items-center gap-1.5 font-semibold">
                  {currentResponse.correct ? (
                    <>
                      <CheckCircle2 className="h-4 w-4 text-emerald-500" />
                      <span>Correct</span>
                    </>
                  ) : (
                    <>
                      <XCircle className="h-4 w-4 text-rose-500" />
                      <span>Not quite right</span>
                    </>
                  )}
                </div>
                <p className="leading-relaxed text-foreground">
                  {activeQuestion.explanation}
                </p>

                {activeQuestion.type === 'predict-output' &&
                activeQuestion.executionSequence.length > 0 ? (
                  <div className="pt-1 space-y-1 border-t border-border/60">
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                      Execution Sequence
                    </p>
                    <ol className="list-decimal list-inside space-y-0.5 text-[11px] text-muted-foreground">
                      {activeQuestion.executionSequence.map((step, i) => (
                        <li key={`${activeQuestion.id}-seq-${i}`}>{step}</li>
                      ))}
                    </ol>
                  </div>
                ) : null}
              </div>
            )}
          </div>
        ) : (
          /* Code / Code-Fix Questions */
          <div className="space-y-3">
            {activeQuestion.type === 'code' ? (
              <div className="grid gap-3 md:grid-cols-2">
                <div className="rounded-sm border border-border bg-surface-subtle/35 p-3 space-y-1.5">
                  <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                    <Code2 className="h-3.5 w-3.5 text-accent" />
                    <span>Requirements</span>
                  </div>
                  <ul className="list-disc list-inside space-y-1 text-xs text-foreground">
                    {activeQuestion.requirements.map((req, i) => (
                      <li key={`req-${i}`}>{req}</li>
                    ))}
                  </ul>
                </div>

                <div className="rounded-sm border border-border bg-surface-subtle/35 p-3 space-y-1.5">
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                    Examples
                  </span>
                  <div className="space-y-1.5">
                    {activeQuestion.examples.map((ex, i) => (
                      <div
                        key={`ex-${i}`}
                        className="rounded-sm border border-border bg-surface p-2 font-mono text-[11px]"
                      >
                        <div>
                          <span className="text-muted-foreground">In: </span>
                          <span className="text-foreground">{ex.input}</span>
                        </div>
                        <div>
                          <span className="text-muted-foreground">Out: </span>
                          <span className="text-accent">{ex.output}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            ) : (
              <CopyableCodeBlock
                code={activeQuestion.codeSnippet}
                label="Buggy code to fix"
              />
            )}

            <CodePlayground
              code={
                draftCodeMap[activeQuestion.id] ??
                (activeQuestion.type === 'code'
                  ? activeQuestion.starterCode
                  : (activeQuestion.starterCode ?? activeQuestion.codeSnippet))
              }
              onChange={(next) =>
                setDraftCodeMap((prev) => ({
                  ...prev,
                  [activeQuestion.id]: next,
                }))
              }
              onReset={() =>
                setDraftCodeMap((prev) => ({
                  ...prev,
                  [activeQuestion.id]:
                    activeQuestion.type === 'code'
                      ? activeQuestion.starterCode
                      : (activeQuestion.starterCode ??
                        activeQuestion.codeSnippet),
                }))
              }
              height="220px"
              label="practice-solution.js"
              headerActions={
                <div className="flex items-center gap-1.5">
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={() => void handleRunSnippetPreview()}
                    disabled={runningSnippet || runningCode}
                    className="h-6 px-2.5 text-[11px]"
                  >
                    <Terminal className="h-3 w-3" />
                    <span>{runningSnippet ? 'Running…' : 'Run Code'}</span>
                  </Button>
                  <Button
                    type="button"
                    size="sm"
                    onClick={() => void handleRunCodeQuestion()}
                    disabled={runningCode || runningSnippet}
                    className="h-6 px-2.5 text-[11px]"
                  >
                    <Play className="h-3 w-3" />
                    <span>{runningCode ? 'Testing…' : 'Submit & Test'}</span>
                  </Button>
                </div>
              }
            />

            {snippetPreview ? (
              <div className="rounded-sm border border-border bg-surface-subtle/40 p-3 space-y-1.5 text-xs">
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-foreground">
                    Console Preview
                  </span>
                  <span className="font-mono text-[11px] text-muted-foreground">
                    {snippetPreview.durationMs}ms
                  </span>
                </div>
                {snippetPreview.error ? (
                  <div className="rounded-sm border border-rose-500/40 bg-rose-500/10 p-2 font-mono text-[11px] text-rose-700 dark:text-rose-300">
                    {snippetPreview.error}
                  </div>
                ) : snippetPreview.logs.length > 0 ? (
                  <div className="rounded-sm border border-border bg-surface p-2 font-mono text-[11px]">
                    {snippetPreview.logs.map((l, idx) => (
                      <div key={`pv-${idx}`}>{l}</div>
                    ))}
                  </div>
                ) : (
                  <p className="text-[11px] text-muted-foreground">
                    Executed cleanly without `console.log` output. Click{' '}
                    <strong>Submit &amp; Test</strong> to run assertions.
                  </p>
                )}
              </div>
            ) : null}

            {codeEval ? (
              <div className="rounded-sm border border-border bg-surface-subtle/40 p-3 space-y-2 text-xs">
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-foreground">
                    {codeEval.allPassed
                      ? 'All Automated Checks Passed'
                      : 'Some Checks Failed'}
                  </span>
                  <span className="font-mono text-[11px] text-muted-foreground">
                    {codeEval.durationMs}ms
                  </span>
                </div>

                {codeEval.runtimeError ? (
                  <div className="rounded-sm border border-rose-500/40 bg-rose-500/10 p-2 font-mono text-[11px] text-rose-700 dark:text-rose-300">
                    {codeEval.runtimeError}
                  </div>
                ) : null}

                <ul className="space-y-1">
                  {codeEval.results.map((r) => (
                    <li
                      key={r.id}
                      className="space-y-1.5 rounded-sm border border-border bg-surface px-2.5 py-2"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          {r.passed ? (
                            <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500 shrink-0" />
                          ) : (
                            <XCircle className="h-3.5 w-3.5 text-rose-500 shrink-0" />
                          )}
                          <div>
                            <p className="text-foreground">{r.description}</p>
                            {r.error && !(r.expected && r.actual) ? (
                              <p className="font-mono text-[11px] text-rose-600 dark:text-rose-400">
                                {r.error}
                              </p>
                            ) : null}
                          </div>
                        </div>
                        <Badge variant={r.passed ? 'success' : 'danger'}>
                          {r.passed ? 'PASS' : 'FAIL'}
                        </Badge>
                      </div>

                      {!r.passed && r.expected !== undefined && r.actual !== undefined ? (
                        <div className="grid gap-1.5 rounded-sm border border-rose-500/20 bg-surface-subtle/50 p-2 font-mono text-[11px] sm:grid-cols-2">
                          <div>
                            <span className="block text-[10px] font-sans uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
                              Expected
                            </span>
                            <code className="break-all text-foreground">{r.expected}</code>
                          </div>
                          <div>
                            <span className="block text-[10px] font-sans uppercase tracking-wider text-rose-600 dark:text-rose-400">
                              Actual
                            </span>
                            <code className="break-all text-foreground">{r.actual}</code>
                          </div>
                        </div>
                      ) : null}
                    </li>
                  ))}
                </ul>

                {codeEval.logs.length > 0 ? (
                  <div className="rounded-sm border border-border bg-surface p-2 font-mono text-[11px]">
                    <div className="mb-1 flex items-center gap-1 text-muted-foreground">
                      <Terminal className="h-3 w-3" />
                      <span>Console Output</span>
                    </div>
                    {codeEval.logs.map((line, i) => (
                      <div key={`log-${i}`}>{line}</div>
                    ))}
                  </div>
                ) : null}

                {codeEval.allPassed ? (
                  <p className="text-muted-foreground pt-1 border-t border-border">
                    <strong className="text-foreground">Takeaway: </strong>
                    {activeQuestion.explanation}
                  </p>
                ) : null}
              </div>
            ) : null}
          </div>
        )}

        {/* Progressive Hints */}
        {activeQuestion.hints.length > 0 ? (
          <div className="rounded-sm border border-border bg-surface-subtle/35 p-3 space-y-2">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-foreground">
                <Lightbulb className="h-3.5 w-3.5 text-amber-500" />
                <span>
                  Hints ({hintsShown}/{activeQuestion.hints.length})
                </span>
              </div>
              {hintsShown < activeQuestion.hints.length ? (
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={() =>
                    setRevealedHintsMap((prev) => ({
                      ...prev,
                      [activeQuestion.id]: hintsShown + 1,
                    }))
                  }
                >
                  Reveal Next Hint
                </Button>
              ) : null}
            </div>

            {hintsShown > 0 ? (
              <ul className="space-y-1 text-xs text-muted-foreground">
                {activeQuestion.hints.slice(0, hintsShown).map((hint, i) => (
                  <li key={`${activeQuestion.id}-hint-${i}`}>
                    <strong className="text-foreground">Hint {i + 1}:</strong>{' '}
                    {hint}
                  </li>
                ))}
              </ul>
            ) : null}
          </div>
        ) : null}
      </div>

      {/* Footer Navigation */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border pt-3">
        <div className="flex items-center gap-2">
          <Button
            type="button"
            size="sm"
            variant="outline"
            disabled={currentIndex === 0}
            onClick={() => setCurrentIndex((i) => Math.max(0, i - 1))}
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Previous</span>
          </Button>
          <Button
            type="button"
            size="sm"
            variant="ghost"
            onClick={() => setPhase('idle')}
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Exit</span>
          </Button>
        </div>

        <div className="flex items-center gap-2">
          {currentIndex < session.questions.length - 1 ? (
            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={() =>
                setCurrentIndex((i) =>
                  Math.min(session.questions.length - 1, i + 1)
                )
              }
            >
              <span>Next Question</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Button>
          ) : null}

          <Button
            type="button"
            size="sm"
            onClick={handleFinishSession}
            variant={
              answeredCount === session.questions.length ? 'default' : 'secondary'
            }
          >
            <span>
              {answeredCount === session.questions.length
                ? 'Finish & View Results'
                : `Finish Early (${answeredCount}/${session.questions.length})`}
            </span>
          </Button>
        </div>
      </div>
    </section>
  );
}
