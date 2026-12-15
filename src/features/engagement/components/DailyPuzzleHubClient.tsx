'use client';

import { useState } from 'react';
import Link from 'next/link';
import { CalendarDays, CheckCircle2, Flame, XCircle, Zap } from 'lucide-react';
import {
  getDailyPuzzleForDate,
  getRecentDailyDates,
  getTodayDateKey,
} from '@/features/engagement/data/daily-puzzles';
import { DailyPuzzleCardClient } from '@/features/engagement/components/DailyPuzzleCardClient';
import { useLearningStore } from '@/stores/useLearningStore';
import { cn } from '@/lib/utils/cn';

export function DailyPuzzleHubClient() {
  const todayKey = getTodayDateKey();
  const recentDates = getRecentDailyDates(7);
  const [selectedDateKey, setSelectedDateKey] = useState(todayKey);

  const history = useLearningStore((s) => s.dailyPuzzleHistory ?? {});
  const totalAttempted = Object.keys(history).length;
  const totalCorrect = Object.values(history).filter((r) => r.correct).length;

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-4 border-b border-border pb-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <Flame className="h-4 w-4 text-accent" />
            <h1 className="text-xl font-semibold tracking-tight text-foreground">
              Daily 60-Second JS Brainteaser
            </h1>
          </div>
          <p className="max-w-2xl text-xs text-muted-foreground">
            One surprising JavaScript runtime puzzle every day. Predict the
            output in seconds, run and break it in a live Web Worker, and build
            sharp engineering intuition during short work breaks.
          </p>
        </div>

        <div className="flex items-center gap-3 text-xs">
          <div className="rounded-md border border-border bg-surface px-3 py-1.5 font-mono">
            <span className="text-muted-foreground">Solved: </span>
            <span className="font-semibold text-foreground">
              {totalCorrect}/{totalAttempted}
            </span>
          </div>
          <Link
            href="/feed"
            className="inline-flex h-8 items-center gap-1.5 rounded-md bg-accent px-3 text-xs font-semibold text-accent-foreground transition-opacity hover:opacity-90"
          >
            <Zap className="h-3.5 w-3.5" />
            <span>Play Quick-Fire Feed</span>
          </Link>
        </div>
      </header>

      <DailyPuzzleCardClient key={selectedDateKey} dateKey={selectedDateKey} variant="page" />

      {/* 7-Day Playable Archive */}
      <section className="space-y-3 rounded-md border border-border bg-surface p-4">
        <div className="flex items-center gap-2">
          <CalendarDays className="h-4 w-4 text-accent" />
          <h2 className="text-sm font-semibold text-foreground">
            Recent 7-Day Archive
          </h2>
        </div>

        <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
          {recentDates.map((dKey, idx) => {
            const p = getDailyPuzzleForDate(dKey);
            const rec = history[dKey];
            const isSelected = dKey === selectedDateKey;
            return (
              <button
                key={dKey}
                type="button"
                onClick={() => setSelectedDateKey(dKey)}
                className={cn(
                  'flex flex-col gap-1 rounded-md border p-3 text-left transition-colors cursor-pointer',
                  isSelected
                    ? 'border-accent bg-accent/10'
                    : 'border-border bg-background hover:border-accent/50'
                )}
              >
                <div className="flex items-center justify-between gap-2 text-[11px] font-mono text-muted-foreground">
                  <span>{idx === 0 ? 'Today' : dKey}</span>
                  {rec ? (
                    rec.correct ? (
                      <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" />
                    ) : (
                      <XCircle className="h-3.5 w-3.5 text-rose-500" />
                    )
                  ) : (
                    <span className="text-[10px]">Unplayed</span>
                  )}
                </div>
                <p className="truncate text-xs font-medium text-foreground">
                  #{p.number} {p.title}
                </p>
                <span className="text-[11px] text-muted-foreground">
                  {p.category}
                </span>
              </button>
            );
          })}
        </div>
      </section>
    </div>
  );
}
