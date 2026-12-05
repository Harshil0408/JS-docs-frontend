'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { ArrowRight, CheckCircle2, Play, RefreshCw } from 'lucide-react';
import { AppShell } from '@/components/layout/AppShell';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { getAllTopics, getModuleForTopic, getTopicHref } from '@/config/curriculum';
import { ChallengeRunner } from '@/features/challenges/components/ChallengeRunner';
import { getRevisionCandidates } from '@/features/revision/lib/revision-scheduler';
import { useLearningStore } from '@/stores/useLearningStore';
import { cn } from '@/lib/utils/cn';

export function RevisionLabView() {
  const topicProgress = useLearningStore((s) => s.topicProgress);
  const challengeAttempts = useLearningStore((s) => s.challengeAttempts);
  const recordRevisionPass = useLearningStore((s) => s.recordRevisionPass);
  const toggleNeedsRevision = useLearningStore((s) => s.toggleNeedsRevision);

  const allTopics = useMemo(() => getAllTopics(), []);

  const candidates = useMemo(
    () =>
      getRevisionCandidates({
        topics: allTopics,
        topicProgress,
        challengeAttempts,
      }),
    [allTopics, challengeAttempts, topicProgress]
  );

  const [activeDrillTopicId, setActiveDrillTopicId] = useState<string | null>(
    null
  );

  const resolvedDrillCandidate =
    candidates.find((c) => c.topic.id === activeDrillTopicId) ?? candidates[0];

  return (
    <AppShell breadcrumb="Revision & Active Recall">
      <div className="space-y-6">
        <header className="space-y-1.5 border-b border-border pb-4">
          <div className="flex items-center gap-2">
            <RefreshCw className="h-4 w-4 text-amber-500" />
            <h1 className="text-xl font-semibold tracking-tight text-foreground">
              Revision & Active Recall Lab
            </h1>
          </div>
          <p className="text-xs leading-relaxed text-muted-foreground">
            Reinforce weak or previously understood concepts by solving practical debugging and implementation drills directly—without rereading long notes.
          </p>
        </header>

        {candidates.length === 0 ? (
          <div className="rounded-md border border-border bg-surface p-6 text-center space-y-2">
            <p className="text-xs font-medium text-foreground">
              Your revision queue is currently empty.
            </p>
            <p className="text-xs text-muted-foreground">
              Explore topics in Week 1 and mark concepts as{' '}
              <span className="font-medium text-foreground">Understood</span> or{' '}
              <span className="font-medium text-foreground">Revise</span> to bring them back here for spaced practical drills.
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
            <div className="lg:col-span-5 space-y-2.5">
              <div className="flex items-center justify-between">
                <h2 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  Concepts Due ({candidates.length})
                </h2>
              </div>

              <div className="divide-y divide-border rounded-md border border-border bg-surface">
                {candidates.map((cand) => {
                  const mod = getModuleForTopic(cand.topic.id);
                  const isSelected =
                    resolvedDrillCandidate?.topic.id === cand.topic.id;

                  return (
                    <div
                      key={cand.topic.id}
                      className={cn(
                        'p-3 space-y-2 transition-colors',
                        isSelected ? 'bg-surface-subtle/65' : ''
                      )}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="space-y-0.5 min-w-0">
                          <div className="flex items-center gap-1.5">
                            <Badge variant="outline">{mod?.code}</Badge>
                            <Badge
                              variant={
                                cand.reason === 'flagged'
                                  ? 'warning'
                                  : cand.reason === 'recall_due'
                                    ? 'info'
                                    : 'success'
                              }
                            >
                              {cand.reason === 'flagged'
                                ? 'Flagged'
                                : cand.reason === 'recall_due'
                                  ? 'Recall Due'
                                  : 'Mastered'}
                            </Badge>
                          </div>
                          <p className="truncate text-xs font-semibold text-foreground pt-0.5">
                            {cand.topic.title}
                          </p>
                          <p className="font-mono text-[10px] text-muted-foreground">
                            Reviews: {cand.revisionCount}
                          </p>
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

                      <div className="flex items-center justify-between gap-2 pt-1">
                        <Link
                          href={getTopicHref(cand.topic)}
                          className="text-[11px] font-medium text-accent hover:underline"
                        >
                          Open full visualizer →
                        </Link>
                        <div className="flex items-center gap-1.5">
                          <Button
                            type="button"
                            size="sm"
                            variant="ghost"
                            className="h-6 px-2 text-[11px]"
                            onClick={() => recordRevisionPass(cand.topic.id)}
                          >
                            <CheckCircle2 className="h-3 w-3 text-emerald-500" />
                            Mark Reviewed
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
            <div className="lg:col-span-7 space-y-3">
              {resolvedDrillCandidate ? (
                <>
                  <div className="flex flex-wrap items-center justify-between gap-2 rounded-md border border-border bg-surface p-3">
                    <div>
                      <span className="font-mono text-[10px] uppercase text-accent">
                        Active Recall Drill
                      </span>
                      <h2 className="text-sm font-semibold text-foreground">
                        {resolvedDrillCandidate.topic.title}
                      </h2>
                      <p className="text-xs text-muted-foreground">
                        {resolvedDrillCandidate.topic.internalMechanism}
                      </p>
                    </div>

                    <Button
                      type="button"
                      size="sm"
                      onClick={() =>
                        recordRevisionPass(resolvedDrillCandidate.topic.id)
                      }
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      Complete Revision Pass
                    </Button>
                  </div>

                  <ChallengeRunner
                    key={resolvedDrillCandidate.topic.id}
                    topicId={resolvedDrillCandidate.topic.id}
                    challengeIds={resolvedDrillCandidate.topic.challengeIds}
                  />
                </>
              ) : null}
            </div>
          </div>
        )}
      </div>
    </AppShell>
  );
}
