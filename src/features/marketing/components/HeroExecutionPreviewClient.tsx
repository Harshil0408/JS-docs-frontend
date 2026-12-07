'use client';

import { useState } from 'react';
import { ChevronLeft, ChevronRight, RotateCcw } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils/cn';

interface TraceStep {
  line: number;
  phase: string;
  stack: string[];
  scopeNote: string;
  memory: Array<{ name: string; value: string; ref?: string }>;
  output?: string;
}

const CODE_LINES = [
  'function createCounter(start) {',
  '  let count = start;',
  '  return function step() {',
  '    count += 1;',
  '    return count;',
  '  };',
  '}',
  'const next = createCounter(10);',
  'console.log(next(), next());',
];

const TRACE_STEPS: TraceStep[] = [
  {
    line: 8,
    phase: 'Call Stack Push',
    stack: ['Global', 'createCounter(10)'],
    scopeNote:
      '`createCounter` creates a Lexical Environment binding `start = 10` and `count = 10`.',
    memory: [
      { name: 'Global.next', value: '<uninitialized>' },
      { name: 'Env#1.count', value: '10', ref: 'Retained in Heap' },
    ],
  },
  {
    line: 6,
    phase: 'Closure Capture & Pop',
    stack: ['Global'],
    scopeNote:
      '`createCounter` pops off the Call Stack, yet returned `step` keeps a live `[[Environment]]` link to `Env#1`.',
    memory: [
      { name: 'Global.next', value: 'fn step()', ref: '-> Env#1' },
      { name: 'Env#1.count', value: '10', ref: 'Reachable via next' },
    ],
  },
  {
    line: 4,
    phase: 'First Call: next()',
    stack: ['Global', 'step()'],
    scopeNote:
      '`step()` looks up `count` up its closure chain, mutates `Env#1.count` from `10` to `11`, and returns `11`.',
    memory: [
      { name: 'Global.next', value: 'fn step()', ref: '-> Env#1' },
      { name: 'Env#1.count', value: '11', ref: 'Updated in place' },
    ],
    output: 'next() => 11',
  },
  {
    line: 9,
    phase: 'Second Call: next()',
    stack: ['Global'],
    scopeNote:
      'Second `next()` reads the exact same retained `Env#1`, mutating `11` -> `12` without polluting global scope.',
    memory: [
      { name: 'Global.next', value: 'fn step()', ref: '-> Env#1' },
      { name: 'Env#1.count', value: '12', ref: 'Shared live closure' },
    ],
    output: 'console.log => 11 12',
  },
];

export function HeroExecutionPreviewClient() {
  const [stepIdx, setStepIdx] = useState(0);
  const current = TRACE_STEPS[stepIdx] ?? TRACE_STEPS[0]!;

  return (
    <div
      aria-label="Interactive JavaScript closure execution preview"
      className="rounded-md border border-border bg-surface shadow-xs overflow-hidden"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border bg-surface-subtle/60 px-3.5 py-2.5">
        <div className="flex items-center gap-2">
          <span className="font-mono text-[11px] font-medium text-foreground">
            closure-inspector.js
          </span>
          <Badge variant="accent" className="text-[10px]">
            Step {stepIdx + 1} / {TRACE_STEPS.length}
          </Badge>
        </div>

        <div className="flex items-center gap-1">
          <Button
            type="button"
            size="sm"
            variant="ghost"
            onClick={() => setStepIdx((i) => Math.max(0, i - 1))}
            disabled={stepIdx === 0}
            aria-label="Previous execution step"
            className="h-7 px-2 text-xs"
          >
            <ChevronLeft className="h-3.5 w-3.5" />
          </Button>
          <Button
            type="button"
            size="sm"
            variant="outline"
            onClick={() =>
              setStepIdx((i) => (i + 1) % TRACE_STEPS.length)
            }
            className="h-7 px-2.5 text-[11px]"
          >
            <span>Step Next</span>
            <ChevronRight className="h-3.5 w-3.5" />
          </Button>
          <Button
            type="button"
            size="sm"
            variant="ghost"
            onClick={() => setStepIdx(0)}
            disabled={stepIdx === 0}
            aria-label="Reset preview"
            className="h-7 px-2"
          >
            <RotateCcw className="h-3 w-3" />
          </Button>
        </div>
      </div>

      <div className="grid divide-y divide-border md:grid-cols-[1.15fr_1fr] md:divide-x md:divide-y-0">
        {/* Code Lines */}
        <pre className="overflow-x-auto bg-surface p-3.5 font-mono text-[11px] leading-5 text-foreground">
          {CODE_LINES.map((text, idx) => {
            const lineNum = idx + 1;
            const active = lineNum === current.line;
            return (
              <div
                key={lineNum}
                className={cn(
                  'flex items-center gap-3 rounded-xs px-1.5',
                  active ? 'bg-accent/15 text-foreground' : 'text-muted-foreground'
                )}
              >
                <span className="w-4 shrink-0 select-none text-right text-[10px] opacity-60">
                  {lineNum}
                </span>
                <code className={cn(active && 'font-semibold text-foreground')}>
                  {text}
                </code>
              </div>
            );
          })}
        </pre>

        {/* Live Inspector Column */}
        <div className="space-y-3 bg-surface-subtle/35 p-3.5 text-xs">
          <div>
            <p className="font-mono text-[10px] uppercase tracking-wider text-accent">
              {current.phase}
            </p>
            <p className="mt-1 leading-relaxed text-muted-foreground">
              {current.scopeNote}
            </p>
          </div>

          <div className="space-y-1.5">
            <p className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
              Call Stack (Top → Bottom)
            </p>
            <div className="flex flex-wrap gap-1.5">
              {[...current.stack].reverse().map((frame) => (
                <span
                  key={frame}
                  className="rounded-sm border border-border bg-surface px-2 py-0.5 font-mono text-[11px] text-foreground"
                >
                  {frame}
                </span>
              ))}
            </div>
          </div>

          <div className="space-y-1.5">
            <p className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
              Retained Lexical Environment
            </p>
            <div className="space-y-1">
              {current.memory.map((item) => (
                <div
                  key={item.name}
                  className="flex items-center justify-between gap-2 rounded-sm border border-border bg-surface px-2 py-1 font-mono text-[11px]"
                >
                  <span className="text-foreground">{item.name}</span>
                  <span className="text-accent">{item.value}</span>
                </div>
              ))}
            </div>
          </div>

          {current.output ? (
            <div className="rounded-sm border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-1.5 font-mono text-[11px] text-emerald-700 dark:text-emerald-300">
              {current.output}
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}
