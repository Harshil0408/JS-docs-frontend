'use client';

import { useEffect, useMemo, useState } from 'react';
import { ArrowRight, Calculator, Code2, Layers } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  calculatePriceNormal,
  curriedPriceCalculator,
} from '@/features/functions-playground/lib/functional-engines';
import { useLabSessionStore } from '@/stores/useLabSessionStore';

interface CurryingPlaygroundLabProps {
  topicId: string;
  labTitle: string;
}

export function CurryingPlaygroundLab({
  topicId,
  labTitle,
}: CurryingPlaygroundLabProps) {
  const setTelemetry = useLabSessionStore((s) => s.setTelemetry);

  const [basePrice, setBasePrice] = useState(1200);
  const [taxPercent, setTaxPercent] = useState(18);
  const [discountPercent, setDiscountPercent] = useState(10);
  const [quantity, setQuantity] = useState(2);

  // Interactive Normal -> Curried Converter State
  const [convFnName, setConvFnName] = useState('formatLog');
  const [convParamsRaw, setConvParamsRaw] = useState('env, level, message');
  const [convSampleArgsRaw, setConvSampleArgsRaw] = useState('prod, WARN, Cache miss');

  const normalResult = useMemo(
    () => calculatePriceNormal(basePrice, taxPercent, discountPercent, quantity),
    [basePrice, discountPercent, quantity, taxPercent]
  );

  // Build real partial-application chain using curriedPriceCalculator
  const stageBreakdown = useMemo(() => {
    const withTax = curriedPriceCalculator(taxPercent);
    const withTaxAndDiscount = withTax(discountPercent);
    const withProduct = withTaxAndDiscount(basePrice);
    const curriedFinal = withProduct(quantity);
    return { curriedFinal };
  }, [basePrice, discountPercent, quantity, taxPercent]);

  useEffect(() => {
    setTelemetry({
      topicId,
      labTitle,
      engineMode: 'instrumented-runtime',
      stepIndex: 3,
      totalSteps: 4,
      phase: 'curried-evaluation',
      activeLine: null,
      activeFrameName: 'quantity => PriceBreakdown',
      callStackDepth: 1,
      heapObjectCount: 3,
      reachableHeapCount: 3,
      statusNote: `Curried call (${taxPercent}%)(${discountPercent}%)(₹${basePrice})(${quantity}) = ₹${stageBreakdown.curriedFinal.finalTotal}`,
    });
  }, [
    basePrice,
    discountPercent,
    labTitle,
    quantity,
    setTelemetry,
    stageBreakdown.curriedFinal.finalTotal,
    taxPercent,
    topicId,
  ]);

  const applyPreset = (preset: {
    base: number;
    tax: number;
    discount: number;
    qty: number;
  }) => {
    setBasePrice(preset.base);
    setTaxPercent(preset.tax);
    setDiscountPercent(preset.discount);
    setQuantity(preset.qty);
  };

  return (
    <div className="space-y-4">
      {/* Configurable Inputs */}
      <div className="rounded-md border border-border bg-surface p-3.5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border pb-2">
          <div className="flex items-center gap-2">
            <Calculator className="h-4 w-4 text-accent" />
            <h3 className="text-xs font-semibold text-foreground">
              Configurable Price Calculator
            </h3>
          </div>
          <div className="flex flex-wrap gap-1.5">
            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={() =>
                applyPreset({ base: 1000, tax: 18, discount: 0, qty: 1 })
              }
            >
              Standard 18% GST
            </Button>
            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={() =>
                applyPreset({ base: 2400, tax: 18, discount: 20, qty: 3 })
              }
            >
              Bulk Festival 20% Off
            </Button>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          <div className="space-y-1">
            <label className="text-[11px] font-medium text-muted-foreground">
              Base Price (₹)
            </label>
            <Input
              type="number"
              min={0}
              value={basePrice}
              onChange={(e) => setBasePrice(Math.max(0, Number(e.target.value) || 0))}
            />
          </div>
          <div className="space-y-1">
            <label className="text-[11px] font-medium text-muted-foreground">
              Tax (%)
            </label>
            <Input
              type="number"
              min={0}
              max={100}
              value={taxPercent}
              onChange={(e) =>
                setTaxPercent(Math.max(0, Number(e.target.value) || 0))
              }
            />
          </div>
          <div className="space-y-1">
            <label className="text-[11px] font-medium text-muted-foreground">
              Discount (%)
            </label>
            <Input
              type="number"
              min={0}
              max={100}
              value={discountPercent}
              onChange={(e) =>
                setDiscountPercent(Math.max(0, Number(e.target.value) || 0))
              }
            />
          </div>
          <div className="space-y-1">
            <label className="text-[11px] font-medium text-muted-foreground">
              Quantity
            </label>
            <Input
              type="number"
              min={1}
              value={quantity}
              onChange={(e) => setQuantity(Math.max(1, Number(e.target.value) || 1))}
            />
          </div>
        </div>
      </div>

      {/* Currying Stages & Captured Closure Arguments */}
      <div className="rounded-md border border-border bg-surface p-3.5 space-y-3">
        <div className="flex items-center justify-between border-b border-border pb-2">
          <div className="flex items-center gap-2">
            <Layers className="h-4 w-4 text-indigo-500" />
            <h3 className="text-xs font-semibold text-foreground">
              Arguments Captured at Each Currying Stage
            </h3>
          </div>
          <Badge variant="info">Unary Closure Chain</Badge>
        </div>

        <div className="grid gap-2 sm:grid-cols-4">
          <div className="rounded-sm border border-border bg-surface-subtle/50 p-2.5 font-mono text-[11px] space-y-1">
            <span className="text-[10px] text-accent">Stage 1</span>
            <p className="font-semibold text-foreground">withTax({taxPercent})</p>
            <p className="text-muted-foreground">
              Captures: <span className="text-foreground">tax = {taxPercent}%</span>
            </p>
          </div>

          <div className="rounded-sm border border-border bg-surface-subtle/50 p-2.5 font-mono text-[11px] space-y-1">
            <span className="text-[10px] text-accent">Stage 2</span>
            <p className="font-semibold text-foreground">
              ({discountPercent})
            </p>
            <p className="text-muted-foreground">
              Captures: <span className="text-foreground">tax={taxPercent}, disc={discountPercent}</span>
            </p>
          </div>

          <div className="rounded-sm border border-border bg-surface-subtle/50 p-2.5 font-mono text-[11px] space-y-1">
            <span className="text-[10px] text-accent">Stage 3</span>
            <p className="font-semibold text-foreground">({basePrice})</p>
            <p className="text-muted-foreground">
              Captures: <span className="text-foreground">+ base={basePrice}</span>
            </p>
          </div>

          <div className="rounded-sm border border-emerald-500/40 bg-emerald-500/10 p-2.5 font-mono text-[11px] space-y-1">
            <span className="text-[10px] text-emerald-700 dark:text-emerald-400">
              Stage 4 · Final
            </span>
            <p className="font-semibold text-foreground">({quantity})</p>
            <p className="font-semibold text-emerald-700 dark:text-emerald-300">
              Total: ₹{stageBreakdown.curriedFinal.finalTotal}
            </p>
          </div>
        </div>
      </div>

      {/* Side-by-Side Comparison: Normal vs Curried */}
      <div className="grid gap-3 md:grid-cols-2">
        <div className="rounded-md border border-border bg-surface p-3.5 space-y-2">
          <div className="flex items-center justify-between">
            <h4 className="text-xs font-semibold text-foreground">
              Normal Multi-Arg Function
            </h4>
            <Badge variant="outline">All args at once</Badge>
          </div>
          <pre className="overflow-x-auto rounded-sm border border-border bg-surface-subtle p-2.5 font-mono text-[11px] text-foreground">
            <code>{`calculatePrice(${basePrice}, ${taxPercent}, ${discountPercent}, ${quantity})
// => ₹${normalResult.finalTotal}`}</code>
          </pre>
          <p className="text-[11px] text-muted-foreground">
            Every caller must supply tax and discount repeatedly unless wrapped manually.
          </p>
        </div>

        <div className="rounded-md border border-border bg-surface p-3.5 space-y-2">
          <div className="flex items-center justify-between">
            <h4 className="text-xs font-semibold text-foreground">
              Curried & Partial Reuse
            </h4>
            <Badge variant="accent">Composable</Badge>
          </div>
          <pre className="overflow-x-auto rounded-sm border border-border bg-surface-subtle p-2.5 font-mono text-[11px] text-foreground">
            <code>{`const withPromo = curriedPrice(${taxPercent})(${discountPercent});
const itemQuote = withPromo(${basePrice});
itemQuote(${quantity}) // => ₹${stageBreakdown.curriedFinal.finalTotal}`}</code>
          </pre>
          <div className="flex items-center gap-2 text-[11px] text-muted-foreground">
            <span>Subtotal ₹{normalResult.subtotal}</span>
            <ArrowRight className="h-3 w-3" />
            <span>-₹{normalResult.discountAmount} disc</span>
            <ArrowRight className="h-3 w-3" />
            <span>+₹{normalResult.taxAmount} tax</span>
            <ArrowRight className="h-3 w-3" />
            <span className="font-semibold text-foreground">
              ₹{normalResult.finalTotal}
            </span>
          </div>
        </div>
      </div>
      {/* Normal to Curried Interactive Converter */}
      <div className="rounded-md border border-border bg-surface p-3.5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border pb-2">
          <div className="flex items-center gap-2">
            <Code2 className="h-3.5 w-3.5 text-accent" />
            <h4 className="text-xs font-semibold text-foreground">
              Normal to Curried Function Converter
            </h4>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {[
              { fn: 'formatLog', params: 'env, level, message', args: 'prod, WARN, Cache miss' },
              { fn: 'buildUrl', params: 'protocol, host, route', args: 'https, api.dev, /users' },
              { fn: 'calcNet', params: 'taxRate, coupon, price', args: '0.18, 50, 1000' },
            ].map((p) => (
              <Button
                key={p.fn}
                type="button"
                size="sm"
                variant="outline"
                onClick={() => {
                  setConvFnName(p.fn);
                  setConvParamsRaw(p.params);
                  setConvSampleArgsRaw(p.args);
                }}
              >
                {p.fn}
              </Button>
            ))}
          </div>
        </div>

        <div className="grid gap-2.5 sm:grid-cols-3">
          <div className="space-y-1">
            <label className="text-[11px] font-medium text-muted-foreground">
              Function Name
            </label>
            <Input
              value={convFnName}
              onChange={(e) => setConvFnName(e.target.value)}
              className="font-mono"
            />
          </div>
          <div className="space-y-1">
            <label className="text-[11px] font-medium text-muted-foreground">
              Parameters (comma separated)
            </label>
            <Input
              value={convParamsRaw}
              onChange={(e) => setConvParamsRaw(e.target.value)}
              className="font-mono"
            />
          </div>
          <div className="space-y-1">
            <label className="text-[11px] font-medium text-muted-foreground">
              Sample Call Arguments
            </label>
            <Input
              value={convSampleArgsRaw}
              onChange={(e) => setConvSampleArgsRaw(e.target.value)}
              className="font-mono"
            />
          </div>
        </div>

        {(() => {
          const validIdent = /^[A-Za-z_$][A-Za-z0-9_$]*$/;
          const rawName = convFnName.trim() || 'transform';
          const isValidName = validIdent.test(rawName);
          const cleanName = isValidName ? rawName : 'transform';

          const rawParams = convParamsRaw
            .split(',')
            .map((p) => p.trim())
            .filter(Boolean);
          const invalidParams = rawParams.filter((p) => !validIdent.test(p));
          const safeParams =
            rawParams.length > 0 && invalidParams.length === 0
              ? rawParams
              : ['a', 'b'];

          const sampleArgs = convSampleArgsRaw
            .split(',')
            .map((a) => a.trim())
            .filter(Boolean);
          const bodyExpr = safeParams.map((p) => `\${${p}}`).join(' | ');
          const normalCode = `function ${cleanName}(${safeParams.join(', ')}) {\n  return \`${bodyExpr}\`;\n}\n${cleanName}(${safeParams.map((p, i) => JSON.stringify(sampleArgs[i] ?? p)).join(', ')});`;
          const curriedHeader = safeParams.map((p) => `(${p}) =>`).join(' ');
          const curriedCalls = safeParams
            .map((p, i) => `(${JSON.stringify(sampleArgs[i] ?? p)})`)
            .join('');
          const curriedCode = `const ${cleanName}Curried = ${curriedHeader}\n  \`${bodyExpr}\`;\n${cleanName}Curried${curriedCalls};\n// => ${JSON.stringify(safeParams.map((p, i) => sampleArgs[i] ?? p).join(' | '))}`;

          return (
            <div className="space-y-2.5">
              {!isValidName || invalidParams.length > 0 ? (
                <p className="rounded-sm border border-amber-500/40 bg-amber-500/10 px-2.5 py-1.5 text-[11px] text-amber-700 dark:text-amber-300">
                  Identifier notice: Use valid JS identifier characters (letters, digits, `_`, `$`, never starting with a digit). Showing safe preview defaults for invalid entries.
                </p>
              ) : null}
              <div className="grid gap-3 md:grid-cols-2">
                <pre className="overflow-x-auto rounded-sm border border-border bg-surface-subtle p-2.5 font-mono text-[11px] text-foreground">
                  <code>{normalCode}</code>
                </pre>
                <pre className="overflow-x-auto rounded-sm border border-accent/35 bg-accent/5 p-2.5 font-mono text-[11px] text-foreground">
                  <code>{curriedCode}</code>
                </pre>
              </div>
            </div>
          );
        })()}
      </div>
    </div>
  );
}
