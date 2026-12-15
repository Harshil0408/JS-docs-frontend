'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  CheckCircle2,
  Flame,
  Play,
  RefreshCw,
  Terminal,
  Timer,
  Trophy,
  XCircle,
  Zap,
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import type { FeedCardItem, FeedFilter } from '@/features/engagement/types';
import { runCodeSnippetInWorker } from '@/features/challenges/lib/challenge-evaluator';
import { useLearningStore } from '@/stores/useLearningStore';
import { cn } from '@/lib/utils/cn';

const FILTER_OPTIONS: { id: FeedFilter; label: string }[] = [
  { id: 'all', label: 'All Mix' },
  { id: 'predict-output', label: 'Predict Output' },
  { id: 'find-bug', label: 'Spot the Bug' },
  { id: 'async-closures', label: 'Async & Closures' },
  { id: 'weak-spots', label: 'My Weak Spots' },
];

interface QuickFireFeedClientProps {
  initialCards: FeedCardItem[];
  totalPoolSize: number;
}

export function QuickFireFeedClient({
  initialCards,
  totalPoolSize,
}: QuickFireFeedClientProps) {
  const feedStats = useLearningStore((s) => s.feedStats);
  const recordFeedAnswer = useLearningStore((s) => s.recordFeedAnswer);

  const [filter, setFilter] = useState<FeedFilter>('all');
  const [cards, setCards] = useState<FeedCardItem[]>(initialCards);
  const [loadingDeck, setLoadingDeck] = useState(false);
  const [index, setIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [combo, setCombo] = useState(0);
  const [sessionAnswered, setSessionAnswered] = useState(0);
  const [sessionCorrect, setSessionCorrect] = useState(0);

  // 60-Second Blitz Mode
  const [blitzActive, setBlitzActive] = useState(false);
  const [blitzSecondsLeft, setBlitzSecondsLeft] = useState(60);
  const [blitzScore, setBlitzScore] = useState(0);
  const [blitzFinished, setBlitzFinished] = useState(false);

  // Inline quick sandbox runner for snippet cards
  const [runOutput, setRunOutput] = useState<{
    logs: string[];
    error: string | null;
  } | null>(null);
  const [runningCode, setRunningCode] = useState(false);

  const currentCard = cards[index] ?? null;

  const loadDeck = useCallback(async (nextFilter: FeedFilter) => {
    setLoadingDeck(true);
    try {
      const res = await fetch(
        `/api/feed/cards?filter=${encodeURIComponent(nextFilter)}&limit=30&seed=${Date.now()}`,
        { cache: 'no-store' }
      );
      if (res.ok) {
        const data = (await res.json()) as { cards: FeedCardItem[] };
        setCards(data.cards);
        setIndex(0);
        setSelectedOption(null);
        setRunOutput(null);
      }
    } finally {
      setLoadingDeck(false);
    }
  }, []);

  const handleFilterChange = (nextFilter: FeedFilter) => {
    setFilter(nextFilter);
    setBlitzActive(false);
    setBlitzFinished(false);
    void loadDeck(nextFilter);
  };

  const startBlitz = () => {
    setBlitzActive(true);
    setBlitzFinished(false);
    setBlitzSecondsLeft(60);
    setBlitzScore(0);
    setCombo(0);
    setSelectedOption(null);
    setRunOutput(null);
    void loadDeck(filter === 'weak-spots' ? 'all' : filter);
  };

  // Blitz countdown timer
  useEffect(() => {
    if (!blitzActive || blitzFinished) return;
    const timer = window.setInterval(() => {
      setBlitzSecondsLeft((prev) => {
        if (prev <= 1) {
          setBlitzActive(false);
          setBlitzFinished(true);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [blitzActive, blitzFinished]);

  const handleNext = useCallback(() => {
    setSelectedOption(null);
    setRunOutput(null);
    if (index + 1 < cards.length) {
      setIndex((i) => i + 1);
    } else {
      void loadDeck(filter);
    }
  }, [index, cards.length, filter, loadDeck]);

  const handleAnswer = useCallback(
    (optionIdx: number) => {
      if (!currentCard || selectedOption !== null || blitzFinished) return;
      const correct = optionIdx === currentCard.correctOptionIndex;
      const nextCombo = correct ? combo + 1 : 0;
      const nextBlitz = blitzActive
        ? blitzScore + (correct ? 1 : 0)
        : undefined;

      setSelectedOption(optionIdx);
      setCombo(nextCombo);
      setSessionAnswered((n) => n + 1);
      if (correct) {
        setSessionCorrect((n) => n + 1);
        if (blitzActive) setBlitzScore((s) => s + 1);
      }

      recordFeedAnswer({
        questionId: currentCard.id,
        topicId: currentCard.topicId,
        conceptTag: currentCard.conceptTag,
        type: currentCard.type,
        difficulty: currentCard.difficulty,
        correct,
        currentCombo: nextCombo,
        blitzScore: nextBlitz,
      });
    },
    [
      currentCard,
      selectedOption,
      blitzFinished,
      combo,
      blitzActive,
      blitzScore,
      recordFeedAnswer,
    ]
  );

  const handleRunSnippet = useCallback(async () => {
    if (!currentCard?.codeSnippet) return;
    setRunningCode(true);
    try {
      const res = await runCodeSnippetInWorker(currentCard.codeSnippet);
      setRunOutput({
        logs: res.logs,
        error: res.timedOut ? 'Timed out (2s)' : (res.error ?? null),
      });
    } finally {
      setRunningCode(false);
    }
  }, [currentCard]);

  // Keyboard-first shortcuts: 1-4 answer, Enter/Space/ArrowRight next, R run snippet
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLTextAreaElement
      ) {
        return;
      }
      if (selectedOption === null && currentCard && !blitzFinished) {
        if (e.key >= '1' && e.key <= '4') {
          const idx = Number(e.key) - 1;
          if (idx < currentCard.options.length) {
            e.preventDefault();
            handleAnswer(idx);
          }
        }
      } else if (
        selectedOption !== null &&
        (e.key === 'Enter' || e.key === ' ' || e.key === 'ArrowRight')
      ) {
        e.preventDefault();
        handleNext();
      }

      if (
        (e.key === 'r' || e.key === 'R') &&
        selectedOption !== null &&
        currentCard?.codeSnippet
      ) {
        e.preventDefault();
        void handleRunSnippet();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    selectedOption,
    currentCard,
    blitzFinished,
    handleAnswer,
    handleNext,
    handleRunSnippet,
  ]);

  return (
    <div className="space-y-5">
      {/* Header & Live Stats */}
      <header className="flex flex-wrap items-end justify-between gap-4 border-b border-border pb-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <Zap className="h-4 w-4 text-accent" />
            <h1 className="text-xl font-semibold tracking-tight text-foreground">
              Quick-Fire Code Feed
            </h1>
            <Badge variant="outline" className="font-mono text-[10px]">
              {totalPoolSize} live cards
            </Badge>
          </div>
          <p className="max-w-2xl text-xs text-muted-foreground">
            Built for 2-minute work breaks. Tap{' '}
            <kbd className="rounded border border-border px-1 font-mono text-[10px]">
              1–4
            </kbd>{' '}
            to answer and{' '}
            <kbd className="rounded border border-border px-1 font-mono text-[10px]">
              Space
            </kbd>{' '}
            for the next card. Missed cards automatically enter your Spaced
            Review Queue.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-3 rounded-md border border-border bg-surface px-3 py-1.5 font-mono text-[11px]">
            <span className="inline-flex items-center gap-1 text-amber-600 dark:text-amber-300">
              <Flame className="h-3.5 w-3.5" />
              Combo: {combo}
            </span>
            <span className="text-border">|</span>
            <span className="text-muted-foreground">
              Best:{' '}
              <strong className="text-foreground">
                {Math.max(feedStats?.bestCombo ?? 0, combo)}
              </strong>
            </span>
            <span className="text-border">|</span>
            <span className="text-muted-foreground">
              Blitz PB:{' '}
              <strong className="text-foreground">
                {Math.max(feedStats?.bestBlitzScore ?? 0, blitzScore)}
              </strong>
            </span>
          </div>

          <Button
            type="button"
            size="sm"
            variant={blitzActive ? 'secondary' : 'default'}
            onClick={startBlitz}
            className="gap-1.5"
          >
            <Timer className="h-3.5 w-3.5" />
            <span>
              {blitzActive ? `Blitz: ${blitzSecondsLeft}s` : '60s Blitz Mode'}
            </span>
          </Button>
        </div>
      </header>

      {/* Filter Pills */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-1.5">
          {FILTER_OPTIONS.map((opt) => (
            <button
              key={opt.id}
              type="button"
              onClick={() => handleFilterChange(opt.id)}
              className={cn(
                'cursor-pointer rounded-md border px-3 py-1.5 text-xs font-medium transition-colors',
                filter === opt.id
                  ? 'border-accent bg-accent/10 text-foreground'
                  : 'border-border bg-surface text-muted-foreground hover:text-foreground'
              )}
            >
              {opt.label}
            </button>
          ))}
        </div>

        <Button
          type="button"
          size="sm"
          variant="outline"
          onClick={() => void loadDeck(filter)}
          disabled={loadingDeck}
          className="h-8 gap-1.5 text-xs"
        >
          <RefreshCw className={cn('h-3.5 w-3.5', loadingDeck && 'animate-spin')} />
          <span>Fresh Deck</span>
        </Button>
      </div>

      {/* Blitz Countdown Bar */}
      {blitzActive ? (
        <div className="space-y-1.5 rounded-md border border-accent/40 bg-accent/5 p-3">
          <div className="flex items-center justify-between font-mono text-xs">
            <span className="font-semibold text-accent">
              60-Second Blitz Active · Score: {blitzScore}
            </span>
            <span className="font-semibold text-foreground">
              {blitzSecondsLeft}s remaining
            </span>
          </div>
          <div className="h-1.5 w-full overflow-hidden rounded-full bg-border">
            <div
              className="h-full bg-accent transition-all duration-1000 ease-linear"
              style={{ width: `${(blitzSecondsLeft / 60) * 100}%` }}
            />
          </div>
        </div>
      ) : null}

      {/* Blitz Complete Summary */}
      {blitzFinished ? (
        <section className="rounded-md border border-accent/40 bg-surface p-6 text-center space-y-4">
          <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-full border border-accent/30 bg-accent/10 text-accent">
            <Trophy className="h-5 w-5" />
          </div>
          <div className="space-y-1">
            <h2 className="text-lg font-semibold text-foreground">
              60-Second Blitz Complete!
            </h2>
            <p className="text-xs text-muted-foreground">
              You scored <strong className="text-foreground">{blitzScore}</strong>{' '}
              correct answers in 60 seconds (Personal Best:{' '}
              <strong className="text-foreground">
                {Math.max(feedStats?.bestBlitzScore ?? 0, blitzScore)}
              </strong>
              ).
            </p>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-2">
            <Button type="button" size="sm" onClick={startBlitz}>
              Play Another 60s Blitz
            </Button>
            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={() => setBlitzFinished(false)}
            >
              Back to Calm Feed
            </Button>
          </div>
        </section>
      ) : loadingDeck ? (
        <div className="rounded-md border border-border bg-surface p-8 text-center text-xs text-muted-foreground">
          Shuffling fresh questions from your curriculum…
        </div>
      ) : !currentCard ? (
        <div className="rounded-md border border-border bg-surface p-8 text-center space-y-3">
          <p className="text-sm font-medium text-foreground">
            {filter === 'weak-spots'
              ? 'No weak spots queued right now!'
              : 'No cards available for this filter.'}
          </p>
          <p className="text-xs text-muted-foreground">
            {filter === 'weak-spots'
              ? 'Great work — switch to All Mix to keep sharpening your reflexes.'
              : 'Try switching back to All Mix.'}
          </p>
          <Button
            type="button"
            size="sm"
            onClick={() => handleFilterChange('all')}
          >
            Switch to All Mix
          </Button>
        </div>
      ) : (
        /* Active Feed Card */
        <article className="mx-auto max-w-3xl rounded-md border border-border bg-surface p-5 sm:p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border pb-3">
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="accent" className="uppercase text-[10px]">
                {currentCard.type.replace('-', ' ')}
              </Badge>
              <Badge variant="outline" className="text-[10px] capitalize">
                {currentCard.difficulty}
              </Badge>
              {currentCard.isWeakSpot ? (
                <Badge variant="warning" className="text-[10px]">
                  Weak Spot Return
                </Badge>
              ) : null}
              <span className="font-mono text-[11px] text-muted-foreground">
                {currentCard.conceptTag}
              </span>
            </div>
            <span className="font-mono text-[11px] text-muted-foreground">
              Card {index + 1}/{cards.length} · Session {sessionCorrect}/
              {sessionAnswered}
            </span>
          </div>

          <h2 className="text-sm font-semibold leading-relaxed text-foreground sm:text-base">
            {currentCard.prompt}
          </h2>

          {currentCard.codeSnippet ? (
            <pre className="overflow-x-auto rounded-md border border-border bg-surface-subtle/60 p-3.5 font-mono text-xs leading-relaxed text-foreground">
              <code>{currentCard.codeSnippet}</code>
            </pre>
          ) : null}

          <div className="grid gap-2">
            {currentCard.options.map((option, optIdx) => {
              const isChosen = selectedOption === optIdx;
              const isRight = optIdx === currentCard.correctOptionIndex;
              const revealed = selectedOption !== null;

              return (
                <button
                  key={`${currentCard.id}-${optIdx}`}
                  type="button"
                  disabled={revealed}
                  onClick={() => handleAnswer(optIdx)}
                  className={cn(
                    'flex items-start justify-between gap-3 rounded-md border px-3.5 py-2.5 text-left text-xs transition-colors',
                    !revealed &&
                      'cursor-pointer border-border bg-background hover:border-accent/60 hover:bg-surface-subtle/60 text-foreground',
                    revealed &&
                      isRight &&
                      'border-emerald-500/60 bg-emerald-500/10 text-emerald-800 dark:text-emerald-200',
                    revealed &&
                      isChosen &&
                      !isRight &&
                      'border-rose-500/60 bg-rose-500/10 text-rose-800 dark:text-rose-200',
                    revealed &&
                      !isChosen &&
                      !isRight &&
                      'border-border/50 bg-surface-subtle/20 text-muted-foreground opacity-65'
                  )}
                >
                  <span className="flex items-start gap-2.5">
                    <span className="mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-sm border border-border bg-surface font-mono text-[10px] font-semibold">
                      {optIdx + 1}
                    </span>
                    <span className="font-mono leading-relaxed">{option}</span>
                  </span>
                  {revealed && isRight ? (
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-500" />
                  ) : revealed && isChosen && !isRight ? (
                    <XCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-500" />
                  ) : null}
                </button>
              );
            })}
          </div>

          {selectedOption !== null ? (
            <div className="space-y-3 rounded-md border border-border bg-surface-subtle/40 p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span
                  className={cn(
                    'text-xs font-semibold',
                    selectedOption === currentCard.correctOptionIndex
                      ? 'text-emerald-700 dark:text-emerald-300'
                      : 'text-amber-700 dark:text-amber-300'
                  )}
                >
                  {selectedOption === currentCard.correctOptionIndex
                    ? combo >= 3
                      ? `Correct! ${combo}× combo streak`
                      : 'Correct!'
                    : 'Added to your Review Queue so you master it next time.'}
                </span>

                <div className="flex items-center gap-2">
                  {currentCard.codeSnippet ? (
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      disabled={runningCode}
                      onClick={() => void handleRunSnippet()}
                      className="h-7 gap-1 px-2.5 text-[11px]"
                    >
                      <Terminal className="h-3 w-3" />
                      <span>{runningCode ? 'Running…' : 'Verify in Worker (R)'}</span>
                    </Button>
                  ) : null}
                  <Button
                    type="button"
                    size="sm"
                    onClick={handleNext}
                    className="h-7 gap-1 px-3 text-xs"
                  >
                    <span>Next Card</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Button>
                </div>
              </div>

              <p className="text-xs leading-relaxed text-foreground">
                {currentCard.explanation}
              </p>

              {runOutput ? (
                <div className="rounded-sm border border-border bg-background p-2.5 font-mono text-[11px]">
                  <div className="mb-1 flex items-center gap-1 text-[10px] text-muted-foreground">
                    <Play className="h-2.5 w-2.5" />
                    <span>Actual Web Worker Output</span>
                  </div>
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

              <div className="flex items-center justify-between border-t border-border/60 pt-2 text-[11px] text-muted-foreground">
                <span>Topic: {currentCard.topicTitle}</span>
                <Link
                  href={currentCard.topicHref}
                  className="font-medium text-accent hover:underline"
                >
                  Open Full Lesson →
                </Link>
              </div>
            </div>
          ) : null}
        </article>
      )}
    </div>
  );
}
