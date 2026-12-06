'use client';

import { useEffect, useState } from 'react';
import { Compass, Minus, Plus } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { useLabSessionStore } from '@/stores/useLabSessionStore';
import { cn } from '@/lib/utils/cn';

interface CallScenario {
  id: string;
  label: string;
  code: string;
  thisValue: string;
  result: string;
  why: string;
}

const SCENARIOS: CallScenario[] = [
  {
    id: 'method',
    label: '1. user.greet() (Method)',
    code: `const user = {
  name: "Asha",
  greet() { return "Hi " + this.name; }
};
user.greet();`,
    thisValue: 'user ({ name: "Asha" })',
    result: '"Hi Asha"',
    why: 'Called with a dot (`user.greet()`), so JavaScript sets `this` to `user` — the object right before the dot.',
  },
  {
    id: 'detached',
    label: '2. const fn = user.greet; fn()',
    code: `const user = {
  name: "Asha",
  greet() { return "Hi " + this.name; }
};
const fn = user.greet;
fn(); // Strict mode / ES module!`,
    thisValue: 'undefined (TypeError!)',
    result: 'TypeError: Cannot read properties of undefined',
    why: 'Detaching `fn` removes the dot before the call. Without an object before the dot in strict mode, `this` becomes `undefined`.',
  },
  {
    id: 'arrow-timer',
    label: '3. Arrow Callback Keeps `this`',
    code: `const timer = {
  label: "Sync",
  start() {
    const cb = () => this.label;
    return cb();
  }
};
timer.start();`,
    thisValue: 'timer ({ label: "Sync" })',
    result: '"Sync"',
    why: 'Arrow functions skip making their own `this` and simply borrow `this` from `start()` around them.',
  },
];

export function ThisBindingLab({
  topicId,
  labTitle,
}: {
  topicId: string;
  labTitle: string;
}) {
  const setTelemetry = useLabSessionStore((s) => s.setTelemetry);

  const [scenarioId, setScenarioId] = useState('method');
  const [price, setPrice] = useState(100);
  const [qty, setQty] = useState(2);

  const active = SCENARIOS.find((s) => s.id === scenarioId) ?? SCENARIOS[0]!;
  const computedTotal = price * qty;

  useEffect(() => {
    setTelemetry({
      topicId,
      labTitle,
      engineMode: 'instrumented-runtime',
      stepIndex: SCENARIOS.findIndex((s) => s.id === scenarioId),
      totalSteps: SCENARIOS.length,
      phase: 'this-resolution',
      activeLine: null,
      activeFrameName: `this = ${active.thisValue}`,
      callStackDepth: 1,
      heapObjectCount: 2,
      reachableHeapCount: 2,
      statusNote: active.why,
    });
  }, [active.thisValue, active.why, labTitle, scenarioId, setTelemetry, topicId]);

  return (
    <section className="rounded-md border border-border bg-surface p-4 sm:p-5 space-y-5">
      <div className="space-y-3 border-b border-border pb-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Compass className="h-4 w-4 text-accent" />
            <h3 className="text-sm font-semibold text-foreground">
              Interactive `this` Call-Site Inspector
            </h3>
          </div>
          <Badge variant={scenarioId === 'detached' ? 'danger' : 'success'}>
            this = {active.thisValue}
          </Badge>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {SCENARIOS.map((s) => (
            <Button
              key={s.id}
              type="button"
              size="sm"
              variant={scenarioId === s.id ? 'default' : 'outline'}
              onClick={() => setScenarioId(s.id)}
              className="h-7 text-[11px]"
            >
              {s.label}
            </Button>
          ))}
        </div>

        <div className="grid gap-3 md:grid-cols-2">
          <pre className="overflow-x-auto rounded-sm border border-border bg-surface-subtle p-3 font-mono text-xs leading-relaxed text-foreground">
            <code>{active.code}</code>
          </pre>

          <div
            className={cn(
              'rounded-sm border p-3 text-xs space-y-2',
              scenarioId === 'detached'
                ? 'border-rose-500/40 bg-rose-500/5'
                : 'border-emerald-500/40 bg-emerald-500/5'
            )}
          >
            <div>
              <span className="font-mono text-[10px] uppercase text-muted-foreground">
                Return Value
              </span>
              <p className="font-mono font-semibold text-foreground">
                {active.result}
              </p>
            </div>
            <div>
              <span className="font-mono text-[10px] uppercase text-muted-foreground">
                Why
              </span>
              <p className="leading-relaxed text-muted-foreground">{active.why}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Live Getter / Setter Cart Demo */}
      <div className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h4 className="text-xs font-semibold text-foreground">
            Live Getter &amp; Setter (`get total()` computes on read, `set qty(v)` validates writes)
          </h4>
          <Badge variant="outline">cart.total = ₹{computedTotal}</Badge>
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <div className="rounded-sm border border-border bg-surface-subtle/40 p-3 space-y-2 text-xs">
            <div className="flex items-center justify-between">
              <span className="text-muted-foreground">Unit Price (get/set)</span>
              <span className="font-mono font-semibold">₹{price}</span>
            </div>
            <div className="flex gap-1.5">
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={() => setPrice((p) => Math.max(10, p - 50))}
                className="h-7"
              >
                <Minus className="h-3 w-3" /> 50
              </Button>
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={() => setPrice((p) => p + 50)}
                className="h-7"
              >
                <Plus className="h-3 w-3" /> 50
              </Button>
            </div>
          </div>

          <div className="rounded-sm border border-border bg-surface-subtle/40 p-3 space-y-2 text-xs">
            <div className="flex items-center justify-between">
              <span className="text-muted-foreground">Quantity (min guard = 1)</span>
              <span className="font-mono font-semibold">{qty}</span>
            </div>
            <div className="flex gap-1.5">
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={() => setQty((q) => Math.max(1, q - 1))}
                className="h-7"
              >
                <Minus className="h-3 w-3" /> 1
              </Button>
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={() => setQty((q) => q + 1)}
                className="h-7"
              >
                <Plus className="h-3 w-3" /> 1
              </Button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
