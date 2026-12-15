'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  Check,
  CheckCircle2,
  Copy,
  Flame,
  Play,
  RotateCcw,
  Sparkles,
  Terminal,
  XCircle,
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  getDailyPuzzleForDate,
  getTodayDateKey,
  type DailyJsPuzzle,
} from '@/features/engagement/data/daily-puzzles';
import { LessonCompletionEffect } from '@/features/winter-effects';
import { runCodeSnippetInWorker } from '@/features/challenges/lib/challenge-evaluator';
import { useLearningStore } from '@/stores/useLearningStore';
import { cn } from '@/lib/utils/cn';

interface DailyPuzzleCardClientProps {
  dateKey?: string;
  variant?: 'embedded' | 'page';
  initialSavedRecord?: {
    dateKey: string;
    puzzleId: string;
    selectedIndex: number;
    correct: boolean;
    solvedAt: string;
    timeSpentSec: number;
  };
  initialSolvedCount?: number;
}

export function DailyPuzzleCardClient({
  dateKey,
  variant = 'page',
  initialSavedRecord,
  initialSolvedCount = 0,
}: DailyPuzzleCardClientProps) {
  const activeDateKey = dateKey ?? getTodayDateKey();
  const puzzle: DailyJsPuzzle = getDailyPuzzleForDate(activeDateKey);

  const dailyPuzzleHistory = useLearningStore(
    (s) => s.dailyPuzzleHistory ?? {}
  );
  const recordDailyPuzzle = useLearningStore((s) => s.recordDailyPuzzle);
  const savedRecord = dailyPuzzleHistory[activeDateKey] ?? initialSavedRecord;

  const [localSelection, setLocalSelection] = useState<number | null>(null);
  const [burstKey, setBurstKey] = useState(0);
  const [copied, setCopied] = useState(false);

  // Inline "Run & Break It" Web Worker runner state
  const [runnerOpen, setRunnerOpen] = useState(false);
  const [editableCode, setEditableCode] = useState(puzzle.code);
  const [running, setRunning] = useState(false);
  const [runOutput, setRunOutput] = useState<{
    logs: string[];
    error: string | null;
  } | null>(null);

  const [elapsedSec, setElapsedSec] = useState(1);

  const selectedIndex =
    savedRecord !== undefined ? savedRecord.selectedIndex : localSelection;
  const isAnswered = selectedIndex !== null;
  const isCorrect = isAnswered && selectedIndex === puzzle.correctIndex;

  useEffect(() => {
    if (isAnswered) return;
    const timer = window.setInterval(() => {
      setElapsedSec((prev) => prev + 1);
    }, 1000);
    return () => window.clearInterval(timer);
  }, [activeDateKey, isAnswered]);

  const storeSolvedCount = Object.values(dailyPuzzleHistory).filter(
    (r) => r.correct
  ).length;
  const solvedCount = Math.max(storeSolvedCount, initialSolvedCount);

  const handleSelectOption = (index: number) => {
    if (isAnswered) return;
    const correct = index === puzzle.correctIndex;
    setLocalSelection(index);
    if (correct) {
      setBurstKey((prev) => prev + 1);
    }
    recordDailyPuzzle({
      dateKey: activeDateKey,
      puzzleId: puzzle.id,
      selectedIndex: index,
      correct,
      timeSpentSec: elapsedSec,
    });
  };

  const handleRunCode = async () => {
    setRunning(true);
    try {
      const res = await runCodeSnippetInWorker(editableCode);
      setRunOutput({
        logs: res.logs,
        error: res.timedOut
          ? 'Timed out after 2s (possible infinite loop).'
          : (res.error ?? null),
      });
    } finally {
      setRunning(false);
    }
  };

  const handleCopyShare = async () => {
    const timeLabel = savedRecord?.timeSpentSec
      ? ` in ${savedRecord.timeSpentSec}s`
      : '';
    const status = isCorrect ? '✅ Solved' : '💡 Learned';
    const text = `Mastery Lab — Daily JS #${puzzle.number} (${puzzle.title})\n${status}${timeLabel}\nCan you predict the output?`;
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard unavailable
    }
  };

  return (
    <div
      className={cn(
        'relative rounded-md border border-border bg-surface',
        variant === 'embedded' ? 'p-4 sm:p-5' : 'p-5 sm:p-6'
      )}
    >
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border pb-3">
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant="accent" className="gap-1">
            <Sparkles className="h-3 w-3" />
            <span>Today&apos;s 60-Second JS</span>
          </Badge>
          <span className="font-mono text-[11px] text-muted-foreground">
            #{puzzle.number} · {puzzle.category} · {activeDateKey}
          </span>
        </div>

        <div className="flex items-center gap-2 text-[11px] font-mono text-muted-foreground">
          {solvedCount > 0 ? (
            <span className="inline-flex items-center gap-1 rounded-sm border border-amber-500/30 bg-amber-500/10 px-2 py-0.5 text-amber-700 dark:text-amber-300">
              <Flame className="h-3 w-3" />
              {solvedCount} solved
            </span>
          ) : null}
          {variant === 'embedded' ? (
            <Link
              href="/daily"
              className="inline-flex items-center gap-1 font-sans text-xs font-medium text-accent hover:underline"
            >
              <span>Archive</span>
              <ArrowRight className="h-3 w-3" />
            </Link>
          ) : null}
        </div>
      </div>

      {/* Title & Prompt */}
      <div className="mt-4 space-y-1">
        <h2 className="text-base font-semibold tracking-tight text-foreground sm:text-lg">
          {puzzle.title}
        </h2>
        <p className="text-xs text-muted-foreground">{puzzle.prompt}</p>
      </div>

      {/* Code Snippet */}
      <pre className="mt-3 overflow-x-auto rounded-md border border-border bg-surface-subtle/60 p-3.5 font-mono text-xs leading-relaxed text-foreground">
        <code>{puzzle.code}</code>
      </pre>

      {/* Options Grid */}
      <div className="relative mt-4 grid gap-2 sm:grid-cols-2">
        <LessonCompletionEffect triggerKey={burstKey} />
        {puzzle.options.map((opt, idx) => {
          const isChosen = selectedIndex === idx;
          const isRightOption = idx === puzzle.correctIndex;
          return (
            <button
              key={opt}
              type="button"
              disabled={isAnswered}
              onClick={() => handleSelectOption(idx)}
              className={cn(
                'flex items-center justify-between gap-2 rounded-md border px-3 py-2.5 text-left font-mono text-xs transition-colors',
                !isAnswered &&
                  'cursor-pointer border-border bg-background hover:border-accent/60 hover:bg-surface-subtle/60 text-foreground',
                isAnswered &&
                  isRightOption &&
                  'border-emerald-500/60 bg-emerald-500/10 text-emerald-800 dark:text-emerald-200',
                isAnswered &&
                  isChosen &&
                  !isRightOption &&
                  'border-rose-500/60 bg-rose-500/10 text-rose-800 dark:text-rose-200',
                isAnswered &&
                  !isChosen &&
                  !isRightOption &&
                  'border-border/60 bg-surface-subtle/20 text-muted-foreground opacity-70'
              )}
            >
              <span className="flex items-center gap-2 min-w-0">
                <span className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-sm border border-border bg-surface text-[10px] font-semibold">
                  {idx + 1}
                </span>
                <span className="truncate">{opt}</span>
              </span>
              {isAnswered && isRightOption ? (
                <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-500" />
              ) : isAnswered && isChosen && !isRightOption ? (
                <XCircle className="h-4 w-4 shrink-0 text-rose-500" />
              ) : null}
            </button>
          );
        })}
      </div>

      {/* Reveal & Explanation */}
      {isAnswered ? (
        <div className="mt-4 space-y-3 rounded-md border border-border bg-surface-subtle/40 p-3.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span
              className={cn(
                'text-xs font-semibold',
                isCorrect
                  ? 'text-emerald-700 dark:text-emerald-300'
                  : 'text-amber-700 dark:text-amber-300'
              )}
            >
              {isCorrect
                ? 'Spot on! You predicted the exact runtime behavior.'
                : `Not quite — the runtime outputs: ${puzzle.options[puzzle.correctIndex]}`}
            </span>
            <div className="flex flex-wrap items-center gap-1.5">
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={handleCopyShare}
                className="h-7 gap-1 px-2.5 text-[11px]"
              >
                {copied ? (
                  <Check className="h-3 w-3 text-emerald-500" />
                ) : (
                  <Copy className="h-3 w-3" />
                )}
                <span>{copied ? 'Copied' : 'Share Result'}</span>
              </Button>
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={() => {
                  setEditableCode(puzzle.code);
                  setRunOutput(null);
                  setRunnerOpen((prev) => !prev);
                }}
                className="h-7 gap-1 px-2.5 text-[11px]"
              >
                <Terminal className="h-3 w-3" />
                <span>{runnerOpen ? 'Hide Sandbox' : 'Run & Break It'}</span>
              </Button>
            </div>
          </div>

          <p className="text-xs leading-relaxed text-foreground">
            {puzzle.whyItHappens}
          </p>
          <p className="font-mono text-[11px] text-muted-foreground">
            {puzzle.specNote}
          </p>

          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border/60 pt-2.5 text-[11px]">
            <span className="text-muted-foreground">
              Experiment: {puzzle.tryBreakingPrompt}
            </span>
            <Link
              href={`/javascript/${puzzle.relatedLessonSlug}`}
              className="inline-flex items-center gap-1 font-medium text-accent hover:underline"
            >
              <span>Deep Dive: {puzzle.relatedLessonLabel}</span>
              <ArrowRight className="h-3 w-3" />
            </Link>
          </div>

          {/* Inline Live Web Worker Experiment */}
          {runnerOpen ? (
            <div className="space-y-2 rounded-md border border-border bg-background p-3">
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-[11px] font-medium text-muted-foreground">
                  Live Web Worker Sandbox (2s timeout)
                </span>
                <div className="flex items-center gap-1.5">
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={() => {
                      setEditableCode(puzzle.code);
                      setRunOutput(null);
                    }}
                    className="h-7 gap-1 px-2 text-[11px]"
                  >
                    <RotateCcw className="h-3 w-3" />
                    Reset
                  </Button>
                  <Button
                    type="button"
                    size="sm"
                    disabled={running}
                    onClick={() => void handleRunCode()}
                    className="h-7 gap-1 px-2.5 text-[11px]"
                  >
                    <Play className="h-3 w-3" />
                    {running ? 'Running…' : 'Run Code'}
                  </Button>
                </div>
              </div>
              <textarea
                value={editableCode}
                onChange={(e) => setEditableCode(e.target.value)}
                rows={Math.max(4, editableCode.split('\n').length + 1)}
                spellCheck={false}
                aria-label="Editable daily puzzle code"
                className="w-full rounded-sm border border-border bg-surface-subtle/50 p-2.5 font-mono text-xs text-foreground focus:outline-none focus:ring-1 focus:ring-accent"
              />
              {runOutput ? (
                <div className="rounded-sm border border-border bg-surface p-2.5 font-mono text-xs">
                  {runOutput.error ? (
                    <p className="text-rose-600 dark:text-rose-400">
                      Error: {runOutput.error}
                    </p>
                  ) : runOutput.logs.length > 0 ? (
                    runOutput.logs.map((line, i) => (
                      <div key={i} className="text-foreground">
                        &gt; {line}
                      </div>
                    ))
                  ) : (
                    <p className="text-muted-foreground">(No console output)</p>
                  )}
                </div>
              ) : null}
            </div>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
