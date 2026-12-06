'use client';

import { useEffect, useMemo, useState } from 'react';
import { Flag, Play } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { useLabSessionStore } from '@/stores/useLabSessionStore';
import { cn } from '@/lib/utils/cn';

type CombinatorName = 'all' | 'allSettled' | 'race' | 'any';

interface TaskConfig {
  id: 'A' | 'B' | 'C';
  delayMs: number;
  willReject: boolean;
}

const DEFAULT_TASKS: TaskConfig[] = [
  { id: 'A', delayMs: 120, willReject: false },
  { id: 'B', delayMs: 260, willReject: true },
  { id: 'C', delayMs: 380, willReject: false },
];

export function PromiseCombinatorsLab({
  topicId,
  labTitle,
}: {
  topicId: string;
  labTitle: string;
}) {
  const setTelemetry = useLabSessionStore((s) => s.setTelemetry);

  const [combinator, setCombinator] = useState<CombinatorName>('all');
  const [tasks, setTasks] = useState<TaskConfig[]>(DEFAULT_TASKS);

  const simulation = useMemo(() => {
    const ordered = [...tasks].sort((x, y) => x.delayMs - y.delayMs);
    if (combinator === 'all') {
      const firstFail = ordered.find((t) => t.willReject);
      if (firstFail) {
        return {
          status: 'rejected' as const,
          settledAt: firstFail.delayMs,
          summary: `Rejected early at ${firstFail.delayMs}ms with Error from Task ${firstFail.id}!`,
        };
      }
      const slowest = ordered[ordered.length - 1]!;
      return {
        status: 'fulfilled' as const,
        settledAt: slowest.delayMs,
        summary: `Fulfilled at ${slowest.delayMs}ms with [${tasks.map((t) => `"ok-${t.id}"`).join(', ')}].`,
      };
    }

    if (combinator === 'allSettled') {
      const slowest = ordered[ordered.length - 1]!;
      return {
        status: 'fulfilled' as const,
        settledAt: slowest.delayMs,
        summary: `Never rejects! Settled at ${slowest.delayMs}ms with [${tasks
          .map((t) =>
            t.willReject
              ? `{ status: "rejected", reason: "err-${t.id}" }`
              : `{ status: "fulfilled", value: "ok-${t.id}" }`
          )
          .join(', ')}].`,
      };
    }

    if (combinator === 'race') {
      const fastest = ordered[0]!;
      return {
        status: fastest.willReject ? ('rejected' as const) : ('fulfilled' as const),
        settledAt: fastest.delayMs,
        summary: `Task ${fastest.id} finished first at ${fastest.delayMs}ms and ${
          fastest.willReject ? 'rejected' : 'fulfilled'
        } the race immediately.`,
      };
    }

    // Promise.any
    const firstWin = ordered.find((t) => !t.willReject);
    if (firstWin) {
      return {
        status: 'fulfilled' as const,
        settledAt: firstWin.delayMs,
        summary: `Task ${firstWin.id} succeeded first at ${firstWin.delayMs}ms (ignored earlier errors).`,
      };
    }
    const slowest = ordered[ordered.length - 1]!;
    return {
      status: 'rejected' as const,
      settledAt: slowest.delayMs,
      summary: `Every task failed by ${slowest.delayMs}ms -> threw AggregateError(["err-A", "err-B", "err-C"]).`,
    };
  }, [combinator, tasks]);

  useEffect(() => {
    setTelemetry({
      topicId,
      labTitle,
      engineMode: 'instrumented-runtime',
      stepIndex: 0,
      totalSteps: 1,
      phase: `Promise.${combinator}`,
      activeLine: null,
      activeFrameName: `Settles @ ${simulation.settledAt}ms`,
      callStackDepth: 1,
      heapObjectCount: tasks.length,
      reachableHeapCount: tasks.length,
      statusNote: simulation.summary,
    });
  }, [combinator, labTitle, setTelemetry, simulation.settledAt, simulation.summary, tasks.length, topicId]);

  const toggleOutcome = (id: TaskConfig['id']) => {
    setTasks((prev) =>
      prev.map((t) => (t.id === id ? { ...t, willReject: !t.willReject } : t))
    );
  };

  const cycleDelay = (id: TaskConfig['id']) => {
    setTasks((prev) =>
      prev.map((t) =>
        t.id === id ? { ...t, delayMs: t.delayMs >= 400 ? 100 : t.delayMs + 100 } : t
      )
    );
  };

  return (
    <section className="rounded-md border border-border bg-surface p-4 sm:p-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border pb-3">
        <div className="flex items-center gap-2">
          <Flag className="h-4 w-4 text-accent" />
          <h3 className="text-sm font-semibold text-foreground">
            Promise Combinators Race Simulator
          </h3>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {(['all', 'allSettled', 'race', 'any'] as const).map((name) => (
            <Button
              key={name}
              type="button"
              size="sm"
              variant={combinator === name ? 'default' : 'outline'}
              onClick={() => setCombinator(name)}
              className="h-7 font-mono text-[11px]"
            >
              Promise.{name}()
            </Button>
          ))}
        </div>
      </div>

      {/* Task lanes */}
      <div className="space-y-2.5">
        {tasks.map((task) => {
          const widthPct = Math.min(100, Math.round((task.delayMs / 450) * 100));
          return (
            <div
              key={task.id}
              className="rounded-sm border border-border bg-surface-subtle/35 p-3 space-y-2 text-xs"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-mono font-semibold text-foreground">
                  Task {task.id} ({task.delayMs}ms)
                </span>
                <div className="flex items-center gap-1.5">
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={() => cycleDelay(task.id)}
                    className="h-6 px-2 text-[11px]"
                  >
                    <Play className="h-3 w-3" /> Change Delay
                  </Button>
                  <Button
                    type="button"
                    size="sm"
                    variant={task.willReject ? 'destructive' : 'secondary'}
                    onClick={() => toggleOutcome(task.id)}
                    className="h-6 px-2 text-[11px]"
                  >
                    {task.willReject ? 'Will Reject' : 'Will Fulfill'}
                  </Button>
                </div>
              </div>

              <div className="h-2 w-full overflow-hidden rounded-full bg-border">
                <div
                  className={cn(
                    'h-full rounded-full transition-all duration-300',
                    task.willReject ? 'bg-rose-500' : 'bg-emerald-500'
                  )}
                  style={{ width: `${widthPct}%` }}
                />
              </div>
            </div>
          );
        })}
      </div>

      {/* Result Banner */}
      <div
        className={cn(
          'rounded-sm border p-3.5 text-xs space-y-1',
          simulation.status === 'fulfilled'
            ? 'border-emerald-500/40 bg-emerald-500/10'
            : 'border-rose-500/40 bg-rose-500/10'
        )}
      >
        <div className="flex items-center justify-between">
          <strong className="font-mono text-foreground">
            Promise.{combinator}([taskA, taskB, taskC])
          </strong>
          <Badge variant={simulation.status === 'fulfilled' ? 'success' : 'danger'}>
            {simulation.status} at {simulation.settledAt}ms
          </Badge>
        </div>
        <p className="text-muted-foreground">{simulation.summary}</p>
      </div>
    </section>
  );
}
