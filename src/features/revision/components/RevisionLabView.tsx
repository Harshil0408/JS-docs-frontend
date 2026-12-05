'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  CalendarClock,
  CheckCircle2,
  FlaskConical,
  Play,
  RefreshCw,
  Sparkles,
} from 'lucide-react';
import { AppShell } from '@/components/layout/AppShell';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { getAllTopics, getModuleForTopic, getTopicHref } from '@/config/curriculum';
import { getTopicContentBundle } from '@/content/week-1';
import { ChallengeRunner } from '@/features/challenges/components/ChallengeRunner';
import { PracticeSessionView } from '@/features/practice/components/PracticeSessionView';
import { getRevisionCandidates } from '@/features/revision/lib/revision-scheduler';
import { useLearningStore } from '@/stores/useLearningStore';
import { cn } from '@/lib/utils/cn';

const REASON_LABELS = {
  flagged: { label: 'Flagged', variant: 'warning' as const },
  weak_practice: { label: 'Weak Practice', variant: 'danger' as const },
  recall_due: { label: 'Recall Due', variant: 'info' as const },
  unsolved_challenge: { label: 'Unsolved Challenge', variant: 'accent' as const },
  mastered: { label: 'Scheduled Later', variant: 'success' as const },
};

export function RevisionLabView() {
  const topicProgress = useLearningStore((s) => s.topicProgress);
  const challengeAttempts = useLearningStore((s) => s.challengeAttempts);
  const practiceSessions = useLearningStore((s) => s.practiceSessions);
  const questionHistory = useLearningStore((s) => s.questionHistory);
  const revisionSchedule = useLearningStore((s) => s.revisionSchedule);
  const recordRevisionPass = useLearningStore((s) => s.recordRevisionPass);
  const toggleNeedsRevision = useLearningStore((s) => s.toggleNeedsRevision);

  const allTopics = useMemo(() => getAllTopics(), []);

  const candidates = useMemo(
    () =>
      getRevisionCandidates({
        topics: allTopics,
        topicProgress,
        challengeAttempts,
        practiceSessions,
        questionHistory,
        revisionSchedule,
      }),
    [
      allTopics,
      challengeAttempts,
      practiceSessions,
      questionHistory,
      revisionSchedule,
      topicProgress,
    ]
  );

  const [activeDrillTopicId, setActiveDrillTopicId] = useState<string | null>(
    null
  );
  const [drillMode, setDrillMode] = useState<'questions' | 'challenge'>(
    'questions'
  );

  const resolvedDrillCandidate =
    candidates.find((c) => c.topic.id === activeDrillTopicId) ?? candidates[0];

  const resolvedBundle = resolvedDrillCandidate
    ? getTopicContentBundle(resolvedDrillCandidate.topic.id)
    : undefined;

  return (
    <AppShell breadcrumb="Revision & Active Recall">
      <div className="space-y-6">
        <header className="space-y-1.5 border-b border-border pb-4">
          <div className="flex items-center gap-2">
            <RefreshCw className="h-4 w-4 text-amber-500" />
            <h1 className="text-xl font-semibold tracking-tight text-foreground">
              Smart Spaced-Repetition &amp; Active Recall Lab
            </h1>
          </div>
          <p className="text-xs leading-relaxed text-muted-foreground">
            Automatically surfaces missed questions, weak concepts, due spaced intervals (1d → 3d → 7d → 14d), and incomplete challenges—drill actively rather than re-reading notes.
          </p>
        </header>

        {candidates.length === 0 ? (
          <div className="rounded-md border border-border bg-surface p-6 text-center space-y-2">
            <p className="text-xs font-medium text-foreground">
              Your spaced-repetition queue is currently clear.
            </p>
            <p className="text-xs text-muted-foreground">
              Run practice sessions, complete challenges, or flag topics as{' '}
              <span className="font-medium text-foreground">Revise</span> in Week 1 to schedule targeted recall drills automatically.
            </p>
            <div className="pt-2">
              <Link
                href="/roadmap/week-1/execution-contexts"
                className="inline-flex h-8 items-center gap-1.5 rounded-md bg-accent px-3 text-xs font-medium text-accent-foreground hover:bg-accent/90"
              >
                <span>Open First Topic Lab</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>
        ) : (
          <div className="grid gap-5 lg:grid-cols-12">
            {/* Revision Candidate List */}
            <div className="min-w-0 lg:col-span-5 space-y-2.5">
              <div className="flex items-center justify-between">
                <h2 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  Prioritized Queue ({candidates.length})
                </h2>
              </div>

              <div className="divide-y divide-border rounded-md border border-border bg-surface">
                {candidates.map((cand) => {
                  const mod = getModuleForTopic(cand.topic.id);
                  const isSelected =
                    resolvedDrillCandidate?.topic.id === cand.topic.id;
                  const meta = REASON_LABELS[cand.reason];

                  return (
                    <div
                      key={cand.topic.id}
                      className={cn(
                        'p-3 space-y-2 transition-colors',
                        isSelected ? 'bg-surface-subtle/65' : ''
                      )}
                    >
                      <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
                        <div className="space-y-1 min-w-0">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <Badge variant="outline">{mod?.code}</Badge>
                            <Badge variant={meta.variant}>{meta.label}</Badge>
                            <span className="inline-flex items-center gap-1 font-mono text-[10px] text-muted-foreground">
                              <CalendarClock className="h-3 w-3" />
                              {cand.intervalDays}d
                            </span>
                          </div>
                          <p className="break-words text-xs font-semibold text-foreground pt-0.5">
                            {cand.topic.title}
                          </p>
                          <div className="flex flex-wrap items-center gap-2 font-mono text-[10px] text-muted-foreground">
                            <span>Reviews: {cand.revisionCount}</span>
                            {cand.lastPracticePct !== null ? (
                              <span>Last Practice: {cand.lastPracticePct}%</span>
                            ) : null}
                            {cand.missedQuestionIds.length > 0 ? (
                              <span className="text-rose-600 dark:text-rose-400">
                                {cand.missedQuestionIds.length} missed Qs
                              </span>
                            ) : null}
                          </div>

                          {cand.missedConcepts.length > 0 ? (
                            <div className="flex flex-wrap gap-1 pt-0.5">
                              {cand.missedConcepts.slice(0, 3).map((tag) => (
                                <span
                                  key={tag}
                                  className="rounded-xs border border-amber-500/30 bg-amber-500/10 px-1.5 py-0.5 font-mono text-[9px] text-amber-700 dark:text-amber-300"
                                >
                                  {tag}
                                </span>
                              ))}
                            </div>
                          ) : null}
                        </div>

                        <div className="flex shrink-0 items-center gap-1">
                          <Button
                            type="button"
                            size="sm"
                            variant={isSelected ? 'default' : 'outline'}
                            onClick={() => setActiveDrillTopicId(cand.topic.id)}
                          >
                            <Play className="h-3 w-3" />
                            Drill
                          </Button>
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                        <Link
                          href={getTopicHref(cand.topic)}
                          className="text-[11px] font-medium text-accent hover:underline"
                        >
                          Open lab &amp; guide →
                        </Link>
                        <div className="flex flex-wrap items-center gap-1.5">
                          <Button
                            type="button"
                            size="sm"
                            variant="ghost"
                            className="h-6 px-2 text-[11px]"
                            onClick={() => recordRevisionPass(cand.topic.id, 100)}
                          >
                            <CheckCircle2 className="h-3 w-3 text-emerald-500" />
                            Advance Interval
                          </Button>
                          {cand.reason === 'flagged' ? (
                            <Button
                              type="button"
                              size="sm"
                              variant="ghost"
                              className="h-6 px-2 text-[11px]"
                              onClick={() => toggleNeedsRevision(cand.topic.id)}
                            >
                              Unflag
                            </Button>
                          ) : null}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Active Practical Drill Panel */}
            <div className="min-w-0 lg:col-span-7 space-y-3">
              {resolvedDrillCandidate ? (
                <>
                  <div className="flex flex-wrap items-center justify-between gap-3 rounded-md border border-border bg-surface p-3.5">
                    <div className="min-w-0 space-y-0.5">
                      <span className="font-mono text-[10px] uppercase text-accent">
                        Targeted Active Recall Drill
                      </span>
                      <h2 className="break-words text-sm font-semibold text-foreground">
                        {resolvedDrillCandidate.topic.title}
                      </h2>
                      <p className="break-words text-xs text-muted-foreground">
                        {resolvedDrillCandidate.missedConcepts.length > 0
                          ? `Focusing on missed concepts: ${resolvedDrillCandidate.missedConcepts.join(', ')}`
                          : resolvedDrillCandidate.topic.internalMechanism}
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
                        Question Drill (5Q)
                      </Button>
                      <Button
                        type="button"
                        size="sm"
                        variant={drillMode === 'challenge' ? 'default' : 'outline'}
                        onClick={() => setDrillMode('challenge')}
                      >
                        <FlaskConical className="h-3.5 w-3.5" />
                        Code Challenge
                      </Button>
                    </div>
                  </div>

                  {drillMode === 'questions' && resolvedBundle ? (
                    <PracticeSessionView
                      key={`drill-q-${resolvedDrillCandidate.topic.id}`}
                      bundle={resolvedBundle}
                      topicTitle={resolvedDrillCandidate.topic.title}
                      preferredQuestionIds={
                        resolvedDrillCandidate.missedQuestionIds
                      }
                      onSessionCompleted={(scorePct) =>
                        recordRevisionPass(resolvedDrillCandidate.topic.id, scorePct)
                      }
                    />
                  ) : (
                    <ChallengeRunner
                      key={`drill-ch-${resolvedDrillCandidate.topic.id}`}
                      topicId={resolvedDrillCandidate.topic.id}
                      challengeIds={resolvedDrillCandidate.topic.challengeIds}
                    />
                  )}
                </>
              ) : null}
            </div>
          </div>
        )}
      </div>
    </AppShell>
  );
}
