'use client';

import { useState } from 'react';
import { ArrowRight, GitCompare, Play, Sparkles } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import type { ExecutionStepSnapshot } from '@/types/interpreter';
import { cn } from '@/lib/utils/cn';

interface ScopeExperimentsBarProps {
  topicId: string;
  creationStep?: ExecutionStepSnapshot;
  currentStep?: ExecutionStepSnapshot;
  currentStepIndex: number;
  onJumpToStep: (index: number) => void;
  onLoadSnippet: (code: string) => void;
}

const LOOP_EXPERIMENTS = {
  var: {
    label: 'for (var i = 0; ...)',
    scopeSummary: 'One single `i` binding in enclosing function/global scope (mutated on every pass)',
    closureResult: '[3, 3, 3]',
    outerResult: 'typeof i === "number" (i === 3 leaked outside loop!)',
    code: `const fns = [];
for (var i = 0; i < 3; i = i + 1) {
  fns.push(function () { return i; });
}
console.log(fns[0](), fns[1](), fns[2]());`,
  },
  let: {
    label: 'for (let i = 0; ...)',
    scopeSummary: 'Fresh per-iteration `let i` lexical environment copied cleanly for every pass',
    closureResult: '[0, 1, 2]',
    outerResult: 'typeof i === "undefined" (isolated to loop)',
    code: `const fns = [];
for (let i = 0; i < 3; i = i + 1) {
  fns.push(function () { return i; });
}
console.log(fns[0](), fns[1](), fns[2]());`,
  },
  constBlock: {
    label: 'if (true) { const vs var }',
    scopeSummary: '`const`/`let` stay trapped inside `{}` block; `var` leaks upward to enclosing function',
    closureResult: 'var leaks out; const throws ReferenceError outside',
    outerResult: 'const protects binding reassignment (allows nested property writes)',
    code: `if (true) {
  var leaked = "visible-outside";
  const scoped = "inside-only";
  console.log(scoped);
}
console.log(leaked);`,
  },
} as const;

export function ScopeExperimentsBar({
  topicId,
  creationStep,
  currentStep,
  currentStepIndex,
  onJumpToStep,
  onLoadSnippet,
}: ScopeExperimentsBarProps) {
  const [selectedKeywordMode, setSelectedKeywordMode] = useState<
    keyof typeof LOOP_EXPERIMENTS
  >('let');

  const showCreationDiff =
    topicId === 'week-1/hoisting-tdz' ||
    topicId === 'week-1/creation-execution-phases' ||
    topicId === 'week-1/execution-contexts';

  const showVarLetConstLab = topicId === 'week-1/var-let-const';

  if (!showCreationDiff && !showVarLetConstLab) {
    return null;
  }

  // Extract Global + current top environment creation bindings vs current values
  const creationBindings =
    creationStep?.environments.flatMap((env) =>
      env.bindings.map((b) => ({
        envLabel: env.label,
        name: b.name,
        kind: b.bindingKind,
        initialDisplay: b.value.display,
        initializedAtCreation: b.initialized,
      }))
    ) ?? [];

  const currentBindingsMap = new Map<string, string>();
  currentStep?.environments.forEach((env) => {
    env.bindings.forEach((b) => {
      currentBindingsMap.set(`${env.label}:${b.name}`, b.value.display);
    });
  });

  const activeLoopExp = LOOP_EXPERIMENTS[selectedKeywordMode];

  return (
    <div className="space-y-3">
      {showCreationDiff && creationBindings.length > 0 ? (
        <div className="rounded-md border border-border bg-surface p-3.5 space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border pb-2">
            <div className="flex items-center gap-2">
              <GitCompare className="h-3.5 w-3.5 text-accent" />
              <h3 className="text-xs font-semibold text-foreground">
                Creation Phase vs Current Step Diff
              </h3>
              <Badge variant="outline">Step #{currentStepIndex + 1}</Badge>
            </div>
            {currentStepIndex > 0 ? (
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={() => onJumpToStep(0)}
                className="h-6 px-2 text-[11px]"
              >
                Inspect Creation Phase (#1)
              </Button>
            ) : null}
          </div>

          <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
            {creationBindings.map((cb) => {
              const key = `${cb.envLabel}:${cb.name}`;
              const currentVal = currentBindingsMap.get(key) ?? cb.initialDisplay;
              const changed = currentVal !== cb.initialDisplay;
              return (
                <div
                  key={key}
                  className={cn(
                    'rounded-sm border p-2 font-mono text-[11px] space-y-1',
                    changed
                      ? 'border-accent/40 bg-accent/5'
                      : 'border-border bg-surface-subtle/40'
                  )}
                >
                  <div className="flex items-center justify-between gap-1.5">
                    <span className="font-semibold text-foreground truncate">
                      {cb.kind} {cb.name}
                    </span>
                    <Badge
                      variant={
                        cb.initializedAtCreation ? 'outline' : 'warning'
                      }
                      className="text-[9px]"
                    >
                      {cb.initializedAtCreation ? 'Init' : 'TDZ'}
                    </Badge>
                  </div>
                  <div className="flex items-center gap-1.5 text-[10px] text-muted-foreground">
                    <span className="truncate">{cb.initialDisplay}</span>
                    <ArrowRight className="h-2.5 w-2.5 shrink-0 text-accent" />
                    <span className="truncate font-semibold text-foreground">
                      {currentVal}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      ) : null}

      {showVarLetConstLab ? (
        <div className="rounded-md border border-border bg-surface p-3.5 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border pb-2">
            <div className="flex items-center gap-2">
              <Sparkles className="h-3.5 w-3.5 text-accent" />
              <h3 className="text-xs font-semibold text-foreground">
                Interactive Scope &amp; Loop Closure Switcher
              </h3>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {(Object.keys(LOOP_EXPERIMENTS) as Array<keyof typeof LOOP_EXPERIMENTS>).map(
                (key) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setSelectedKeywordMode(key)}
                    className={cn(
                      'rounded-sm border px-2 py-0.5 font-mono text-[11px] cursor-pointer transition-colors',
                      selectedKeywordMode === key
                        ? 'border-accent bg-accent/10 text-accent font-semibold'
                        : 'border-border bg-surface-subtle/50 text-muted-foreground hover:text-foreground'
                    )}
                  >
                    {LOOP_EXPERIMENTS[key].label}
                  </button>
                )
              )}
            </div>
          </div>

          <div className="grid gap-3 md:grid-cols-12">
            <pre className="md:col-span-6 overflow-x-auto rounded-sm border border-border bg-surface-subtle p-2.5 font-mono text-[11px] text-foreground">
              <code>{activeLoopExp.code}</code>
            </pre>
            <div className="md:col-span-6 flex flex-col justify-between gap-2 text-xs">
              <div className="space-y-1.5 rounded-sm border border-border bg-surface-subtle/35 p-2.5">
                <p className="text-foreground font-medium">
                  {activeLoopExp.scopeSummary}
                </p>
                <p className="font-mono text-[11px] text-accent">
                  Result: {activeLoopExp.closureResult}
                </p>
                <p className="font-mono text-[11px] text-muted-foreground">
                  Outer check: {activeLoopExp.outerResult}
                </p>
              </div>
              <Button
                type="button"
                size="sm"
                onClick={() => onLoadSnippet(activeLoopExp.code)}
                className="self-start"
              >
                <Play className="h-3.5 w-3.5" />
                <span>Load into Simulator Above</span>
              </Button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
