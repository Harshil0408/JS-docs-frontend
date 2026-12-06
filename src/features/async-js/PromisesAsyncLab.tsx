'use client';

import { useEffect, useState } from 'react';
import { ArrowRight, CheckCircle2, Clock, RotateCcw, XCircle } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { useLabSessionStore } from '@/stores/useLabSessionStore';
import { cn } from '@/lib/utils/cn';

type ChainMode = 'resolve' | 'reject-caught' | 'pending';

export function PromisesAsyncLab({
  topicId,
  labTitle,
}: {
  topicId: string;
  labTitle: string;
}) {
  const setTelemetry = useLabSessionStore((s) => s.setTelemetry);
  const [mode, setMode] = useState<ChainMode>('pending');

  useEffect(() => {
    setTelemetry({
      topicId,
      labTitle,
      engineMode: 'instrumented-runtime',
      stepIndex: mode === 'pending' ? 0 : 1,
      totalSteps: 2,
      phase: `promise-${mode}`,
      activeLine: null,
      activeFrameName: `State: ${mode}`,
      callStackDepth: 1,
      heapObjectCount: 3,
      reachableHeapCount: 3,
      statusNote:
        mode === 'pending'
          ? 'Waiting for Promise to settle.'
          : mode === 'resolve'
            ? 'Fulfilled value flows cleanly through .then() steps and finally().'
            : 'Rejected error jumps straight to .catch(), recovers, and runs finally().',
    });
  }, [labTitle, mode, setTelemetry, topicId]);

  return (
    <section className="rounded-md border border-border bg-surface p-4 sm:p-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border pb-3">
        <div className="space-y-0.5">
          <div className="flex items-center gap-2">
            <Clock className="h-4 w-4 text-accent" />
            <h3 className="text-sm font-semibold text-foreground">
              Promise States &amp; Error Recovery Flow
            </h3>
          </div>
          <p className="text-xs text-muted-foreground">
            Trigger Fulfill vs Reject to see which `.then()`, `.catch()`, and `.finally()` blocks run.
          </p>
        </div>

        <div className="flex flex-wrap gap-1.5">
          <Button
            type="button"
            size="sm"
            variant={mode === 'resolve' ? 'default' : 'outline'}
            onClick={() => setMode('resolve')}
            className="h-7 text-[11px]"
          >
            <CheckCircle2 className="h-3 w-3 text-emerald-500" /> Resolve Data
          </Button>
          <Button
            type="button"
            size="sm"
            variant={mode === 'reject-caught' ? 'default' : 'outline'}
            onClick={() => setMode('reject-caught')}
            className="h-7 text-[11px]"
          >
            <XCircle className="h-3 w-3 text-rose-500" /> Reject Network
          </Button>
          <Button
            type="button"
            size="sm"
            variant="ghost"
            onClick={() => setMode('pending')}
            className="h-7 text-[11px]"
          >
            <RotateCcw className="h-3 w-3" /> Reset Pending
          </Button>
        </div>
      </div>

      {/* Pipeline boxes */}
      <div className="grid gap-2.5 sm:grid-cols-4 text-xs">
        <div
          className={cn(
            'rounded-sm border p-3 space-y-1',
            mode === 'pending'
              ? 'border-amber-500/60 bg-amber-500/10'
              : mode === 'resolve'
                ? 'border-emerald-500/60 bg-emerald-500/10'
                : 'border-rose-500/60 bg-rose-500/10'
          )}
        >
          <Badge variant="outline">1. fetchUser()</Badge>
          <p className="font-mono font-semibold pt-1">
            {mode === 'pending'
              ? 'pending...'
              : mode === 'resolve'
                ? 'fulfilled ({ id: 1 })'
                : 'rejected (NetworkError)'}
          </p>
        </div>

        <div
          className={cn(
            'rounded-sm border p-3 space-y-1',
            mode === 'resolve'
              ? 'border-emerald-500/60 bg-emerald-500/10'
              : 'border-border bg-surface-subtle/30 opacity-60'
          )}
        >
          <div className="flex items-center gap-1">
            <ArrowRight className="h-3 w-3 text-muted-foreground" />
            <Badge variant="outline">2. .then(u =&gt; u.name)</Badge>
          </div>
          <p className="font-mono text-[11px] pt-1">
            {mode === 'resolve'
              ? 'Ran -> returns "Asha"'
              : mode === 'reject-caught'
                ? 'Skipped! Error jumps past .then()'
                : 'Waiting...'}
          </p>
        </div>

        <div
          className={cn(
            'rounded-sm border p-3 space-y-1',
            mode === 'reject-caught'
              ? 'border-emerald-500/60 bg-emerald-500/10'
              : 'border-border bg-surface-subtle/30 opacity-60'
          )}
        >
          <div className="flex items-center gap-1">
            <ArrowRight className="h-3 w-3 text-muted-foreground" />
            <Badge variant="outline">3. .catch(() =&gt; &quot;Guest&quot;)</Badge>
          </div>
          <p className="font-mono text-[11px] pt-1">
            {mode === 'reject-caught'
              ? 'Caught error & recovered -> "Guest"'
              : mode === 'resolve'
                ? 'Skipped (no error)'
                : 'Waiting...'}
          </p>
        </div>

        <div
          className={cn(
            'rounded-sm border p-3 space-y-1',
            mode !== 'pending'
              ? 'border-accent/60 bg-accent/10'
              : 'border-border bg-surface-subtle/30 opacity-60'
          )}
        >
          <div className="flex items-center gap-1">
            <ArrowRight className="h-3 w-3 text-muted-foreground" />
            <Badge variant="outline">4. .finally()</Badge>
          </div>
          <p className="font-mono text-[11px] pt-1">
            {mode !== 'pending'
              ? 'Always runs! Stops loading spinner.'
              : 'Waiting for settle...'}
          </p>
        </div>
      </div>

      {/* Equivalent async/await syntax */}
      <pre className="overflow-x-auto rounded-sm border border-border bg-surface-subtle p-3 font-mono text-xs leading-relaxed text-foreground">
        <code>{`async function loadDisplayName() {
  try {
    const user = await fetchUser(); // Step 1
    return user.name;               // Step 2
  } catch (err) {
    return "Guest";                 // Step 3 (error recovery)
  } finally {
    setLoading(false);              // Step 4 (runs pass or fail)
  }
}`}</code>
      </pre>
    </section>
  );
}
