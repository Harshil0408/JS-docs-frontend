'use client';

import { useEffect, useState } from 'react';
import { Link2, Play } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { useLabSessionStore } from '@/stores/useLabSessionStore';

type BindMethod = 'call' | 'apply' | 'bind' | 'detached';

const TARGETS = {
  asha: { name: 'Asha', role: 'Admin' },
  dev: { name: 'Dev', role: 'Editor' },
} as const;

export function CallApplyBindLab({
  topicId,
  labTitle,
}: {
  topicId: string;
  labTitle: string;
}) {
  const setTelemetry = useLabSessionStore((s) => s.setTelemetry);
  const [targetKey, setTargetKey] = useState<'asha' | 'dev'>('asha');
  const [mode, setMode] = useState<BindMethod>('call');
  const [lastOutput, setLastOutput] = useState<string>(
    'Click Run Example to test this context'
  );

  const target = TARGETS[targetKey];

  useEffect(() => {
    setTelemetry({
      topicId,
      labTitle,
      engineMode: 'instrumented-runtime',
      stepIndex: mode === 'call' ? 0 : mode === 'apply' ? 1 : mode === 'bind' ? 2 : 3,
      totalSteps: 4,
      phase: `explicit-${mode}`,
      activeLine: null,
      activeFrameName: `mode: .${mode}()`,
      callStackDepth: 1,
      heapObjectCount: 3,
      reachableHeapCount: 3,
      statusNote: lastOutput,
    });
  }, [labTitle, lastOutput, mode, setTelemetry, topicId]);

  const codePreview =
    mode === 'call'
      ? `introduce.call(${targetKey}, "Welcome", "!")`
      : mode === 'apply'
        ? `introduce.apply(${targetKey}, ["Welcome", "!"])`
        : mode === 'bind'
          ? `const bound = introduce.bind(${targetKey}, "Welcome");\nbound("!"); // Ready for later click/timer!`
          : `const fn = introduce;\nfn("Welcome", "!"); // No context passed!`;

  const runSimulation = () => {
    if (mode === 'detached') {
      setLastOutput('TypeError: this is undefined (no context bound)');
      return;
    }
    const text = `Welcome, ${target.name} (${target.role})!`;
    setLastOutput(
      mode === 'bind'
        ? `Created bound function -> on later call logs: "${text}"`
        : `Executed immediately -> logs: "${text}"`
    );
  };

  return (
    <section className="rounded-md border border-border bg-surface p-4 sm:p-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border pb-3">
        <div className="space-y-0.5">
          <div className="flex items-center gap-2">
            <Link2 className="h-4 w-4 text-accent" />
            <h3 className="text-sm font-semibold text-foreground">
              Interactive call(), apply(), and bind() Workbench
            </h3>
          </div>
          <p className="text-xs text-muted-foreground">
            Compare passing `this` immediately with `.call`/`.apply` vs saving `this` for later with `.bind`.
          </p>
        </div>
        <Badge variant="outline">
          Target: {target.name} ({target.role})
        </Badge>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <div className="flex gap-1">
          {(['asha', 'dev'] as const).map((k) => (
            <Button
              key={k}
              type="button"
              size="sm"
              variant={targetKey === k ? 'default' : 'outline'}
              onClick={() => setTargetKey(k)}
              className="h-7 text-[11px]"
            >
              Object: {TARGETS[k].name}
            </Button>
          ))}
        </div>

        <div className="flex flex-wrap gap-1">
          {(['call', 'apply', 'bind', 'detached'] as const).map((m) => (
            <Button
              key={m}
              type="button"
              size="sm"
              variant={mode === m ? 'secondary' : 'outline'}
              onClick={() => setMode(m)}
              className="h-7 font-mono text-[11px]"
            >
              .{m}()
            </Button>
          ))}
        </div>

        <Button type="button" size="sm" onClick={runSimulation} className="ml-auto h-7">
          <Play className="h-3 w-3" /> Run
        </Button>
      </div>

      <div className="grid gap-3 md:grid-cols-2">
        <pre className="overflow-x-auto rounded-sm border border-border bg-surface-subtle p-3 font-mono text-xs leading-relaxed text-foreground">
          <code>{`function introduce(prefix, punctuation) {
  return prefix + ", " + this.name + " (" + this.role + ")" + punctuation;
}

${codePreview}`}</code>
        </pre>

        <div className="rounded-sm border border-border bg-surface-subtle/40 p-3 space-y-2 text-xs">
          <p className="font-mono text-[10px] uppercase text-muted-foreground">
            Result &amp; Memory Behavior
          </p>
          <p className="font-mono font-medium text-foreground">{lastOutput}</p>
          <p className="text-[11px] text-muted-foreground leading-relaxed">
            {mode === 'call'
              ? '.call(ctx, a, b) runs right now with comma-separated arguments.'
              : mode === 'apply'
                ? '.apply(ctx, [a, b]) runs right now taking arguments in one array.'
                : mode === 'bind'
                  ? '.bind(ctx, a) does NOT run yet—it returns a new function with `this` locked permanently.'
                  : 'Calling the plain function without a dot or `.call`/`.bind` leaves `this` as `undefined`.'}
          </p>
        </div>
      </div>
    </section>
  );
}
