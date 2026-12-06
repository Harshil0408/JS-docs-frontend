'use client';

import { useEffect, useRef, useState } from 'react';
import { GitMerge, ShieldCheck, Zap } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { useLabSessionStore } from '@/stores/useLabSessionStore';

export function AsyncPatternsLab({
  topicId,
  labTitle,
}: {
  topicId: string;
  labTitle: string;
}) {
  const setTelemetry = useLabSessionStore((s) => s.setTelemetry);

  const [safeMode, setSafeMode] = useState(true);
  const [displayedResult, setDisplayedResult] = useState<string>(
    'Click "Simulate Fast Typing (react -> nextjs)" below'
  );
  const [raceLog, setRaceLog] = useState<string[]>([]);

  const [dedupClicks, setDedupClicks] = useState(0);
  const [networkHits, setNetworkHits] = useState(0);

  const latestRequestIdRef = useRef(0);
  const timersRef = useRef<number[]>([]);
  const inFlightPromiseRef = useRef<Promise<string> | null>(null);

  useEffect(() => {
    setTelemetry({
      topicId,
      labTitle,
      engineMode: 'instrumented-runtime',
      stepIndex: raceLog.length,
      totalSteps: Math.max(1, raceLog.length),
      phase: safeMode ? 'race-protected' : 'race-unprotected',
      activeLine: null,
      activeFrameName: `UI shows: ${displayedResult}`,
      callStackDepth: 1,
      heapObjectCount: 2,
      reachableHeapCount: 2,
      statusNote: displayedResult,
    });
  }, [displayedResult, labTitle, raceLog.length, safeMode, setTelemetry, topicId]);

  useEffect(() => {
    const timers = timersRef.current;
    return () => {
      for (const id of timers) window.clearTimeout(id);
    };
  }, []);

  const triggerRaceDemo = () => {
    for (const id of timersRef.current) window.clearTimeout(id);
    timersRef.current = [];
    setRaceLog([]);

    // Request 1 ("react"): slow 500ms response!
    latestRequestIdRef.current += 1;
    const req1Id = latestRequestIdRef.current;
    setRaceLog((prev) => [...prev, '0ms: Sent Request #1 for "react" (takes 500ms)']);

    // Request 2 ("nextjs") fired 80ms later: fast 140ms response!
    const tSend2 = window.setTimeout(() => {
      latestRequestIdRef.current += 1;
      const req2Id = latestRequestIdRef.current;
      setRaceLog((prev) => [...prev, '80ms: Sent Request #2 for "nextjs" (takes 140ms)']);

      const tDone2 = window.setTimeout(() => {
        setRaceLog((prev) => [...prev, '220ms: Request #2 ("nextjs") arrived!']);
        if (!safeMode || req2Id === latestRequestIdRef.current) {
          setDisplayedResult('Results for "nextjs"');
        }
      }, 140);
      timersRef.current.push(tDone2);
    }, 80);

    const tDone1 = window.setTimeout(() => {
      if (safeMode && req1Id !== latestRequestIdRef.current) {
        setRaceLog((prev) => [
          ...prev,
          '500ms: Old Request #1 ("react") arrived — ignored stale response!',
        ]);
      } else {
        setRaceLog((prev) => [
          ...prev,
          '500ms: Old Request #1 ("react") arrived — BUG: overwrote screen with stale data!',
        ]);
        setDisplayedResult('Results for "react" (STALE!)');
      }
    }, 500);

    timersRef.current.push(tSend2, tDone1);
  };

  const triggerDedupBurst = () => {
    setDedupClicks(0);
    setNetworkHits(0);
    inFlightPromiseRef.current = null;

    const loadUserDedup = () => {
      if (!inFlightPromiseRef.current) {
        setNetworkHits((n) => n + 1);
        inFlightPromiseRef.current = new Promise<string>((resolve) => {
          const tid = window.setTimeout(() => {
            inFlightPromiseRef.current = null;
            resolve('User #1');
          }, 250);
          timersRef.current.push(tid);
        });
      }
      return inFlightPromiseRef.current;
    };

    for (let i = 0; i < 3; i += 1) {
      setDedupClicks((c) => c + 1);
      void loadUserDedup();
    }
  };

  return (
    <section className="rounded-md border border-border bg-surface p-4 sm:p-5 space-y-5">
      {/* Section 1: Race Conditions & Stale Responses */}
      <div className="space-y-3 border-b border-border pb-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <GitMerge className="h-4 w-4 text-accent" />
            <h3 className="text-sm font-semibold text-foreground">
              Search Race Condition Simulator
            </h3>
          </div>

          <div className="flex flex-wrap gap-1.5">
            <Button
              type="button"
              size="sm"
              variant={safeMode ? 'default' : 'outline'}
              onClick={() => setSafeMode(true)}
              className="h-7 text-[11px]"
            >
              <ShieldCheck className="h-3 w-3" /> Latest-ID Guard (Safe)
            </Button>
            <Button
              type="button"
              size="sm"
              variant={!safeMode ? 'destructive' : 'outline'}
              onClick={() => setSafeMode(false)}
              className="h-7 text-[11px]"
            >
              No Guard (Buggy)
            </Button>
            <Button
              type="button"
              size="sm"
              variant="secondary"
              onClick={triggerRaceDemo}
              className="h-7 text-[11px]"
            >
              Simulate Fast Typing (&quot;react&quot; -&gt; &quot;nextjs&quot;)
            </Button>
          </div>
        </div>

        <div className="grid gap-3 md:grid-cols-2 text-xs">
          <div className="rounded-sm border border-border bg-surface-subtle/40 p-3 space-y-1.5">
            <span className="font-mono text-[10px] uppercase text-muted-foreground">
              Screen Shows (User Looked Up &quot;nextjs&quot;)
            </span>
            <p className="text-sm font-semibold text-foreground">{displayedResult}</p>
          </div>

          <div className="rounded-sm border border-border bg-surface-subtle/40 p-3 space-y-1">
            <span className="font-mono text-[10px] uppercase text-muted-foreground">
              Arrival Order Log
            </span>
            {raceLog.length === 0 ? (
              <p className="text-[11px] text-muted-foreground">
                Click Simulate Fast Typing to watch an older slow request arrive last.
              </p>
            ) : (
              <ul className="space-y-0.5 text-[11px]">
                {raceLog.map((line, i) => (
                  <li key={i}>{line}</li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </div>

      {/* Section 2: Request Deduplication */}
      <div className="flex flex-wrap items-center justify-between gap-3 text-xs">
        <div className="space-y-1">
          <div className="flex items-center gap-2 font-semibold text-foreground">
            <Zap className="h-3.5 w-3.5 text-accent" />
            <span>In-Flight Request Deduplication</span>
          </div>
          <p className="text-muted-foreground">
            When 3 components call `getUser(1)` at once, share ONE in-flight Promise instead of firing 3 HTTP calls.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Badge variant="outline">
            Calls: {dedupClicks} · Real Fetches: {networkHits}
          </Badge>
          <Button type="button" size="sm" onClick={triggerDedupBurst} className="h-7 text-[11px]">
            Trigger 3 Calls at Once
          </Button>
        </div>
      </div>
    </section>
  );
}
