'use client';

import { useEffect, useRef, useState } from 'react';
import { RefreshCw, ShieldAlert, XOctagon } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { useLabSessionStore } from '@/stores/useLabSessionStore';

interface RetryLogItem {
  attempt: number;
  status: string;
  waitBeforeNextMs: number | null;
}

export function AsyncResilienceLab({
  topicId,
  labTitle,
}: {
  topicId: string;
  labTitle: string;
}) {
  const setTelemetry = useLabSessionStore((s) => s.setTelemetry);

  const [failuresBeforeOk, setFailuresBeforeOk] = useState(2);
  const [baseDelayMs, setBaseDelayMs] = useState(150);
  const [maxRetries, setMaxRetries] = useState(3);
  const [running, setRunning] = useState(false);
  const [aborted, setAborted] = useState(false);
  const [events, setEvents] = useState<RetryLogItem[]>([]);

  const controllerRef = useRef<AbortController | null>(null);

  useEffect(() => {
    setTelemetry({
      topicId,
      labTitle,
      engineMode: 'instrumented-runtime',
      stepIndex: events.length,
      totalSteps: maxRetries + 1,
      phase: running ? 'retrying' : aborted ? 'aborted' : 'ready',
      activeLine: null,
      activeFrameName: running ? 'Backoff loop active' : 'Idle',
      callStackDepth: 1,
      heapObjectCount: 2,
      reachableHeapCount: 2,
      statusNote:
        events[events.length - 1]?.status ??
        'Run the retry simulator or test AbortController cancellation mid-flight.',
    });
  }, [aborted, events, labTitle, maxRetries, running, setTelemetry, topicId]);

  useEffect(() => {
    return () => {
      controllerRef.current?.abort();
    };
  }, []);

  const sleepWithAbort = (ms: number, signal: AbortSignal) =>
    new Promise<void>((resolve, reject) => {
      if (signal.aborted) {
        reject(new DOMException('Request cancelled by user', 'AbortError'));
        return;
      }
      const id = window.setTimeout(() => {
        signal.removeEventListener('abort', onAbort);
        resolve();
      }, ms);
      const onAbort = () => {
        window.clearTimeout(id);
        reject(new DOMException('Request cancelled by user', 'AbortError'));
      };
      signal.addEventListener('abort', onAbort, { once: true });
    });

  const startRetryDemo = async () => {
    controllerRef.current?.abort();
    const controller = new AbortController();
    controllerRef.current = controller;

    setRunning(true);
    setAborted(false);
    setEvents([]);

    try {
      for (let attempt = 1; attempt <= maxRetries + 1; attempt += 1) {
        await sleepWithAbort(120, controller.signal);

        if (attempt <= failuresBeforeOk) {
          const waitMs =
            attempt <= maxRetries ? baseDelayMs * Math.pow(2, attempt - 1) : null;
          setEvents((prev) => [
            ...prev,
            {
              attempt,
              status: `Attempt #${attempt} failed (temporary server 503).`,
              waitBeforeNextMs: waitMs,
            },
          ]);
          if (waitMs !== null) {
            await sleepWithAbort(waitMs, controller.signal);
          } else {
            setEvents((prev) => [
              ...prev,
              {
                attempt,
                status: 'Stopped: reached maximum retry limit.',
                waitBeforeNextMs: null,
              },
            ]);
          }
        } else {
          setEvents((prev) => [
            ...prev,
            {
              attempt,
              status: `Attempt #${attempt} succeeded! Response 200 OK.`,
              waitBeforeNextMs: null,
            },
          ]);
          break;
        }
      }
    } catch {
      setAborted(true);
      setEvents((prev) => [
        ...prev,
        {
          attempt: prev.length + 1,
          status: 'Stopped immediately because controller.abort() fired!',
          waitBeforeNextMs: null,
        },
      ]);
    } finally {
      setRunning(false);
    }
  };

  return (
    <section className="rounded-md border border-border bg-surface p-4 sm:p-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border pb-3">
        <div className="space-y-0.5">
          <div className="flex items-center gap-2">
            <ShieldAlert className="h-4 w-4 text-accent" />
            <h3 className="text-sm font-semibold text-foreground">
              AbortController &amp; Exponential Backoff Lab
            </h3>
          </div>
          <p className="text-xs text-muted-foreground">
            Watch wait times double (`1x`, `2x`, `4x`) and cancel at any time with `AbortController`.
          </p>
        </div>

        <div className="flex items-center gap-1.5">
          <Button
            type="button"
            size="sm"
            disabled={running}
            onClick={() => void startRetryDemo()}
            className="h-7 text-[11px]"
          >
            <RefreshCw className="h-3 w-3" /> Start Request
          </Button>
          <Button
            type="button"
            size="sm"
            variant="destructive"
            disabled={!running}
            onClick={() => controllerRef.current?.abort()}
            className="h-7 text-[11px]"
          >
            <XOctagon className="h-3 w-3" /> controller.abort()
          </Button>
        </div>
      </div>

      {/* Controls */}
      <div className="grid gap-3 sm:grid-cols-3 text-xs">
        <label className="rounded-sm border border-border bg-surface-subtle/35 p-2.5 space-y-1">
          <span className="block text-muted-foreground">Fail first N tries</span>
          <select
            value={failuresBeforeOk}
            onChange={(e) => setFailuresBeforeOk(Number(e.target.value))}
            disabled={running}
            className="h-7 w-full rounded-sm border border-border bg-surface px-2 text-xs"
          >
            <option value={0}>0 failures (instant win)</option>
            <option value={2}>2 failures then succeed</option>
            <option value={5}>5 failures (exceeds limit)</option>
          </select>
        </label>

        <label className="rounded-sm border border-border bg-surface-subtle/35 p-2.5 space-y-1">
          <span className="block text-muted-foreground">Base backoff delay</span>
          <select
            value={baseDelayMs}
            onChange={(e) => setBaseDelayMs(Number(e.target.value))}
            disabled={running}
            className="h-7 w-full rounded-sm border border-border bg-surface px-2 text-xs"
          >
            <option value={150}>150ms -&gt; 300ms -&gt; 600ms</option>
            <option value={250}>250ms -&gt; 500ms -&gt; 1000ms</option>
          </select>
        </label>

        <label className="rounded-sm border border-border bg-surface-subtle/35 p-2.5 space-y-1">
          <span className="block text-muted-foreground">Max retries</span>
          <select
            value={maxRetries}
            onChange={(e) => setMaxRetries(Number(e.target.value))}
            disabled={running}
            className="h-7 w-full rounded-sm border border-border bg-surface px-2 text-xs"
          >
            <option value={2}>2 retries (3 total tries)</option>
            <option value={3}>3 retries (4 total tries)</option>
          </select>
        </label>
      </div>

      {/* Event log */}
      <div className="space-y-1.5 rounded-sm border border-border bg-surface-subtle/30 p-3 text-xs">
        <div className="flex items-center justify-between pb-1">
          <span className="font-semibold text-foreground">Live Attempt Timeline</span>
          <Badge variant={aborted ? 'danger' : running ? 'warning' : 'outline'}>
            {aborted ? 'Aborted' : running ? 'Running…' : 'Idle'}
          </Badge>
        </div>

        {events.length === 0 ? (
          <p className="text-[11px] text-muted-foreground">
            Click Start Request to trace retries, wait gaps, and cancellation.
          </p>
        ) : (
          <ul className="space-y-1.5">
            {events.map((ev, idx) => (
              <li
                key={`ev-${idx}`}
                className="flex flex-wrap items-center justify-between gap-2 rounded-xs border border-border bg-surface px-2.5 py-1.5"
              >
                <span>{ev.status}</span>
                {ev.waitBeforeNextMs !== null ? (
                  <Badge variant="outline">wait {ev.waitBeforeNextMs}ms</Badge>
                ) : null}
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}
