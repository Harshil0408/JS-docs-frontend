'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  ArrowRight,
  CalendarClock,
  CheckCircle2,
  FlaskConical,
  RefreshCw,
  Sparkles,
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import type { QuestionDistributionConfig } from '@/content/types';
import { ChallengeRunnerLazy } from '@/features/challenges/components/ChallengeRunnerLazy';
import { PracticeSessionLazy } from '@/features/practice/components/PracticeSessionLazy';
import type { RevisionReason } from '@/features/revision/lib/revision-scheduler';
import { useLearningStore } from '@/stores/useLearningStore';
import type { ChallengeDefinition } from '@/types/curriculum';
import { cn } from '@/lib/utils/cn';

export interface RevisionQueueItemPayload {
  topicId: string;
  topicTitle: string;
  topicHref: string;
  moduleCode: string;
  shortProblem: string;
  internalMechanism: string;
  reason: RevisionReason;
  missedQuestionIds: string[];
  missedConcepts: string[];
  nextDueAt: string | null;
  intervalDays: number;
  lastPracticePct: number | null;
  challenges: ChallengeDefinition[];
  practiceBankMeta: {
    totalQuestions: number;
    distribution: QuestionDistributionConfig;
  };
}

function reasonBadge(reason: RevisionReason) {
  switch (reason) {
    case 'weak_practice':
      return { label: 'Low Quiz Score', variant: 'danger' as const };
    case 'recall_due':
      return { label: 'Spaced Review Due', variant: 'warning' as const };
    case 'flagged':
      return { label: 'Flagged for Review', variant: 'info' as const };
    case 'unsolved_challenge':
      return { label: 'Unsolved Challenge', variant: 'accent' as const };
    case 'mastered':
      return { label: 'Mastered', variant: 'success' as const };
  }
}

