'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  AlertCircle,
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
import { CopyCodeButton } from '@/components/shared/CopyCodeButton';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { AppTooltip } from '@/features/tooltips';
import type {
  GradedPracticeQuestionFeedback,
  PracticeQuestionType,
  QuestionDistributionConfig,
  SanitizedPracticeQuestion,
} from '@/content/types';
import {
  runCodeSnippetInWorker,
  type ChallengeEvaluationResult,
  type CodeSnippetRunResult,
} from '@/features/challenges/lib/challenge-evaluator';
import { evaluatePracticeCodeQuestion } from '@/features/practice/lib/practice-evaluator';
import {
  DEFAULT_QUESTION_DISTRIBUTION,
  type RequestedPracticeLevel,
} from '@/features/practice/lib/session-generator';
import { explainJsErrorForBeginner } from '@/lib/errors/explain-js-error';
import { useLearningStore } from '@/stores/useLearningStore';
import type { ServerPracticeCompletionReport } from '@/types/practice';
import { cn } from '@/lib/utils/cn';

interface PracticeSessionViewProps {
  topicId: string;
  topicTitle: string;
  totalBankQuestions: number;
  distribution: QuestionDistributionConfig;
  preferredQuestionIds?: string[];
  onSessionCompleted?: (scorePct: number) => void;
}

const TYPE_LABELS: Record<PracticeQuestionType, string> = {
  mcq: 'Multiple Choice',
  scenario: 'Engineering Scenario',
  'predict-output': 'Predict Output',
  'find-bug': 'Find & Fix Bug',
  'fill-the-code': 'Fill the Code',
  'order-the-execution': 'Order Execution',
  code: 'Write Code',
};

function difficultyVariant(diff: SanitizedPracticeQuestion['difficulty']) {
  if (diff === 'beginner') return 'success';
  if (diff === 'intermediate') return 'warning';
  return 'info';
}

function formatDuration(seconds: number): string {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return mins > 0 ? `${mins}m ${secs}s` : `${secs}s`;
}

function SnippetPanel({ code, label }: { code: string; label?: string }) {
  return (
    <div className="overflow-hidden rounded-md border border-border bg-surface-subtle/50">
      <div className="flex items-center justify-between border-b border-border px-3 py-1.5">
        <span className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
          {label ?? 'javascript'}
        </span>
        <CopyCodeButton code={code} />
      </div>
      <pre className="overflow-x-auto p-3 font-mono text-xs leading-relaxed text-foreground">
        <code>{code}</code>
      </pre>
    </div>
  );
}

