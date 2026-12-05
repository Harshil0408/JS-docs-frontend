'use client';

import { useEffect, useState } from 'react';
import { CheckCircle2, Play, RotateCcw, ShieldAlert } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useLabSessionStore } from '@/stores/useLabSessionStore';

interface PureImpureLabProps {
  topicId: string;
  labTitle: string;
}

interface CartItem {
  name: string;
  price: number;
}

interface InvocationRecord {
  callNumber: number;
  inputSnapshot: CartItem[];
  outputSnapshot: CartItem[];
  externalStateNote: string;
}

const INITIAL_CART: CartItem[] = [
  { name: 'Keyboard', price: 2000 },
  { name: 'Mouse', price: 1000 },
];

function applyDiscountPure(items: readonly CartItem[], discountPct: number): CartItem[] {
  const factor = 1 - discountPct / 100;
  return items.map((item) => ({
    ...item,
    price: Number((item.price * factor).toFixed(2)),
  }));
}

export function PureImpureLab({ topicId, labTitle }: PureImpureLabProps) {
  const setTelemetry = useLabSessionStore((s) => s.setTelemetry);

  const [discountPct, setDiscountPct] = useState(10);
  const [pureCart] = useState<CartItem[]>(() =>
    INITIAL_CART.map((i) => ({ ...i }))
  );
  const [pureHistory, setPureHistory] = useState<InvocationRecord[]>([]);

  const [impureCart, setImpureCart] = useState<CartItem[]>(() =>
    INITIAL_CART.map((i) => ({ ...i }))
  );
  const [externalCallCounter, setExternalCallCounter] = useState(0);
  const [impureHistory, setImpureHistory] = useState<InvocationRecord[]>([]);

  useEffect(() => {
    setTelemetry({
      topicId,
      labTitle,
      engineMode: 'instrumented-runtime',
      stepIndex: pureHistory.length + impureHistory.length,
      totalSteps: Math.max(1, pureHistory.length + impureHistory.length),
      phase: 'comparison',
      activeLine: null,
      activeFrameName: 'Pure vs Impure Evaluator',
      callStackDepth: 1,
      heapObjectCount: 4,
      reachableHeapCount: 4,
      statusNote: `Pure calls: ${pureHistory.length} (0 mutations) · Impure calls: ${impureHistory.length} (external counter=${externalCallCounter})`,
    });
  }, [
    externalCallCounter,
    impureHistory.length,
    labTitle,
    pureHistory.length,
    setTelemetry,
    topicId,
  ]);

  const invokePure = () => {
    const before = pureCart.map((i) => ({ ...i }));
    const out = applyDiscountPure(pureCart, discountPct);
    setPureHistory((prev) => [
      ...prev,
      {
        callNumber: prev.length + 1,
        inputSnapshot: before,
        outputSnapshot: out,
        externalStateNote: 'Zero external state touched; input unchanged.',
      },
    ]);
  };

  const invokeImpure = () => {
    const nextExternal = externalCallCounter + 1;
    const factor = 1 - discountPct / 100;
    const before = impureCart.map((i) => ({ ...i }));

    // Intentionally mutates the input array objects and relies on external counter
    const mutatedCart = impureCart.map((item) => ({
      ...item,
      price: Number((item.price * factor - nextExternal * 5).toFixed(2)),
    }));
    setImpureCart(mutatedCart);
    setExternalCallCounter(nextExternal);

    setImpureHistory((prev) => [
      ...prev,
      {
        callNumber: prev.length + 1,
        inputSnapshot: before,
        outputSnapshot: mutatedCart.map((i) => ({ ...i })),
        externalStateNote: `Mutated input cart + incremented externalCounter=${nextExternal}!`,
      },
    ]);
  };

  const resetAll = () => {
    setPureHistory([]);
    setImpureHistory([]);
    setExternalCallCounter(0);
    setImpureCart(INITIAL_CART.map((i) => ({ ...i })));
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-md border border-border bg-surface p-3">
        <div className="flex items-center gap-2">
          <span className="text-xs font-medium text-foreground">
            Discount % passed to both functions:
          </span>
          <Input
            type="number"
            min={0}
            max={50}
            value={discountPct}
            onChange={(e) =>
              setDiscountPct(Math.max(0, Math.min(50, Number(e.target.value) || 0)))
            }
            className="w-20 font-mono"
            aria-label="Discount percentage"
          />
        </div>

        <Button type="button" size="sm" variant="ghost" onClick={resetAll}>
          <RotateCcw className="h-3.5 w-3.5" />
          Reset Experiment
        </Button>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        {/* Pure Function Column */}
        <div className="rounded-md border border-emerald-500/40 bg-surface p-3.5 space-y-3">
          <div className="flex items-center justify-between border-b border-border pb-2">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 text-emerald-500" />
              <h3 className="text-xs font-semibold text-foreground">
                Pure Function
              </h3>
            </div>
            <Badge variant="success">Deterministic · Zero Side Effects</Badge>
          </div>

          <pre className="overflow-x-auto rounded-sm border border-border bg-surface-subtle p-2.5 font-mono text-[11px] text-foreground">
            <code>{`function applyDiscountPure(items, pct) {
  return items.map(item => ({
    ...item,
    price: item.price * (1 - pct / 100)
  }));
}`}</code>
          </pre>

          <div className="rounded-sm border border-border bg-surface-subtle/40 p-2 font-mono text-[11px]">
            <span className="text-muted-foreground">Original pureCart: </span>
            <span className="text-foreground">
              {pureCart.map((i) => `${i.name}:₹${i.price}`).join(', ')}
            </span>
          </div>

          <Button type="button" size="sm" onClick={invokePure} className="w-full">
            <Play className="h-3.5 w-3.5" />
            Call applyDiscountPure(pureCart, {discountPct})
          </Button>

          <div className="max-h-48 space-y-1.5 overflow-y-auto font-mono text-[11px]">
            {pureHistory.map((rec) => (
              <div
                key={rec.callNumber}
                className="rounded-sm border border-emerald-500/25 bg-emerald-500/5 p-2 space-y-0.5"
              >
                <div className="flex justify-between font-semibold text-foreground">
                  <span>Call #{rec.callNumber}</span>
                  <span>
                    Out: {rec.outputSnapshot.map((i) => `₹${i.price}`).join(', ')}
                  </span>
                </div>
                <p className="text-emerald-700 dark:text-emerald-300">
                  {rec.externalStateNote}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* Impure Function Column */}
        <div className="rounded-md border border-rose-500/40 bg-surface p-3.5 space-y-3">
          <div className="flex items-center justify-between border-b border-border pb-2">
            <div className="flex items-center gap-2">
              <ShieldAlert className="h-4 w-4 text-rose-500" />
              <h3 className="text-xs font-semibold text-foreground">
                Impure Function
              </h3>
            </div>
            <Badge variant="danger">Mutates Input + External State</Badge>
          </div>

          <pre className="overflow-x-auto rounded-sm border border-border bg-surface-subtle p-2.5 font-mono text-[11px] text-foreground">
            <code>{`let externalCounter = ${externalCallCounter};
function applyDiscountImpure(items, pct) {
  externalCounter += 1; // Side effect!
  items.forEach(item => {
    item.price = item.price * (1 - pct/100) - externalCounter * 5;
  });
  return items;
}`}</code>
          </pre>

          <div className="rounded-sm border border-border bg-surface-subtle/40 p-2 font-mono text-[11px]">
            <span className="text-muted-foreground">Mutated impureCart: </span>
            <span className="text-rose-600 dark:text-rose-400 font-semibold">
              {impureCart.map((i) => `${i.name}:₹${i.price}`).join(', ')}
            </span>
          </div>

          <Button
            type="button"
            size="sm"
            variant="outline"
            onClick={invokeImpure}
            className="w-full"
          >
            <Play className="h-3.5 w-3.5" />
            Call applyDiscountImpure(impureCart, {discountPct})
          </Button>

          <div className="max-h-48 space-y-1.5 overflow-y-auto font-mono text-[11px]">
            {impureHistory.map((rec) => (
              <div
                key={rec.callNumber}
                className="rounded-sm border border-rose-500/25 bg-rose-500/5 p-2 space-y-0.5"
              >
                <div className="flex justify-between font-semibold text-foreground">
                  <span>Call #{rec.callNumber}</span>
                  <span>
                    Out: {rec.outputSnapshot.map((i) => `₹${i.price}`).join(', ')}
                  </span>
                </div>
                <p className="text-rose-700 dark:text-rose-300">
                  {rec.externalStateNote}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* State & Reference Mutation Inspector */}
      <div className="rounded-md border border-border bg-surface p-3.5 space-y-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border pb-2">
          <h3 className="text-xs font-semibold text-foreground">
            State &amp; Reference Mutation Inspector
          </h3>
          <Badge variant={externalCallCounter > 0 ? 'danger' : 'success'}>
            {externalCallCounter > 0
              ? `Impure drift detected (${externalCallCounter} external mutations)`
              : 'No impure drift recorded yet'}
          </Badge>
        </div>

        <div className="grid gap-3 md:grid-cols-2 font-mono text-[11px]">
          <div className="rounded-sm border border-emerald-500/30 bg-emerald-500/5 p-2.5 space-y-1">
            <p className="font-semibold text-emerald-700 dark:text-emerald-300">
              Pure Path Integrity Check
            </p>
            <p className="text-muted-foreground">
              Original price preserved: <strong className="text-foreground">₹{pureCart[0]?.price}</strong> (expected ₹2000)
            </p>
            <p className="text-muted-foreground">
              Determinism across calls:{' '}
              <strong className="text-foreground">
                {pureHistory.length < 2 ||
                pureHistory[0]?.outputSnapshot[0]?.price ===
                  pureHistory[pureHistory.length - 1]?.outputSnapshot[0]?.price
                  ? 'IDENTICAL (Referentially Transparent)'
                  : 'Rate Slider Changed'}
              </strong>
            </p>
          </div>

          <div className="rounded-sm border border-rose-500/30 bg-rose-500/5 p-2.5 space-y-1">
            <p className="font-semibold text-rose-700 dark:text-rose-300">
              Impure Path Corruption Check
            </p>
            <p className="text-muted-foreground">
              Shared caller price after {externalCallCounter} call(s):{' '}
              <strong className="text-foreground">₹{impureCart[0]?.price}</strong>{' '}
              ({Math.round((2000 - (impureCart[0]?.price ?? 2000)) * 100) / 100 === 0
                ? 'uncorrupted'
                : `drifted -₹${Math.round((2000 - (impureCart[0]?.price ?? 2000)) * 100) / 100}`})
            </p>
            <p className="text-muted-foreground">
              Deterministic repeatability:{' '}
              <strong className="text-foreground">
                {externalCallCounter >= 2 ? 'FAILED (Output drifts every invocation)' : 'Call twice to observe drift'}
              </strong>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