export function RevisionDrillClient({
  candidates,
}: {
  candidates: RevisionQueueItemPayload[];
}) {
  const router = useRouter();
  const topicProgress = useLearningStore((s) => s.topicProgress);
  const recordRevisionPass = useLearningStore((s) => s.recordRevisionPass);
  const toggleNeedsRevision = useLearningStore((s) => s.toggleNeedsRevision);

  const [selectedTopicId, setSelectedTopicId] = useState<string>(
    candidates[0]?.topicId ?? ''
  );
  const [drillMode, setDrillMode] = useState<'questions' | 'challenge'>(
    'questions'
  );

  const activeCandidate =
    candidates.find((c) => c.topicId === selectedTopicId) ?? candidates[0] ?? null;

  const dueCount = candidates.filter((c) => c.reason !== 'mastered').length;
  const scheduledUpcoming = candidates.filter(
    (c) => Boolean(c.nextDueAt) && c.reason === 'mastered'
  ).length;

  return (
    <div className="space-y-5">
      <header className="flex flex-wrap items-center justify-between gap-3 border-b border-border pb-4">
        <div className="min-w-0 space-y-1">
          <div className="flex items-center gap-2">
            <RefreshCw className="h-4 w-4 shrink-0 text-amber-500" />
            <h1 className="text-xl font-semibold tracking-tight text-foreground">
              Spaced Revision Queue
            </h1>
          </div>
          <p className="text-xs text-muted-foreground">
            Intervals auto-schedule (`1d → 3d → 7d → 14d`) based on your randomized
            practice accuracy and unsolved challenges.
          </p>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          <Badge variant={dueCount > 0 ? 'warning' : 'success'}>
            {dueCount} due now
          </Badge>
          <Badge variant="outline">{scheduledUpcoming} scheduled</Badge>
        </div>
      </header>

      {candidates.length === 0 ? (
        <section className="rounded-md border border-border bg-surface p-8 text-center space-y-3">
          <CheckCircle2 className="mx-auto h-8 w-8 text-emerald-500" />
          <h2 className="text-sm font-semibold text-foreground">
            Your revision queue is clear
          </h2>
          <p className="mx-auto max-w-md text-xs text-muted-foreground">
            Topics appear here when you flag them for revision, miss practice quiz
            concepts, leave coding challenges unsolved, or hit their spaced-repetition date.
          </p>
          <Link
            href="/dashboard"
            className="inline-flex h-8 items-center gap-1.5 rounded-md border border-border bg-surface-subtle px-3 text-xs font-medium text-foreground hover:bg-surface"
          >
            Browse Curriculum Roadmap →
          </Link>
        </section>
      ) : (
        <div className="grid gap-4 lg:grid-cols-[330px_minmax(0,1fr)]">
          {/* Left Priority Queue */}
          <div className="min-w-0 space-y-2.5">
            {candidates.map((item) => {
              const badge = reasonBadge(item.reason);
              const rec = topicProgress[item.topicId];
              const isSelected = activeCandidate?.topicId === item.topicId;

              return (
                <div
                  key={item.topicId}
                  className={cn(
                    'rounded-md border p-3 space-y-2 transition-colors',
                    isSelected
                      ? 'border-accent bg-accent/5'
                      : 'border-border bg-surface hover:bg-surface-subtle/40'
                  )}
                >
                  <button
                    type="button"
                    onClick={() => setSelectedTopicId(item.topicId)}
                    className="w-full text-left space-y-1 cursor-pointer"
                  >
                    <div className="flex flex-wrap items-center gap-1.5">
                      <Badge variant="outline" className="text-[10px]">
                        {item.moduleCode}
                      </Badge>
                      <Badge variant={badge.variant} className="text-[10px]">
                        {badge.label}
                      </Badge>
                    </div>

                    <p className="text-xs font-semibold text-foreground">
                      {item.topicTitle}
                    </p>
                    <p className="line-clamp-2 text-[11px] text-muted-foreground">
                      {item.shortProblem}
                    </p>
                  </button>

                  {item.nextDueAt ? (
                    <div className="flex items-center gap-1.5 text-[10px] font-mono text-muted-foreground">
                      <CalendarClock className="h-3 w-3 shrink-0" />
                      <span>
                        Interval {item.intervalDays}d · Last score{' '}
                        {item.lastPracticePct ?? '—'}%
                      </span>
                    </div>
                  ) : null}

                  <div className="flex flex-wrap items-center gap-1.5 pt-1 border-t border-border/60">
                    <Button
                      type="button"
                      size="sm"
                      variant={isSelected ? 'default' : 'outline'}
                      onClick={() => setSelectedTopicId(item.topicId)}
                      className="h-7 px-2.5 text-[11px]"
                    >
                      Recall Drill
                    </Button>

                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      onClick={() => {
                        recordRevisionPass(item.topicId, 100);
                        router.refresh();
                      }}
                      className="h-7 px-2.5 text-[11px]"
                    >
                      <CheckCircle2 className="h-3 w-3 text-emerald-500" />
                      Mark Reviewed
                    </Button>

                    <Button
                      type="button"
                      size="sm"
                      variant="ghost"
                      onClick={() => toggleNeedsRevision(item.topicId)}
                      className="h-7 px-2 text-[11px]"
                    >
                      {rec?.needsRevision ? 'Unflag' : 'Flag'}
                    </Button>

                    <Link
                      href={item.topicHref}
                      className="ml-auto inline-flex items-center gap-1 text-[11px] font-medium text-accent hover:underline"
                    >
                      <span>Open Lab</span>
                      <ArrowRight className="h-3 w-3" />
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Right Targeted Recall Panel */}
          <div className="min-w-0 space-y-4">
            {activeCandidate ? (
              <>
                <div className="flex flex-wrap items-center justify-between gap-3 rounded-md border border-border bg-surface p-3.5">
                  <div className="min-w-0 space-y-0.5">
                    <span className="font-mono text-[10px] uppercase text-accent">
                      Targeted Active Recall Drill
                    </span>
                    <h2 className="break-words text-sm font-semibold text-foreground">
                      {activeCandidate.topicTitle}
                    </h2>
                    <p className="break-words text-xs text-muted-foreground">
                      {activeCandidate.missedConcepts.length > 0
                        ? `Focusing on missed concepts: ${activeCandidate.missedConcepts.join(', ')}`
                        : activeCandidate.internalMechanism}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-1.5">
                    <Button
                      type="button"
                      size="sm"
                      variant={drillMode === 'questions' ? 'default' : 'outline'}
                      onClick={() => setDrillMode('questions')}
                    >
                      <Sparkles className="h-3.5 w-3.5" />
                      <span>Question Drill (5Q)</span>
                    </Button>
                    <Button
                      type="button"
                      size="sm"
                      variant={drillMode === 'challenge' ? 'default' : 'outline'}
                      onClick={() => setDrillMode('challenge')}
                    >
                      <FlaskConical className="h-3.5 w-3.5" />
                      <span>Code Challenge</span>
                    </Button>
                  </div>
                </div>

                {drillMode === 'questions' ? (
                  <PracticeSessionLazy
                    key={`drill-q-${activeCandidate.topicId}`}
                    topicId={activeCandidate.topicId}
                    topicTitle={activeCandidate.topicTitle}
                    totalBankQuestions={
                      activeCandidate.practiceBankMeta.totalQuestions
                    }
                    distribution={activeCandidate.practiceBankMeta.distribution}
                    preferredQuestionIds={activeCandidate.missedQuestionIds}
                    onSessionCompleted={(scorePct) => {
                      recordRevisionPass(activeCandidate.topicId, scorePct);
                      router.refresh();
                    }}
                  />
                ) : (
                  <ChallengeRunnerLazy
                    key={`drill-ch-${activeCandidate.topicId}`}
                    topicId={activeCandidate.topicId}
                    challenges={activeCandidate.challenges}
                  />
                )}
              </>
            ) : null}
          </div>
        </div>
      )}
    </div>
  );
}
