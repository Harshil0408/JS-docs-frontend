'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import {
  AlertCircle,
  BookOpen,
  Check,
  CheckCircle2,
  Copy,
  Flame,
  Gauge,
  Play,
  RefreshCw,
  Target,
  Terminal,
  Trophy,
  XCircle,
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { runCodeSnippetInWorker } from '@/features/challenges/lib/challenge-evaluator';
import type { FeedCardItem } from '@/features/engagement/types';
import { AppTooltip } from '@/features/tooltips';
import { cn } from '@/lib/utils/cn';

export interface BlitzAttemptRecord {
  card: FeedCardItem;
  selectedIndex: number;
  correct: boolean;
  secondsSpent: number;
}

interface BlitzSummaryReportProps {
  attempts: BlitzAttemptRecord[];
  blitzScore: number;
  personalBest: number;
  isNewPersonalBest: boolean;
  peakCombo: number;
  onPlayAgain: () => void;
  onDrillWeakSpots: () => void;
  onBackToCalmFeed: () => void;
}

type ReviewFilter = 'all' | 'missed' | 'correct';

export function BlitzSummaryReport({
  attempts,
  blitzScore,
  personalBest,
  isNewPersonalBest,
  peakCombo,
  onPlayAgain,
  onDrillWeakSpots,
  onBackToCalmFeed,
}: BlitzSummaryReportProps) {
  const totalAnswered = attempts.length;
  const missedAttempts = useMemo(
    () => attempts.filter((a) => !a.correct),
    [attempts]
  );
  const correctAttempts = useMemo(
    () => attempts.filter((a) => a.correct),
    [attempts]
  );

  const [reviewFilter, setReviewFilter] = useState<ReviewFilter>(
    missedAttempts.length > 0 ? 'missed' : 'all'
  );
  const [copiedSummary, setCopiedSummary] = useState(false);
  const [runningCardId, setRunningCardId] = useState<string | null>(null);
  const [workerOutputs, setWorkerOutputs] = useState<
    Record<string, { logs: string[]; error: string | null }>
  >({});

  const accuracyPct =
    totalAnswered > 0 ? Math.round((blitzScore / totalAnswered) * 100) : 0;

  const avgSeconds = useMemo(() => {
    if (totalAnswered === 0) return null;
    const sum = attempts.reduce((acc, item) => acc + item.secondsSpent, 0);
    return Number((sum / totalAnswered).toFixed(1));
  }, [attempts, totalAnswered]);

  const fastestSeconds = useMemo(() => {
    if (totalAnswered === 0) return null;
    return Math.min(...attempts.map((a) => a.secondsSpent));
  }, [attempts, totalAnswered]);

  const difficultyBreakdown = useMemo(() => {
    const tiers = ['beginner', 'intermediate', 'advanced'] as const;
    return tiers
      .map((tier) => {
        const subset = attempts.filter((a) => a.card.difficulty === tier);
        const right = subset.filter((a) => a.correct).length;
        return { tier, total: subset.length, right };
      })
      .filter((row) => row.total > 0);
  }, [attempts]);

  const missedConceptTags = useMemo(() => {
    const counts = new Map<string, number>();
    for (const item of missedAttempts) {
      counts.set(
        item.card.conceptTag,
        (counts.get(item.card.conceptTag) ?? 0) + 1
      );
    }
    return Array.from(counts.entries()).sort((a, b) => b[1] - a[1]);
  }, [missedAttempts]);

  const visibleAttempts = useMemo(() => {
    if (reviewFilter === 'missed') return missedAttempts;
    if (reviewFilter === 'correct') return correctAttempts;
    return attempts;
  }, [attempts, correctAttempts, missedAttempts, reviewFilter]);

  const handleCopySummary = async () => {
    const paceText = avgSeconds !== null ? `${avgSeconds}s/card` : '—';
    const summaryText = `⚡ Mastery Lab — 60s JS Blitz: ${blitzScore}/${totalAnswered} correct (${accuracyPct}% accuracy · ${paceText} · Peak Combo ${peakCombo} · PB ${personalBest})`;
    try {
      await navigator.clipboard.writeText(summaryText);
      setCopiedSummary(true);
      window.setTimeout(() => setCopiedSummary(false), 1800);
    } catch {
      // Clipboard may be unavailable in restricted contexts
    }
  };

  const handleRunReviewSnippet = async (card: FeedCardItem) => {
    if (!card.codeSnippet) return;
    setRunningCardId(card.id);
    try {
      const res = await runCodeSnippetInWorker(card.codeSnippet);
      setWorkerOutputs((prev) => ({
        ...prev,
        [card.id]: {
          logs: res.logs,
          error: res.timedOut ? 'Timed out (2s)' : (res.error ?? null),
        },
      }));
    } finally {
      setRunningCardId(null);
    }
  };

  return (
    <section
      aria-label="60-Second Blitz detailed results"
      className="space-y-5"
    >
      {/* Top Result Banner */}
      <div className="rounded-md border border-accent/40 bg-surface p-5 space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="flex items-start gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-accent/30 bg-accent/10 text-accent">
              <Trophy className="h-5 w-5" />
            </div>
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-lg font-semibold tracking-tight text-foreground">
                  60-Second Blitz Complete
                </h2>
                {isNewPersonalBest && blitzScore > 0 ? (
                  <Badge variant="accent" className="font-mono text-[10px]">
                    New Personal Best
                  </Badge>
                ) : null}
              </div>
              <p className="text-xs leading-relaxed text-muted-foreground">
                {totalAnswered === 0
                  ? 'Time expired before any card was answered. Jump back in and use keys 1–4 + Space for speed.'
                  : `You answered ${totalAnswered} card${totalAnswered === 1 ? '' : 's'} with ${blitzScore} correct (${accuracyPct}% accuracy). ${
                      missedAttempts.length > 0
                        ? `${missedAttempts.length} missed card${missedAttempts.length === 1 ? '' : 's'} were added to your Spaced Revision Queue.`
                        : 'Clean sweep — zero misses this round.'
                    }`}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Button type="button" size="sm" onClick={onPlayAgain}>
              Play Another 60s Blitz
            </Button>
            {missedAttempts.length > 0 ? (
              <Button
                type="button"
                size="sm"
                variant="secondary"
                onClick={onDrillWeakSpots}
              >
                Drill Missed Cards ({missedAttempts.length})
              </Button>
            ) : null}
            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={onBackToCalmFeed}
            >
              Back to Calm Feed
            </Button>
            <AppTooltip content="Copy Blitz result summary" placement="top">
              <Button
                type="button"
                size="sm"
                variant="ghost"
                onClick={() => void handleCopySummary()}
                aria-label="Copy Blitz result summary"
              >
                {copiedSummary ? (
                  <Check className="h-3.5 w-3.5 text-emerald-500" />
                ) : (
                  <Copy className="h-3.5 w-3.5" />
                )}
                <span>{copiedSummary ? 'Copied' : 'Share'}</span>
              </Button>
            </AppTooltip>
          </div>
        </div>

        {/* 4 Telemetry KPI Cards */}
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          <div className="rounded-sm border border-border bg-surface-subtle/40 p-3 space-y-1">
            <div className="flex items-center justify-between text-[11px] text-muted-foreground">
              <span>Blitz Score</span>
              <Trophy className="h-3.5 w-3.5 text-accent" />
            </div>
            <p className="text-xl font-semibold text-foreground tabular-nums">
              {blitzScore}
              <span className="ml-1 text-xs font-normal text-muted-foreground">
                correct
              </span>
            </p>
            <p className="font-mono text-[11px] text-muted-foreground">
              Personal Best: {personalBest}
            </p>
          </div>

          <div className="rounded-sm border border-border bg-surface-subtle/40 p-3 space-y-1">
            <div className="flex items-center justify-between text-[11px] text-muted-foreground">
              <span>Accuracy</span>
              <Target className="h-3.5 w-3.5 text-emerald-500" />
            </div>
            <p className="text-xl font-semibold text-foreground tabular-nums">
              {totalAnswered > 0 ? `${accuracyPct}%` : '—'}
            </p>
            <div className="space-y-1">
              <div className="h-1.5 w-full overflow-hidden rounded-full bg-border">
                <div
                  className="h-full bg-emerald-500 transition-all"
                  style={{ width: `${accuracyPct}%` }}
                />
              </div>
              <p className="font-mono text-[10px] text-muted-foreground">
                {blitzScore}/{totalAnswered} answered right
              </p>
            </div>
          </div>

          <div className="rounded-sm border border-border bg-surface-subtle/40 p-3 space-y-1">
            <div className="flex items-center justify-between text-[11px] text-muted-foreground">
              <span>Average Pace</span>
              <Gauge className="h-3.5 w-3.5 text-accent" />
            </div>
            <p className="text-xl font-semibold text-foreground tabular-nums">
              {avgSeconds !== null ? `${avgSeconds}s` : '—'}
              {avgSeconds !== null ? (
                <span className="ml-1 text-xs font-normal text-muted-foreground">
                  / card
                </span>
              ) : null}
            </p>
            <p className="font-mono text-[11px] text-muted-foreground">
              {fastestSeconds !== null
                ? `Fastest card: ${fastestSeconds}s`
                : 'No completed cards yet'}
            </p>
          </div>

          <div className="rounded-sm border border-border bg-surface-subtle/40 p-3 space-y-1">
            <div className="flex items-center justify-between text-[11px] text-muted-foreground">
              <span>Peak Combo</span>
              <Flame className="h-3.5 w-3.5 text-amber-500" />
            </div>
            <p className="text-xl font-semibold text-foreground tabular-nums">
              {peakCombo}
              <span className="ml-1 text-xs font-normal text-muted-foreground">
                in a row
              </span>
            </p>
            <p className="font-mono text-[11px] text-muted-foreground">
              {missedAttempts.length} queued for revision
            </p>
          </div>
        </div>
      </div>

      {/* Difficulty Breakdown + Weak Concepts */}
      {totalAnswered > 0 ? (
        <div className="grid gap-4 lg:grid-cols-2">
          <div className="rounded-md border border-border bg-surface p-4 space-y-3">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-foreground">
              Accuracy by Difficulty
            </h3>
            <div className="space-y-2.5">
              {difficultyBreakdown.map((row) => {
                const pct = Math.round((row.right / row.total) * 100);
                return (
                  <div key={row.tier} className="space-y-1">
                    <div className="flex items-center justify-between text-xs">
                      <span className="capitalize font-medium text-foreground">
                        {row.tier}
                      </span>
                      <span className="font-mono text-[11px] text-muted-foreground">
                        {row.right}/{row.total} ({pct}%)
                      </span>
                    </div>
                    <div className="h-1.5 w-full overflow-hidden rounded-full bg-border">
                      <div
                        className={cn(
                          'h-full transition-all',
                          pct >= 80
                            ? 'bg-emerald-500'
                            : pct >= 50
                              ? 'bg-amber-500'
                              : 'bg-rose-500'
                        )}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="rounded-md border border-border bg-surface p-4 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-foreground">
                Concepts to Revisit
              </h3>
              <Link
                href="/revision"
                className="inline-flex items-center gap-1 text-[11px] font-medium text-accent hover:underline"
              >
                <RefreshCw className="h-3 w-3" />
                <span>Open Revision Queue</span>
              </Link>
            </div>

            {missedConceptTags.length === 0 ? (
              <div className="flex items-center gap-2 rounded-sm border border-emerald-500/30 bg-emerald-500/5 p-3 text-xs text-emerald-700 dark:text-emerald-300">
                <CheckCircle2 className="h-4 w-4 shrink-0" />
                <span>
                  Every concept in this Blitz round was answered accurately.
                </span>
              </div>
            ) : (
              <div className="space-y-2">
                <p className="text-[11px] text-muted-foreground">
                  Missed concepts were automatically logged for spaced recall:
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {missedConceptTags.map(([tag, count]) => (
                    <Badge
                      key={tag}
                      variant="outline"
                      className="border-amber-500/40 bg-amber-500/10 font-mono text-[10px] text-amber-700 dark:text-amber-300"
                    >
                      {tag}
                      {count > 1 ? ` ×${count}` : ''}
                    </Badge>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      ) : null}

      {/* Question-by-Question Detailed Review */}
      {totalAnswered > 0 ? (
        <div className="rounded-md border border-border bg-surface p-4 sm:p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border pb-3">
            <div>
              <h3 className="text-sm font-semibold text-foreground">
                Question-by-Question Breakdown
              </h3>
              <p className="text-[11px] text-muted-foreground">
                Inspect every answer, see why mistakes happened, and run code
                snippets directly in the worker sandbox.
              </p>
            </div>

            <div
              role="group"
              aria-label="Filter reviewed Blitz questions"
              className="inline-flex rounded-sm border border-border bg-surface-subtle p-0.5 text-[11px]"
            >
              {(
                [
                  { id: 'all', label: `All (${totalAnswered})` },
                  { id: 'missed', label: `Missed (${missedAttempts.length})` },
                  {
                    id: 'correct',
                    label: `Correct (${correctAttempts.length})`,
                  },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setReviewFilter(tab.id)}
                  className={cn(
                    'cursor-pointer rounded-xs px-2.5 py-1 font-medium transition-colors',
                    reviewFilter === tab.id
                      ? 'bg-accent text-accent-foreground'
                      : 'text-muted-foreground hover:text-foreground'
                  )}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          {visibleAttempts.length === 0 ? (
            <p className="py-6 text-center text-xs text-muted-foreground">
              No questions in this filter.
            </p>
          ) : (
            <ol className="space-y-4">
              {visibleAttempts.map((item) => {
                const attemptNumber = attempts.indexOf(item) + 1;
                const { card, selectedIndex, correct, secondsSpent } = item;
                const userAnswerText = card.options[selectedIndex] ?? '—';
                const correctAnswerText =
                  card.options[card.correctOptionIndex] ?? '—';
                const wrongOptionNote =
                  !correct && card.optionExplanations?.[selectedIndex]
                    ? card.optionExplanations[selectedIndex]
                    : null;
                const runRes = workerOutputs[card.id];
                const isRunningThis = runningCardId === card.id;

                return (
                  <li
                    key={`${card.id}-${attemptNumber}`}
                    className={cn(
                      'rounded-md border p-4 space-y-3',
                      correct
                        ? 'border-emerald-500/25 bg-emerald-500/[0.03]'
                        : 'border-rose-500/30 bg-rose-500/[0.03]'
                    )}
                  >
                    {/* Card Meta Row */}
                    <div className="flex flex-wrap items-center justify-between gap-2 text-[11px]">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="font-mono font-semibold text-muted-foreground">
                          #{attemptNumber}
                        </span>
                        {correct ? (
                          <Badge
                            variant="outline"
                            className="gap-1 border-emerald-500/40 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 text-[10px]"
                          >
                            <CheckCircle2 className="h-3 w-3" />
                            Correct
                          </Badge>
                        ) : (
                          <Badge
                            variant="outline"
                            className="gap-1 border-rose-500/40 bg-rose-500/10 text-rose-700 dark:text-rose-300 text-[10px]"
                          >
                            <XCircle className="h-3 w-3" />
                            Missed
                          </Badge>
                        )}
                        <Badge
                          variant="outline"
                          className="capitalize text-[10px]"
                        >
                          {card.difficulty}
                        </Badge>
                        <span className="font-mono text-[10px] text-muted-foreground">
                          {card.conceptTag}
                        </span>
                      </div>

                      <div className="flex items-center gap-3">
                        <span className="font-mono text-[10px] text-muted-foreground">
                          {secondsSpent}s
                        </span>
                        <Link
                          href={card.topicHref}
                          className="inline-flex items-center gap-1 font-medium text-accent hover:underline"
                        >
                          <BookOpen className="h-3 w-3" />
                          <span>{card.topicTitle} →</span>
                        </Link>
                      </div>
                    </div>

                    {/* Prompt & Optional Code Snippet */}
                    <p className="text-xs sm:text-sm font-medium leading-relaxed text-foreground">
                      {card.prompt}
                    </p>

                    {card.codeSnippet ? (
                      <div className="space-y-2">
                        <pre className="overflow-x-auto rounded-sm border border-border bg-background/85 p-3 font-mono text-xs leading-relaxed text-foreground">
                          <code>{card.codeSnippet}</code>
                        </pre>

                        <div className="flex flex-wrap items-center gap-2">
                          <Button
                            type="button"
                            size="sm"
                            variant="outline"
                            disabled={isRunningThis}
                            onClick={() => void handleRunReviewSnippet(card)}
                            className="h-7 gap-1.5 text-[11px]"
                          >
                            <Play className="h-3 w-3" />
                            <span>
                              {isRunningThis
                                ? 'Running…'
                                : 'Run in Worker Sandbox'}
                            </span>
                          </Button>
                        </div>

                        {runRes ? (
                          <div className="rounded-sm border border-border bg-background/80 p-2.5 font-mono text-[11px] space-y-1">
                            <div className="flex items-center gap-1 text-[10px] uppercase tracking-wider text-muted-foreground">
                              <Terminal className="h-3 w-3" />
                              <span>Live Worker Output</span>
                            </div>
                            {runRes.logs.length > 0 ? (
                              <pre className="text-foreground">
                                {runRes.logs.join('\n')}
                              </pre>
                            ) : !runRes.error ? (
                              <p className="text-muted-foreground">
                                Executed with no console.log output.
                              </p>
                            ) : null}
                            {runRes.error ? (
                              <p className="flex items-center gap-1 text-rose-600 dark:text-rose-300">
                                <AlertCircle className="h-3 w-3 shrink-0" />
                                <span>{runRes.error}</span>
                              </p>
                            ) : null}
                          </div>
                        ) : null}
                      </div>
                    ) : null}

                    {/* Your Answer vs Correct Answer */}
                    <div className="grid gap-2 sm:grid-cols-2 text-xs">
                      <div
                        className={cn(
                          'rounded-sm border p-2.5 space-y-0.5',
                          correct
                            ? 'border-emerald-500/35 bg-emerald-500/10'
                            : 'border-rose-500/35 bg-rose-500/10'
                        )}
                      >
                        <span className="block font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
                          Your Answer ({selectedIndex + 1})
                        </span>
                        <span className="font-mono text-foreground">
                          {userAnswerText}
                        </span>
                      </div>

                      {!correct ? (
                        <div className="rounded-sm border border-emerald-500/35 bg-emerald-500/10 p-2.5 space-y-0.5">
                          <span className="block font-mono text-[10px] uppercase tracking-wider text-emerald-700 dark:text-emerald-300">
                            Correct Answer ({card.correctOptionIndex + 1})
                          </span>
                          <span className="font-mono text-foreground">
                            {correctAnswerText}
                          </span>
                        </div>
                      ) : null}
                    </div>

                    {/* Explanation & Specific Distractor Feedback */}
                    <div className="rounded-sm border border-border bg-surface-subtle/40 p-3 space-y-1.5 text-xs leading-relaxed">
                      {wrongOptionNote ? (
                        <p className="text-rose-700 dark:text-rose-300">
                          <strong className="font-semibold">
                            Why your choice was wrong:{' '}
                          </strong>
                          {wrongOptionNote}
                        </p>
                      ) : null}
                      <p className="text-muted-foreground">
                        <strong className="font-semibold text-foreground">
                          Explanation:{' '}
                        </strong>
                        {card.explanation}
                      </p>
                    </div>
                  </li>
                );
              })}
            </ol>
          )}
        </div>
      ) : null}
    </section>
  );
}
