'use client';

import { useEffect, useRef, useState } from 'react';
import { Lock, Plus, RotateCcw, Shield, ShieldAlert } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { useLabSessionStore } from '@/stores/useLabSessionStore';

interface IifeModuleLabProps {
  topicId: string;
  labTitle: string;
}

interface CounterModuleApi {
  increment: (by?: number) => number;
  getCount: () => number;
  getAuditCount: () => number;
  reset: () => number;
}

function createCounterIifeModule(): CounterModuleApi {
  // Executed immediately as an IIFE scope
  return (() => {
    let privateCount = 0;
    let internalAuditCalls = 0;
    const secretPrefix = 'MOD_V1';

    function record(action: string) {
      internalAuditCalls += 1;
      return `${secretPrefix}:${action}`;
    }

    return {
      increment(by = 1) {
        privateCount += by;
        record('INC');
        return privateCount;
      },
      getCount() {
        return privateCount;
      },
      getAuditCount() {
        return internalAuditCalls;
      },
      reset() {
        privateCount = 0;
        record('RESET');
        return privateCount;
      },
    };
  })();
}

export function IifeModuleLab({ topicId, labTitle }: IifeModuleLabProps) {
  const setTelemetry = useLabSessionStore((s) => s.setTelemetry);

  const moduleRef = useRef<CounterModuleApi>(createCounterIifeModule());
  const [moduleCount, setModuleCount] = useState(0);
  const [auditCount, setAuditCount] = useState(0);
  const [globalPollutedCount, setGlobalPollutedCount] = useState(0);
  const [leakMessage, setLeakMessage] = useState<string | null>(null);

  useEffect(() => {
    setTelemetry({
      topicId,
      labTitle,
      engineMode: 'instrumented-runtime',
      stepIndex: auditCount,
      totalSteps: Math.max(1, auditCount + 1),
      phase: 'module-isolated',
      activeLine: null,
      activeFrameName: 'IIFE Module Closure',
      callStackDepth: 1,
      heapObjectCount: 3,
      reachableHeapCount: 3,
      statusNote: `IIFE privateCount=${moduleCount}, auditCalls=${auditCount}; secretPrefix unreachable externally.`,
    });
  }, [auditCount, labTitle, moduleCount, setTelemetry, topicId]);

  const syncModule = () => {
    setModuleCount(moduleRef.current.getCount());
    setAuditCount(moduleRef.current.getAuditCount());
  };

  return (
    <div className="grid gap-4 lg:grid-cols-2">
      {/* Isolated IIFE Module */}
      <div className="rounded-md border border-emerald-500/40 bg-surface p-4 space-y-3">
        <div className="flex items-center justify-between border-b border-border pb-2">
          <div className="flex items-center gap-2">
            <Shield className="h-4 w-4 text-emerald-500" />
            <h3 className="text-xs font-semibold text-foreground">
              IIFE Module Pattern (Encapsulated)
            </h3>
          </div>
          <Badge variant="success">Isolated Scope</Badge>
        </div>

        <pre className="overflow-x-auto rounded-sm border border-border bg-surface-subtle p-2.5 font-mono text-[11px] text-foreground">
          <code>{`const CounterModule = (() => {
  let privateCount = ${moduleCount}; // unreachable outside
  let internalAuditCalls = ${auditCount};
  const secretPrefix = "MOD_V1";

  return {
    increment: (by = 1) => { ... },
    getCount: () => privateCount,
  };
})();`}</code>
        </pre>

        <div className="grid grid-cols-2 gap-2 font-mono text-xs">
          <div className="rounded-sm border border-border bg-surface-subtle/50 p-2">
            <span className="text-[10px] text-muted-foreground">
              Public getCount()
            </span>
            <p className="text-base font-semibold text-foreground">
              {moduleCount}
            </p>
          </div>
          <div className="rounded-sm border border-border bg-surface-subtle/50 p-2">
            <span className="text-[10px] text-muted-foreground">
              Private Audit Calls
            </span>
            <p className="text-base font-semibold text-foreground">
              {auditCount}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          <Button
            type="button"
            size="sm"
            onClick={() => {
              moduleRef.current.increment(1);
              syncModule();
            }}
          >
            <Plus className="h-3.5 w-3.5" />
            CounterModule.increment()
          </Button>
          <Button
            type="button"
            size="sm"
            variant="outline"
            onClick={() => {
              moduleRef.current.reset();
              syncModule();
            }}
          >
            <RotateCcw className="h-3.5 w-3.5" />
            reset()
          </Button>
          <Button
            type="button"
            size="sm"
            variant="secondary"
            onClick={() => {
              const mod = moduleRef.current as unknown as Record<string, unknown>;
              const directRead = mod.privateCount;
              setLeakMessage(
                `CounterModule.privateCount is ${String(directRead)} and secretPrefix cannot be accessed from global scope.`
              );
            }}
          >
            <Lock className="h-3.5 w-3.5" />
            Probe Private Vars
          </Button>
        </div>

        {leakMessage ? (
          <p className="rounded-sm border border-emerald-500/30 bg-emerald-500/10 p-2 text-[11px] text-emerald-700 dark:text-emerald-300">
            {leakMessage}
          </p>
        ) : null}
      </div>

      {/* Unscoped Global Script Comparison */}
      <div className="rounded-md border border-amber-500/40 bg-surface p-4 space-y-3">
        <div className="flex items-center justify-between border-b border-border pb-2">
          <div className="flex items-center gap-2">
            <ShieldAlert className="h-4 w-4 text-amber-500" />
            <h3 className="text-xs font-semibold text-foreground">
              Unscoped Global Variables (Collisions)
            </h3>
          </div>
          <Badge variant="warning">Leaky Global Scope</Badge>
        </div>

        <pre className="overflow-x-auto rounded-sm border border-border bg-surface-subtle p-2.5 font-mono text-[11px] text-foreground">
          <code>{`// Script A and Script B share Global scope:
var count = ${globalPollutedCount};
function incrementGlobal() { count += 1; }
// Any unrelated code can overwrite:
count = 999; // No encapsulation!`}</code>
        </pre>

        <div className="rounded-sm border border-border bg-surface-subtle/50 p-2.5 font-mono text-xs">
          <span className="text-[10px] text-muted-foreground">
            Exposed Global count
          </span>
          <p className="text-base font-semibold text-amber-600 dark:text-amber-400">
            {globalPollutedCount}
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <Button
            type="button"
            size="sm"
            variant="outline"
            onClick={() => setGlobalPollutedCount((c) => c + 1)}
          >
            incrementGlobal()
          </Button>
          <Button
            type="button"
            size="sm"
            variant="outline"
            onClick={() => setGlobalPollutedCount(999)}
            className="text-rose-600 dark:text-rose-400"
          >
            External Overwrite: count = 999
          </Button>
          <Button
            type="button"
            size="sm"
            variant="ghost"
            onClick={() => setGlobalPollutedCount(0)}
          >
            Reset
          </Button>
        </div>
      </div>
    </div>
  );
}
