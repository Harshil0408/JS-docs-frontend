'use client';

import { useMemo } from 'react';
import {
  Activity,
  Bookmark,
  CheckCircle2,
  Cpu,
  Eye,
  Lightbulb,
  RefreshCw,
  Target,
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { AppTooltip } from '@/features/tooltips';
import { useLabSessionStore } from '@/stores/useLabSessionStore';
import { useLearningStore } from '@/stores/useLearningStore';
import type { TopicObservation } from '@/types/curriculum';
import { cn } from '@/lib/utils/cn';

export interface ContextualTopicMeta {
  id: string;
  title: string;
  learningObjectives: string[];
  thingsToNotice: TopicObservation[];
  challengeCount: number;
}

interface ContextualPanelProps {
  topicIds: string[];
  activeTopic?: ContextualTopicMeta | null;
}

export function ContextualPanel({ topicIds, activeTopic }: ContextualPanelProps) {
  const telemetry = useLabSessionStore((s) => s.telemetry);
  const topicProgress = useLearningStore((s) => s.topicProgress);
  const challengeAttempts = useLearningStore((s) => s.challengeAttempts);
  const toggleUnderstood = useLearningStore((s) => s.toggleUnderstood);
  const toggleBookmark = useLearningStore((s) => s.toggleBookmark);
  const toggleNeedsRevision = useLearningStore((s) => s.toggleNeedsRevision);

  const overallStats = useMemo(() => {
    const total = topicIds.length;
    let understood = 0;
    let explored = 0;
    for (const id of topicIds) {
      const rec = topicProgress[id];
      if (rec?.status === 'understood') understood += 1;
      else if (rec?.status === 'explored') explored += 1;
    }
    const percent = total > 0 ? Math.round((understood / total) * 100) : 0;
    const solvedChallenges = Object.values(challengeAttempts).filter(
      (c) => c.solved
    ).length;
    return { total, understood, explored, percent, solvedChallenges };
  }, [challengeAttempts, topicIds, topicProgress]);

  const activeRecord = activeTopic ? topicProgress[activeTopic.id] : undefined;
  const isUnderstood = activeRecord?.status === 'understood';
  const isBookmarked = Boolean(activeRecord?.bookmarked);
  const needsRevision = Boolean(activeRecord?.needsRevision);

  const openChallengesTab = () => {
    window.dispatchEvent(
      new CustomEvent('fml:switch-topic-tab', { detail: 'challenges' })
    );
  };

  return (
    <aside className="flex h-full flex-col bg-surface text-foreground">
      <div className="flex h-12 shrink-0 items-center justify-between border-b border-border px-3.5">
        <div className="flex items-center gap-2">
          <Activity className="h-3.5 w-3.5 text-accent" />
          <span className="text-xs font-semibold tracking-tight">
            Lab Context
          </span>
        </div>
        {activeTopic ? (
          <Badge variant={isUnderstood ? 'success' : 'default'}>
            {isUnderstood
              ? 'Understood'
              : activeRecord?.status === 'explored'
                ? 'In Progress'
                : 'New'}
          </Badge>
        ) : (
          <Badge variant="outline">Overview</Badge>
        )}
      </div>

      <div className="flex-1 space-y-4 overflow-y-auto p-3.5">
        {/* Progress & Mastery Controls */}
        <section className="space-y-2.5 rounded-md border border-border bg-surface-subtle/50 p-3">
          <div className="flex items-center justify-between text-xs">
            <AppTooltip
              content="Overall Roadmap Mastery"
              description={`${overallStats.understood} understood, ${overallStats.explored} explored out of ${overallStats.total} total lessons.`}
              placement="left"
            >
              <span tabIndex={0} className="cursor-help font-medium text-foreground">
                Roadmap Mastery
              </span>
            </AppTooltip>
            <span className="font-mono text-[11px] text-muted-foreground">
              {overallStats.understood}/{overallStats.total} ({overallStats.percent}%)
            </span>
          </div>
          <div className="h-1.5 w-full overflow-hidden rounded-full bg-border">
            <div
              className="h-full bg-accent transition-all duration-300"
              style={{ width: `${overallStats.percent}%` }}
            />
          </div>

          {activeTopic ? (
            <div className="grid grid-cols-1 gap-1.5 pt-1">
              <AppTooltip
                content={
                  isUnderstood
                    ? 'Unmark this lesson as understood'
                    : 'Mark this lesson as understood'
                }
                description="Updates your mastery counter and roadmap completion percentage."
                placement="left"
              >
                <Button
                  type="button"
                  size="sm"
                  variant={isUnderstood ? 'secondary' : 'default'}
                  onClick={() => toggleUnderstood(activeTopic.id)}
                  className="w-full justify-start"
                >
                  <CheckCircle2
                    className={cn(
                      'h-3.5 w-3.5',
                      isUnderstood ? 'text-emerald-500' : ''
                    )}
                  />
                  {isUnderstood ? 'Marked as Understood' : 'Mark as Understood'}
                </Button>
              </AppTooltip>

              <div className="grid grid-cols-2 gap-1.5">
                <AppTooltip
                  content={isBookmarked ? 'Remove bookmark' : 'Save lesson for later'}
                  description="Find bookmarked lessons quickly using the Saved filter in the sidebar."
                  placement="bottom"
                >
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={() => toggleBookmark(activeTopic.id)}
                    className="justify-start"
                  >
                    <Bookmark
                      className={cn(
                        'h-3.5 w-3.5',
                        isBookmarked ? 'fill-amber-500 text-amber-500' : ''
                      )}
                    />
                    {isBookmarked ? 'Saved' : 'Bookmark'}
                  </Button>
                </AppTooltip>

                <AppTooltip
                  content={
                    needsRevision
                      ? 'Remove from revision queue'
                      : 'Add to revision queue'
                  }
                  description="Schedules this topic in Spaced Revision so you revisit it later."
                  placement="bottom-end"
                >
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={() => toggleNeedsRevision(activeTopic.id)}
                    className="justify-start"
                  >
                    <RefreshCw
                      className={cn(
                        'h-3.5 w-3.5',
                        needsRevision ? 'text-amber-500' : ''
                      )}
                    />
                    {needsRevision ? 'Queued' : 'Revise'}
                  </Button>
                </AppTooltip>
              </div>
            </div>
          ) : (
            <p className="text-[11px] text-muted-foreground">
              {overallStats.solvedChallenges} practical challenges solved across the roadmap.
            </p>
          )}
        </section>

        {/* Live Execution Telemetry */}
        <section className="space-y-2 rounded-md border border-border bg-surface p-3">
          <div className="flex items-center justify-between">
            <AppTooltip
              content="Live Execution State"
              description="Reflects the active step, call stack, and heap telemetry from this topic's interactive lab."
              placement="left"
            >
              <h3
                tabIndex={0}
                className="flex cursor-help items-center gap-1.5 text-xs font-semibold text-foreground"
              >
                <Cpu className="h-3.5 w-3.5 text-accent" />
                <span>Execution State</span>
              </h3>
            </AppTooltip>
            {telemetry ? (
              <AppTooltip
                content="Lab Engine Mode"
                description="Shows whether this lesson uses an instrumented AST runtime, live sandbox, or guide mode."
                placement="left"
              >
                <span
                  tabIndex={0}
                  className="cursor-help font-mono text-[10px] text-accent"
                >
                  {telemetry.engineMode}
                </span>
              </AppTooltip>
            ) : null}
          </div>

          {telemetry ? (
            <dl className="grid grid-cols-2 gap-x-3 gap-y-2 text-[11px]">
              <div>
                <dt className="text-muted-foreground">Phase</dt>
                <dd className="font-mono font-medium text-foreground capitalize">
                  {telemetry.phase}
                </dd>
              </div>
              <div>
                <dt className="text-muted-foreground">Step</dt>
                <dd className="font-mono font-medium text-foreground">
                  {telemetry.stepIndex + 1} / {Math.max(1, telemetry.totalSteps)}
                </dd>
              </div>
              <div>
                <dt className="text-muted-foreground">Active Line</dt>
                <dd className="font-mono font-medium text-foreground">
                  {telemetry.activeLine ? `Ln ${telemetry.activeLine}` : '—'}
                </dd>
              </div>
              <div>
                <dt className="text-muted-foreground">Call Stack</dt>
                <dd className="font-mono font-medium text-foreground truncate">
                  {telemetry.activeFrameName} ({telemetry.callStackDepth})
                </dd>
              </div>
              <div className="col-span-2">
                <dt className="text-muted-foreground">Heap Reachability</dt>
                <dd className="font-mono font-medium text-foreground">
                  {telemetry.reachableHeapCount} reachable / {telemetry.heapObjectCount} total
                </dd>
              </div>
              <div className="col-span-2 border-t border-border pt-1.5 text-muted-foreground">
                {telemetry.statusNote}
              </div>
            </dl>
          ) : (
            <p className="text-[11px] leading-relaxed text-muted-foreground">
              Open any interactive topic lab and run or step through code to inspect live stack frames, scope pointers, and heap reachability here.
            </p>
          )}
        </section>

        {/* Active Topic Details */}
        {activeTopic ? (
          <>
            <section className="space-y-2">
              <h3 className="flex items-center gap-1.5 text-xs font-semibold text-foreground">
                <Target className="h-3.5 w-3.5 text-accent" />
                <span>Learning Objectives</span>
              </h3>
              <ul className="space-y-1.5">
                {activeTopic.learningObjectives.map((obj) => (
                  <li
                    key={obj}
                    className="flex items-start gap-2 text-[11px] leading-relaxed text-muted-foreground"
                  >
                    <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-accent" />
                    <span>{obj}</span>
                  </li>
                ))}
              </ul>
            </section>

            <section className="space-y-2 border-t border-border pt-3">
              <h3 className="flex items-center gap-1.5 text-xs font-semibold text-foreground">
                <Eye className="h-3.5 w-3.5 text-accent" />
                <span>Important Observations</span>
              </h3>
              <ul className="space-y-2">
                {activeTopic.thingsToNotice.map((obs) => (
                  <li
                    key={obs.title}
                    className="rounded-sm border border-border bg-surface-subtle/40 px-2.5 py-2"
                  >
                    <p className="text-[11px] font-medium text-foreground">
                      {obs.title}
                    </p>
                    <p className="mt-0.5 text-[11px] leading-snug text-muted-foreground">
                      {obs.detail}
                    </p>
                  </li>
                ))}
              </ul>
            </section>

            <section className="space-y-2 border-t border-border pt-3">
              <h3 className="flex items-center gap-1.5 text-xs font-semibold text-foreground">
                <Lightbulb className="h-3.5 w-3.5 text-amber-500" />
                <span>Hints &amp; Challenge Prep</span>
              </h3>
              <p className="text-[11px] leading-relaxed text-muted-foreground">
                This topic unlocks {activeTopic.challengeCount}{' '}
                {activeTopic.challengeCount === 1 ? 'challenge' : 'challenges'}. Use progressive hints inside the Challenges tab only if you get stuck.
              </p>
              <button
                type="button"
                onClick={openChallengesTab}
                className="inline-flex items-center text-[11px] font-medium text-accent hover:underline cursor-pointer"
              >
                Open practical challenges →
              </button>
            </section>
          </>
        ) : null}
      </div>
    </aside>
  );
}