export function PracticeSessionView({
  topicId,
  topicTitle,
  totalBankQuestions,
  distribution,
  preferredQuestionIds,
  onSessionCompleted,
}: PracticeSessionViewProps) {
  const router = useRouter();
  const practiceSessions = useLearningStore((s) => s.practiceSessions);
  const questionHistory = useLearningStore((s) => s.questionHistory);
  const activeProfileId = useLearningStore((s) => s.activeProfileId);
  const switchProfile = useLearningStore((s) => s.switchProfile);

  const [phase, setPhase] = useState<'idle' | 'active' | 'results'>('idle');
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [questions, setQuestions] = useState<SanitizedPracticeQuestion[]>([]);
  const [currentIndex, setCurrentIndex] = useState<number>(0);

  const [selectedOptions, setSelectedOptions] = useState<Record<string, number>>(
    {}
  );
  const [blankAnswersMap, setBlankAnswersMap] = useState<
    Record<string, Record<string, string>>
  >({});
  const [orderMap, setOrderMap] = useState<Record<string, number[]>>({});
  const [draftCodeMap, setDraftCodeMap] = useState<Record<string, string>>({});
  const [codeEvalMap, setCodeEvalMap] = useState<
    Record<string, ChallengeEvaluationResult>
  >({});
  const [snippetPreviewMap, setSnippetPreviewMap] = useState<
    Record<string, CodeSnippetRunResult>
  >({});
  const [feedbackMap, setFeedbackMap] = useState<
    Record<string, GradedPracticeQuestionFeedback>
  >({});
  const [revealedHintsMap, setRevealedHintsMap] = useState<
    Record<string, number>
  >({});

  const [startingSession, setStartingSession] = useState(false);
  const [targetDifficulty, setTargetDifficulty] =
    useState<RequestedPracticeLevel>('auto');
  const [appliedLevel, setAppliedLevel] = useState<string | null>(null);
  const [checkingAnswer, setCheckingAnswer] = useState(false);
  const [finishingSession, setFinishingSession] = useState(false);
  const [runningSnippet, setRunningSnippet] = useState(false);
  const [runningCode, setRunningCode] = useState(false);
  const [apiError, setApiError] = useState<string | null>(null);
  const [report, setReport] = useState<ServerPracticeCompletionReport | null>(
    null
  );
  const [showAllReview, setShowAllReview] = useState(false);

  const topicSessions = practiceSessions.filter((s) => s.topicId === topicId);

  const startNewSession = async () => {
    setStartingSession(true);
    setApiError(null);
    const excludeIds = questions.map((q) => q.id);

    try {
      const res = await fetch('/api/practice/sessions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          topicId,
          excludeIds,
          preferredQuestionIds,
          targetDifficulty,
        }),
      });
      const data = (await res.json()) as {
        sessionId?: string;
        questions?: SanitizedPracticeQuestion[];
        appliedLevel?: string;
        error?: string;
      };
      if (!res.ok || !data.sessionId || !data.questions) {
        setApiError(data.error ?? 'Failed to start practice session.');
        setStartingSession(false);
        return;
      }

      setSessionId(data.sessionId);
      setQuestions(data.questions);
      setAppliedLevel(data.appliedLevel ?? targetDifficulty);
      setCurrentIndex(0);
      setSelectedOptions({});
      setBlankAnswersMap({});
      setOrderMap({});
      setDraftCodeMap({});
      setCodeEvalMap({});
      setSnippetPreviewMap({});
      setFeedbackMap({});
      setRevealedHintsMap({});
      setReport(null);
      setShowAllReview(false);
      setPhase('active');
    } catch {
      setApiError('Unable to reach practice server. Please retry.');
    } finally {
      setStartingSession(false);
    }
  };

  const activeQuestion = questions[currentIndex];

  const isOptionQuestion = (q: SanitizedPracticeQuestion): boolean =>
    q.type === 'mcq' ||
    q.type === 'scenario' ||
    q.type === 'predict-output' ||
    (q.type === 'find-bug' && q.mode === 'diagnosis');

  const handleSubmitOptionAnswer = async () => {
    if (!activeQuestion || !sessionId || !isOptionQuestion(activeQuestion)) return;
    const chosen = selectedOptions[activeQuestion.id];
    if (chosen === undefined) return;

    setCheckingAnswer(true);
    setApiError(null);
    try {
      const res = await fetch(`/api/practice/sessions/${sessionId}/check`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          questionId: activeQuestion.id,
          selectedOptionIndex: chosen,
        }),
      });
      const data = (await res.json()) as {
        feedback?: GradedPracticeQuestionFeedback;
        error?: string;
      };
      if (!res.ok || !data.feedback) {
        setApiError(data.error ?? 'Failed to check answer.');
        return;
      }
      setFeedbackMap((prev) => ({
        ...prev,
        [activeQuestion.id]: data.feedback!,
      }));
    } catch {
      setApiError('Unable to verify answer with server.');
    } finally {
      setCheckingAnswer(false);
    }
  };

  const handleSubmitBlanksOrOrder = async () => {
    if (!activeQuestion || !sessionId) return;
    setCheckingAnswer(true);
    setApiError(null);
    try {
      const payload =
        activeQuestion.type === 'fill-the-code'
          ? {
              questionId: activeQuestion.id,
              blankAnswers: blankAnswersMap[activeQuestion.id] ?? {},
            }
          : {
              questionId: activeQuestion.id,
              orderedIndices:
                orderMap[activeQuestion.id] ??
                (activeQuestion.steps ?? []).map((_, idx) => idx),
            };
      const res = await fetch(`/api/practice/sessions/${sessionId}/check`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = (await res.json()) as {
        feedback?: GradedPracticeQuestionFeedback;
        error?: string;
      };
      if (!res.ok || !data.feedback) {
        setApiError(data.error ?? 'Failed to check answer.');
        return;
      }
      setFeedbackMap((prev) => ({
        ...prev,
        [activeQuestion.id]: data.feedback!,
      }));
    } catch {
      setApiError('Unable to verify answer with server.');
    } finally {
      setCheckingAnswer(false);
    }
  };

  const handleRunCodeQuestion = async () => {
    if (!activeQuestion || !sessionId) return;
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
    setApiError(null);
    const result = await evaluatePracticeCodeQuestion(activeQuestion, code);
    setCodeEvalMap((prev) => ({
      ...prev,
      [activeQuestion.id]: result,
    }));

    try {
      const res = await fetch(`/api/practice/sessions/${sessionId}/check`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          questionId: activeQuestion.id,
          userCode: code,
          workerPassed: result.allPassed,
        }),
      });
      const data = (await res.json()) as {
        feedback?: GradedPracticeQuestionFeedback;
        error?: string;
      };
      if (res.ok && data.feedback) {
        setFeedbackMap((prev) => ({
          ...prev,
          [activeQuestion.id]: data.feedback!,
        }));
      }
    } catch {
      setApiError('Tests finished locally, but server verification failed.');
    } finally {
      setRunningCode(false);
    }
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

  const handleFinishSession = async () => {
    if (!sessionId) return;
    setFinishingSession(true);
    setApiError(null);
    try {
      const res = await fetch(`/api/practice/sessions/${sessionId}/complete`, {
        method: 'POST',
      });
      const data = (await res.json()) as {
        report?: ServerPracticeCompletionReport;
        error?: string;
      };
      if (!res.ok || !data.report) {
        setApiError(data.error ?? 'Failed to complete practice session.');
        setFinishingSession(false);
        return;
      }

      setReport(data.report);
      setPhase('results');
      await switchProfile(activeProfileId);
      router.refresh();
      onSessionCompleted?.(data.report.percentage);
    } catch {
      setApiError('Unable to finalize practice session.');
    } finally {
      setFinishingSession(false);
    }
  };

  const distributionEntries = Object.entries(
    distribution ?? DEFAULT_QUESTION_DISTRIBUTION
  ).filter(([, count]) => (count ?? 0) > 0) as Array<
    [PracticeQuestionType, number]
  >;

  if (phase === 'idle') {
    const attemptedCount = Object.values(questionHistory).filter(
      (h) => h.topicId === topicId
    ).length;

    return (
      <section className="min-w-0 overflow-hidden rounded-md border border-border bg-surface p-4 sm:p-5 space-y-5">
        <div className="space-y-4 border-b border-border pb-4">
          <div className="min-w-0 space-y-1.5">
            <div className="flex items-center gap-2">
              <Sparkles className="h-4 w-4 shrink-0 text-accent" />
              <h2 className="break-words text-base font-semibold text-foreground">
                Randomized Practice Session — {topicTitle}
              </h2>
            </div>
            <p className="max-w-2xl break-words text-xs leading-relaxed text-muted-foreground">
              Each session draws 5 unique questions across formats and difficulty levels,
              prioritizing unseen questions from the {totalBankQuestions}-question bank
              so you build real recall instead of memorizing a single quiz.
            </p>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
            <div
              role="group"
              aria-label="Practice difficulty mode"
              className="inline-flex w-fit max-w-full flex-wrap rounded-sm border border-border bg-surface-subtle p-0.5 text-[11px]"
            >
              {(
                [
                  {
                    id: 'auto',
                    label: 'Auto (Adaptive)',
                    tip: 'Mixes difficulties automatically based on your prior accuracy.',
                  },
                  {
                    id: 'beginner',
                    label: 'Beginner',
                    tip: 'Focuses on core intuition, syntax, and foundational behavior.',
                  },
                  {
                    id: 'intermediate',
                    label: 'Intermediate',
                    tip: 'Covers practical patterns, scoping details, and common bugs.',
                  },
                  {
                    id: 'advanced',
                    label: 'Advanced',
                    tip: 'Tests subtle edge cases, internals, and production trade-offs.',
                  },
                ] as const
              ).map((opt) => (
                <AppTooltip key={opt.id} content={opt.label} description={opt.tip} placement="top">
                  <button
                    type="button"
                    onClick={() => setTargetDifficulty(opt.id)}
                    className={cn(
                      'cursor-pointer rounded-xs px-2.5 py-1.5 font-medium transition-colors',
                      targetDifficulty === opt.id
                        ? 'bg-accent text-accent-foreground'
                        : 'text-muted-foreground hover:text-foreground'
                    )}
                  >
                    {opt.label}
                  </button>
                </AppTooltip>
              ))}
            </div>

            <Button
              type="button"
              size="sm"
              className="w-full sm:w-auto shrink-0"
              disabled={startingSession}
              onClick={() => void startNewSession()}
            >
              <Play className="h-3.5 w-3.5" />
              <span>
                {startingSession ? 'Preparing…' : 'Start 5-Question Session'}
              </span>
            </Button>
          </div>
        </div>

        {topicSessions[0]?.weakConcepts &&
        topicSessions[0].weakConcepts.length > 0 ? (
          <div className="rounded-sm border border-amber-500/30 bg-amber-500/5 px-3 py-2 text-xs text-muted-foreground">
            <strong className="font-semibold text-foreground">
              Suggested pre-practice review:{' '}
            </strong>
            <span>
              Your previous session missed{' '}
              <span className="font-medium text-amber-700 dark:text-amber-300">
                {topicSessions[0].weakConcepts.join(', ')}
              </span>
              . Re-reading that part of the Concept Guide can boost recall before
              starting.
            </span>
          </div>
        ) : null}

        {apiError ? (
          <div className="rounded-sm border border-rose-500/40 bg-rose-500/10 p-3 text-xs text-rose-700 dark:text-rose-300">
            {apiError}
          </div>
        ) : null}

        <div className="grid gap-3 sm:grid-cols-3">
          <div className="rounded-sm border border-border bg-surface-subtle/40 p-3 space-y-1">
            <span className="text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
              Question Bank
            </span>
            <p className="text-sm font-semibold text-foreground">
              {totalBankQuestions} verified questions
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

  if (phase === 'results' && report) {
    const missedById = new Map(
      report.missedDetails.map((item) => [item.questionId, item])
    );

    const reviewItems = showAllReview
      ? questions.map((q) => {
          const missed = missedById.get(q.id);
          const fb = feedbackMap[q.id];
          return {
            questionId: q.id,
            prompt: q.prompt,
            conceptTag: q.conceptTag,
            type: q.type,
            difficulty: q.difficulty,
            codeSnippet: q.codeSnippet,
            correct: Boolean(fb?.correct) && !missed,
            userOptionIndex:
              missed?.userOptionIndex ?? selectedOptions[q.id],
            correctOptionIndex:
              missed?.correctOptionIndex ?? fb?.correctOptionIndex,
            options: missed?.options ?? q.options,
            explanation: missed?.explanation ?? fb?.explanation ?? '',
            optionExplanations:
              missed?.optionExplanations ?? fb?.optionExplanations,
            lessonSectionHint:
              missed?.lessonSectionHint ?? fb?.lessonSectionHint,
            referenceSolution:
              missed?.referenceSolution ?? fb?.referenceSolution,
            solutionWalkthrough:
              missed?.solutionWalkthrough ?? fb?.solutionWalkthrough,
          };
        })
      : report.missedDetails.map((item) => ({
          ...item,
          correct: false,
        }));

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
              Completed in {formatDuration(report.durationSeconds)} · Results saved
              to your server practice history.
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
            <Button
              type="button"
              size="sm"
              disabled={startingSession}
              onClick={() => void startNewSession()}
            >
              <RefreshCw className="h-3.5 w-3.5" />
              <span>Retry With 5 New Questions</span>
            </Button>
          </div>
        </div>

        <div className="grid gap-3 md:grid-cols-3">
          <div className="rounded-md border border-border bg-surface-subtle/40 p-4 space-y-2">
            <span className="text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
              Session Score
            </span>
            <div className="flex items-baseline gap-2">
              <span className="text-2xl font-bold text-foreground">
                {report.score}/{report.totalQuestions}
              </span>
              <Badge
                variant={
                  report.percentage >= 80
                    ? 'success'
                    : report.percentage >= 60
                      ? 'warning'
                      : 'danger'
                }
              >
                {report.percentage}%
              </Badge>
            </div>
            <div className="h-1.5 w-full overflow-hidden rounded-full bg-border">
              <div
                className="h-full rounded-full bg-accent transition-all"
                style={{ width: `${report.percentage}%` }}
              />
            </div>
          </div>

          <div className="rounded-md border border-border bg-surface-subtle/40 p-4 space-y-2">
            <span className="text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
              Accuracy by Question Type
            </span>
            <div className="space-y-1.5">
              {(
                Object.entries(report.accuracyByType) as Array<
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
            {report.weakConcepts.length > 0 ? (
              <div className="flex flex-wrap gap-1.5">
                {report.weakConcepts.map((tag) => (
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

            {report.recommendedTopics.length > 0 ? (
              <div className="pt-1 space-y-1">
                <p className="text-[11px] font-medium text-muted-foreground">
                  Recommended revision:
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {report.recommendedTopics.map((rel) => (
                    <Link
                      key={rel.id}
                      href={rel.href}
                      className="text-[11px] font-medium text-accent hover:underline"
                    >
                      {rel.title} →
                    </Link>
                  ))}
                </div>
              </div>
            ) : null}
          </div>
        </div>

        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              {showAllReview
                ? `All ${questions.length} Questions`
                : `Missed Questions (${report.missedDetails.length})`}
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

          {reviewItems.length === 0 ? (
            <div className="rounded-md border border-emerald-500/30 bg-emerald-500/5 p-4 text-xs text-foreground">
              You answered every question in this session correctly. Click{' '}
              <strong>Retry With 5 New Questions</strong> to test deeper edge cases.
            </div>
          ) : (
            <div className="space-y-3">
              {reviewItems.map((item) => (
                <div
                  key={item.questionId}
                  className={cn(
                    'rounded-md border p-4 space-y-2.5 text-xs',
                    item.correct
                      ? 'border-emerald-500/30 bg-emerald-500/5'
                      : 'border-rose-500/30 bg-rose-500/5'
                  )}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      {item.correct ? (
                        <CheckCircle2 className="h-4 w-4 text-emerald-500" />
                      ) : (
                        <XCircle className="h-4 w-4 text-rose-500" />
                      )}
                      <span className="font-semibold text-foreground">
                        {item.conceptTag}
                      </span>
                      <Badge variant="outline">{TYPE_LABELS[item.type]}</Badge>
                    </div>
                    <Badge variant={difficultyVariant(item.difficulty)}>
                      {item.difficulty}
                    </Badge>
                  </div>

                  <p className="text-foreground leading-relaxed">{item.prompt}</p>

                  {item.codeSnippet ? (
                    <SnippetPanel code={item.codeSnippet} />
                  ) : null}

                  {item.options && item.correctOptionIndex !== undefined ? (
                    <div className="space-y-1.5 rounded-sm border border-border bg-surface p-3">
                      <p className="text-[11px] text-muted-foreground">
                        Correct Answer:{' '}
                        <strong className="text-foreground">
                          {String.fromCharCode(65 + item.correctOptionIndex)}.{' '}
                          {item.options[item.correctOptionIndex]}
                        </strong>
                      </p>
                      {item.userOptionIndex !== undefined &&
                      item.userOptionIndex !== item.correctOptionIndex ? (
                        <p className="text-[11px] text-rose-600 dark:text-rose-400">
                          Your Choice:{' '}
                          {String.fromCharCode(65 + item.userOptionIndex)}.{' '}
                          {item.options[item.userOptionIndex]}
                        </p>
                      ) : null}
                      {item.optionExplanations ? (
                        <p className="text-[11px] text-muted-foreground">
                          {item.optionExplanations[item.correctOptionIndex]}
                        </p>
                      ) : null}
                    </div>
                  ) : null}

                  {item.explanation ? (
                    <p className="text-muted-foreground leading-relaxed">
                      <strong className="text-foreground">Why: </strong>
                      {item.explanation}
                    </p>
                  ) : null}

                  {item.lessonSectionHint ? (
                    <p className="text-[11px] font-medium text-accent">
                      Review in Concept Guide: {item.lessonSectionHint}
                    </p>
                  ) : null}

                  {item.referenceSolution ? (
                    <details className="rounded-sm border border-border bg-surface p-2.5">
                      <summary className="cursor-pointer text-[11px] font-semibold text-foreground hover:text-accent">
                        Worked Solution &amp; Walkthrough
                      </summary>
                      <div className="mt-2 space-y-2">
                        <SnippetPanel code={item.referenceSolution} />
                        {item.solutionWalkthrough &&
                        item.solutionWalkthrough.length > 0 ? (
                          <ol className="list-decimal pl-4 space-y-0.5 text-[11px] leading-relaxed text-muted-foreground">
                            {item.solutionWalkthrough.map((step, i) => (
                              <li key={`${item.questionId}-wt-${i}`}>{step}</li>
                            ))}
                          </ol>
                        ) : null}
                      </div>
                    </details>
                  ) : null}
                </div>
              ))}
            </div>
          )}
        </div>
      </section>
    );
  }

  if (!sessionId || !activeQuestion) return null;

  const answeredCount = questions.filter(
    (q) => feedbackMap[q.id] !== undefined
  ).length;
  const currentFeedback = feedbackMap[activeQuestion.id];
  const hintsShown = revealedHintsMap[activeQuestion.id] ?? 0;
  const codeEval = codeEvalMap[activeQuestion.id];
  const snippetPreview = snippetPreviewMap[activeQuestion.id];

  return (
    <section className="min-w-0 overflow-hidden rounded-md border border-border bg-surface p-4 sm:p-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border pb-3">
        <div className="flex items-center gap-2">
          <Target className="h-4 w-4 text-accent" />
          <span className="text-xs font-semibold text-foreground">
            Question {currentIndex + 1} of {questions.length}
          </span>
          <span className="text-[11px] text-muted-foreground">
            ({answeredCount}/{questions.length} checked)
          </span>
          {appliedLevel ? (
            <Badge variant="outline" className="text-[10px] capitalize">
              {appliedLevel} mode
            </Badge>
          ) : null}
        </div>

        <div className="flex items-center gap-1.5">
          {questions.map((q, idx) => {
            const fb = feedbackMap[q.id];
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
                    : fb?.correct
                      ? 'border-emerald-500/40 bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                      : fb && !fb.correct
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

      {apiError ? (
        <div className="rounded-sm border border-rose-500/40 bg-rose-500/10 p-2.5 text-xs text-rose-700 dark:text-rose-300">
          {apiError}
        </div>
      ) : null}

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
          <SnippetPanel code={activeQuestion.codeSnippet} />
        ) : null}

        {isOptionQuestion(activeQuestion) && activeQuestion.options ? (
          <div className="space-y-3">
            <div className="space-y-2">
              {activeQuestion.options.map((opt, idx) => {
                const selected = selectedOptions[activeQuestion.id] === idx;
                const submitted = currentFeedback !== undefined;
                const isCorrectOpt =
                  submitted && currentFeedback.correctOptionIndex === idx;
                const chosenWrong =
                  submitted && selected && !isCorrectOpt;

                return (
                  <button
                    key={`${activeQuestion.id}-opt-${idx}`}
                    type="button"
                    disabled={submitted || checkingAnswer}
                    onClick={() =>
                      setSelectedOptions((prev) => ({
                        ...prev,
                        [activeQuestion.id]: idx,
                      }))
                    }
                    className={cn(
                      'flex w-full items-start gap-2.5 rounded-sm border px-3 py-2.5 text-left text-xs transition-colors',
                      submitted ? 'cursor-default' : 'cursor-pointer',
                      isCorrectOpt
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
                        isCorrectOpt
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
                      {submitted && currentFeedback.optionExplanations ? (
                        <p className="text-[11px] text-muted-foreground leading-relaxed">
                          {currentFeedback.optionExplanations[idx]}
                        </p>
                      ) : null}
                    </div>
                  </button>
                );
              })}
            </div>

            {currentFeedback === undefined ? (
              <Button
                type="button"
                size="sm"
                disabled={
                  selectedOptions[activeQuestion.id] === undefined ||
                  checkingAnswer
                }
                onClick={() => void handleSubmitOptionAnswer()}
              >
                {checkingAnswer ? 'Checking…' : 'Check Answer'}
              </Button>
            ) : (
              <div
                className={cn(
                  'rounded-sm border p-3.5 space-y-2 text-xs',
                  currentFeedback.correct
                    ? 'border-emerald-500/40 bg-emerald-500/10 text-foreground'
                    : 'border-rose-500/40 bg-rose-500/10 text-foreground'
                )}
              >
                <div className="flex items-center gap-1.5 font-semibold">
                  {currentFeedback.correct ? (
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
                  {currentFeedback.explanation}
                </p>

                {currentFeedback.executionSequence &&
                currentFeedback.executionSequence.length > 0 ? (
                  <div className="pt-1 space-y-1 border-t border-border/60">
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                      Execution Sequence
                    </p>
                    <ol className="list-decimal list-inside space-y-0.5 text-[11px] text-muted-foreground">
                      {currentFeedback.executionSequence.map((step, i) => (
                        <li key={`${activeQuestion.id}-seq-${i}`}>{step}</li>
                      ))}
                    </ol>
                  </div>
                ) : null}

                {currentFeedback.lessonSectionHint ? (
                  <p className="text-[11px] font-medium text-accent">
                    Review in Concept Guide: {currentFeedback.lessonSectionHint}
                  </p>
                ) : null}

                {currentFeedback.referenceSolution ? (
                  <details className="rounded-sm border border-border bg-surface p-2.5">
                    <summary className="cursor-pointer text-[11px] font-semibold text-foreground hover:text-accent">
                      Worked Solution &amp; Walkthrough
                    </summary>
                    <div className="mt-2 space-y-2">
                      <SnippetPanel code={currentFeedback.referenceSolution} />
                      {currentFeedback.solutionWalkthrough &&
                      currentFeedback.solutionWalkthrough.length > 0 ? (
                        <ol className="list-decimal pl-4 space-y-0.5 text-[11px] leading-relaxed text-muted-foreground">
                          {currentFeedback.solutionWalkthrough.map((step, i) => (
                            <li key={`${activeQuestion.id}-cfwt-${i}`}>{step}</li>
                          ))}
                        </ol>
                      ) : null}
                    </div>
                  </details>
                ) : null}
              </div>
            )}
          </div>
        ) : activeQuestion.type === 'fill-the-code' ? (
          <div className="space-y-3">
            {activeQuestion.codeWithBlanks ? (
              <SnippetPanel
                code={activeQuestion.codeWithBlanks}
                label="Complete the blanks"
              />
            ) : null}
            <div className="grid gap-2 sm:grid-cols-2">
              {(activeQuestion.blanks ?? []).map((blank, idx) => (
                <div key={blank.id} className="space-y-1">
                  <label className="font-mono text-[11px] font-medium text-muted-foreground">
                    Blank #{idx + 1} ({blank.id})
                  </label>
                  <input
                    type="text"
                    disabled={currentFeedback !== undefined}
                    value={
                      (blankAnswersMap[activeQuestion.id] ?? {})[blank.id] ?? ''
                    }
                    onChange={(e) =>
                      setBlankAnswersMap((prev) => ({
                        ...prev,
                        [activeQuestion.id]: {
                          ...(prev[activeQuestion.id] ?? {}),
                          [blank.id]: e.target.value,
                        },
                      }))
                    }
                    placeholder={blank.placeholder}
                    className="w-full rounded-sm border border-border bg-background px-2.5 py-1.5 font-mono text-xs text-foreground focus:border-accent focus:outline-none"
                  />
                  {currentFeedback?.expectedBlanks?.[blank.id] ? (
                    <p className="font-mono text-[11px] text-emerald-600 dark:text-emerald-400">
                      Expected: {currentFeedback.expectedBlanks[blank.id]}
                    </p>
                  ) : null}
                </div>
              ))}
            </div>
            {currentFeedback === undefined ? (
              <Button
                type="button"
                size="sm"
                disabled={checkingAnswer}
                onClick={() => void handleSubmitBlanksOrOrder()}
              >
                {checkingAnswer ? 'Checking…' : 'Check Blanks'}
              </Button>
            ) : (
              <div
                className={cn(
                  'rounded-sm border p-3.5 space-y-1.5 text-xs',
                  currentFeedback.correct
                    ? 'border-emerald-500/40 bg-emerald-500/10'
                    : 'border-rose-500/40 bg-rose-500/10'
                )}
              >
                <p className="font-semibold text-foreground">
                  {currentFeedback.correct ? 'Correct' : 'Not quite right'}
                </p>
                <p className="leading-relaxed text-foreground">
                  {currentFeedback.explanation}
                </p>
              </div>
            )}
          </div>
        ) : activeQuestion.type === 'order-the-execution' ? (
          <div className="space-y-3">
            {activeQuestion.codeSnippet ? (
              <SnippetPanel
                code={activeQuestion.codeSnippet}
                label="Trace execution order"
              />
            ) : null}
            <div className="space-y-1.5">
              {(
                orderMap[activeQuestion.id] ??
                (activeQuestion.steps ?? []).map((_, idx) => idx)
              ).map((stepIdx, pos, arr) => (
                <div
                  key={`${activeQuestion.id}-ord-${stepIdx}`}
                  className="flex items-center justify-between gap-2 rounded-sm border border-border bg-surface-subtle/40 px-3 py-2 text-xs"
                >
                  <span className="flex items-center gap-2 text-foreground">
                    <span className="font-mono text-[11px] font-semibold text-accent">
                      {pos + 1}.
                    </span>
                    <span>{(activeQuestion.steps ?? [])[stepIdx]}</span>
                  </span>
                  {currentFeedback === undefined ? (
                    <div className="flex items-center gap-1 shrink-0">
                      <Button
                        type="button"
                        size="sm"
                        variant="ghost"
                        disabled={pos === 0}
                        onClick={() => {
                          const next = [...arr];
                          [next[pos - 1], next[pos]] = [
                            next[pos]!,
                            next[pos - 1]!,
                          ];
                          setOrderMap((prev) => ({
                            ...prev,
                            [activeQuestion.id]: next,
                          }));
                        }}
                        className="h-6 px-1.5 font-mono text-[11px]"
                      >
                        ↑
                      </Button>
                      <Button
                        type="button"
                        size="sm"
                        variant="ghost"
                        disabled={pos === arr.length - 1}
                        onClick={() => {
                          const next = [...arr];
                          [next[pos], next[pos + 1]] = [
                            next[pos + 1]!,
                            next[pos]!,
                          ];
                          setOrderMap((prev) => ({
                            ...prev,
                            [activeQuestion.id]: next,
                          }));
                        }}
                        className="h-6 px-1.5 font-mono text-[11px]"
                      >
                        ↓
                      </Button>
                    </div>
                  ) : null}
                </div>
              ))}
            </div>
            {currentFeedback === undefined ? (
              <Button
                type="button"
                size="sm"
                disabled={checkingAnswer}
                onClick={() => void handleSubmitBlanksOrOrder()}
              >
                {checkingAnswer ? 'Checking…' : 'Check Order'}
              </Button>
            ) : (
              <div
                className={cn(
                  'rounded-sm border p-3.5 space-y-2 text-xs',
                  currentFeedback.correct
                    ? 'border-emerald-500/40 bg-emerald-500/10'
                    : 'border-rose-500/40 bg-rose-500/10'
                )}
              >
                <p className="font-semibold text-foreground">
                  {currentFeedback.correct
                    ? 'Correct execution sequence'
                    : 'Not quite in execution order'}
                </p>
                <p className="leading-relaxed text-foreground">
                  {currentFeedback.explanation}
                </p>
                {currentFeedback.correctOrder && activeQuestion.steps ? (
                  <ol className="list-decimal list-inside space-y-0.5 text-[11px] text-muted-foreground">
                    {currentFeedback.correctOrder.map((idx) => (
                      <li key={idx}>{activeQuestion.steps![idx]}</li>
                    ))}
                  </ol>
                ) : null}
              </div>
            )}
          </div>
        ) : (
          <div className="space-y-3">
            {(activeQuestion.type === 'code' ||
              (activeQuestion.type === 'find-bug' &&
                activeQuestion.mode === 'code-fix')) &&
            (activeQuestion.requirements || activeQuestion.examples) ? (
              <div className="grid gap-3 md:grid-cols-2">
                {activeQuestion.requirements ? (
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
                ) : null}

                {activeQuestion.examples ? (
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
                ) : null}
              </div>
            ) : null}

            {activeQuestion.type === 'find-bug' &&
            activeQuestion.mode === 'code-fix' &&
            activeQuestion.codeSnippet ? (
              <SnippetPanel
                code={activeQuestion.codeSnippet}
                label="Buggy code to fix"
              />
            ) : null}

            {activeQuestion.beforeYouCode ? (
              <div className="rounded-sm border border-accent/25 bg-accent/5 p-3 space-y-1.5 text-xs">
                <span className="text-[11px] font-semibold uppercase tracking-wider text-accent">
                  Think Through the Fix First
                </span>
                <p className="text-foreground">
                  <strong>Goal: </strong>
                  {activeQuestion.beforeYouCode.expectedTask}
                </p>
                <p className="text-muted-foreground">
                  {activeQuestion.beforeYouCode.starterExplanation}
                </p>
                {activeQuestion.beforeYouCode.prerequisites.length > 0 ? (
                  <ul className="list-disc list-inside space-y-0.5 text-muted-foreground">
                    {activeQuestion.beforeYouCode.prerequisites.map(
                      (step, i) => (
                        <li key={`byc-${i}`}>{step}</li>
                      )
                    )}
                  </ul>
                ) : null}
              </div>
            ) : null}

            <CodePlayground
              code={
                draftCodeMap[activeQuestion.id] ??
                (activeQuestion.type === 'code'
                  ? (activeQuestion.starterCode ?? '')
                  : (activeQuestion.starterCode ??
                    activeQuestion.codeSnippet ??
                    ''))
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
                      ? (activeQuestion.starterCode ?? '')
                      : (activeQuestion.starterCode ??
                        activeQuestion.codeSnippet ??
                        ''),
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
                  (() => {
                    const explained = explainJsErrorForBeginner(
                      snippetPreview.error
                    );
                    return (
                      <div className="space-y-1.5 rounded-sm border border-rose-500/40 bg-rose-500/10 p-2.5">
                        <div className="font-mono text-[11px] text-rose-700 dark:text-rose-300">
                          {snippetPreview.error}
                        </div>
                        <div className="rounded-xs border border-rose-500/20 bg-surface p-2 space-y-1">
                          <p className="flex items-center gap-1.5 font-semibold text-foreground">
                            <AlertCircle className="h-3.5 w-3.5 text-rose-500" />
                            <span>{explained.title}</span>
                          </p>
                          <p className="text-[11px] text-muted-foreground">
                            {explained.beginnerExplanation}
                          </p>
                        </div>
                      </div>
                    );
                  })()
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
                  (() => {
                    const explained = explainJsErrorForBeginner(
                      codeEval.runtimeError
                    );
                    return (
                      <div className="space-y-1.5 rounded-sm border border-rose-500/40 bg-rose-500/10 p-2.5">
                        <div className="font-mono text-[11px] text-rose-700 dark:text-rose-300">
                          {codeEval.runtimeError}
                        </div>
                        <div className="rounded-xs border border-rose-500/20 bg-surface p-2 space-y-1">
                          <p className="flex items-center gap-1.5 font-semibold text-foreground">
                            <AlertCircle className="h-3.5 w-3.5 text-rose-500" />
                            <span>{explained.title}</span>
                          </p>
                          <p className="text-[11px] text-muted-foreground">
                            {explained.beginnerExplanation}
                          </p>
                        </div>
                      </div>
                    );
                  })()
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
                              <div className="space-y-0.5">
                                <p className="font-mono text-[11px] text-rose-600 dark:text-rose-400">
                                  {r.error}
                                </p>
                                <p className="text-[11px] text-muted-foreground">
                                  Tip:{' '}
                                  {
                                    explainJsErrorForBeginner(r.error)
                                      .beginnerExplanation
                                  }
                                </p>
                              </div>
                            ) : null}
                          </div>
                        </div>
                        <Badge variant={r.passed ? 'success' : 'danger'}>
                          {r.passed ? 'PASS' : 'FAIL'}
                        </Badge>
                      </div>

                      {!r.passed &&
                      r.expected !== undefined &&
                      r.actual !== undefined ? (
                        <div className="grid gap-1.5 rounded-sm border border-rose-500/20 bg-surface-subtle/50 p-2 font-mono text-[11px] sm:grid-cols-2">
                          <div>
                            <span className="block text-[10px] font-sans uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
                              Expected
                            </span>
                            <code className="break-all text-foreground">
                              {r.expected}
                            </code>
                          </div>
                          <div>
                            <span className="block text-[10px] font-sans uppercase tracking-wider text-rose-600 dark:text-rose-400">
                              Actual
                            </span>
                            <code className="break-all text-foreground">
                              {r.actual}
                            </code>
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

                {currentFeedback?.explanation ? (
                  <p className="text-muted-foreground pt-1 border-t border-border">
                    <strong className="text-foreground">Takeaway: </strong>
                    {currentFeedback.explanation}
                  </p>
                ) : null}

                {currentFeedback?.lessonSectionHint ? (
                  <p className="text-[11px] font-medium text-accent">
                    Review in Concept Guide: {currentFeedback.lessonSectionHint}
                  </p>
                ) : null}

                {currentFeedback?.referenceSolution ? (
                  <details className="rounded-sm border border-border bg-surface p-2.5">
                    <summary className="cursor-pointer text-[11px] font-semibold text-foreground hover:text-accent">
                      Worked Solution &amp; Walkthrough
                    </summary>
                    <div className="mt-2 space-y-2">
                      <SnippetPanel code={currentFeedback.referenceSolution} />
                      {currentFeedback.solutionWalkthrough &&
                      currentFeedback.solutionWalkthrough.length > 0 ? (
                        <ol className="list-decimal pl-4 space-y-0.5 text-[11px] leading-relaxed text-muted-foreground">
                          {currentFeedback.solutionWalkthrough.map((step, i) => (
                            <li key={`${activeQuestion.id}-cfwt-${i}`}>{step}</li>
                          ))}
                        </ol>
                      ) : null}
                    </div>
                  </details>
                ) : null}
              </div>
            ) : null}
          </div>
        )}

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
          {currentIndex < questions.length - 1 ? (
            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={() =>
                setCurrentIndex((i) => Math.min(questions.length - 1, i + 1))
              }
            >
              <span>Next Question</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Button>
          ) : null}

          <Button
            type="button"
            size="sm"
            disabled={finishingSession}
            onClick={() => void handleFinishSession()}
            variant={
              answeredCount === questions.length ? 'default' : 'secondary'
            }
          >
            <span>
              {finishingSession
                ? 'Saving…'
                : answeredCount === questions.length
                  ? 'Finish & View Results'
                  : `Finish Early (${answeredCount}/${questions.length})`}
            </span>
          </Button>
        </div>
      </div>
    </section>
  );
}
