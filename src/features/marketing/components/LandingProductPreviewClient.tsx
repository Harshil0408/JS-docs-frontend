'use client';

import { useState } from 'react';
import dynamic from 'next/dynamic';
import Link from 'next/link';
import {
  ArrowRight,
  Brain,
  CheckCircle2,
  Code2,
  Cpu,
  GitBranch,
  Layers,
  Play,
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils/cn';

const LazyCodePlayground = dynamic(
  () =>
    import('@/components/shared/CodePlayground').then(
      (mod) => mod.CodePlayground
    ),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-64 items-center justify-center rounded-md border border-border bg-surface-subtle/40 font-mono text-xs text-muted-foreground">
        Loading lazy Monaco editor…
      </div>
    ),
  }
);

type PreviewTab =
  | 'execution'
  | 'closures'
  | 'references'
  | 'playground'
  | 'practice'
  | 'progress';

const SAMPLE_QUESTION = {
  prompt:
    'In strict mode, `const user = { name: "Asha", greet() { return this?.name; } }; const fn = user.greet; console.log(fn());` What prints?',
  options: [
    'undefined (detaching the method drops the `user` object before the dot)',
    '"Asha" (functions remember which object originally defined them)',
    'Throws SyntaxError at `const fn = user.greet`',
    'Window',
  ],
  correctIdx: 0,
  explanation:
    'For regular functions, JavaScript resolves `this` at CALL time. Calling `fn()` directly leaves nothing before the dot, so `this` is `undefined` in strict mode.',
};

const INITIAL_SANDBOX_SNIPPET = `function createLimiter(maxCalls) {
  let count = 0;
  return function run(taskName) {
    if (count >= maxCalls) return 'blocked:' + taskName;
    count += 1;
    return 'ok:' + taskName + '#' + count;
  };
}

const runner = createLimiter(2);
return [runner('A'), runner('B'), runner('C')];`;

export function LandingProductPreviewClient({
  totalTopics,
  totalQuestions,
  totalProjects,
}: {
  totalTopics: number;
  totalQuestions: number;
  totalProjects: number;
}) {
  const [tab, setTab] = useState<PreviewTab>('execution');

  // Closure experiment state
  const [deposits, setDeposits] = useState<number[]>([500]);
  const balance = deposits.reduce((a, b) => a + b, 0);

  // Reference visualizer state
  const [mutateNested, setMutateNested] = useState(false);

  // Practice sample state
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [checkedPractice, setCheckedPractice] = useState(false);

  // Lazy playground state
  const [playgroundEnabled, setPlaygroundEnabled] = useState(false);
  const [sandboxCode, setSandboxCode] = useState(INITIAL_SANDBOX_SNIPPET);
  const [sandboxOutput, setSandboxOutput] = useState<string | null>(null);

  const runLightweightPreview = () => {
    try {
      const fn = new Function(sandboxCode);
      const result = fn();
      setSandboxOutput(JSON.stringify(result));
    } catch (err) {
      setSandboxOutput(
        err instanceof Error ? `Error: ${err.message}` : 'Runtime error'
      );
    }
  };

  const tabs: Array<{
    id: PreviewTab;
    label: string;
    icon: typeof Cpu;
  }> = [
    { id: 'execution', label: 'Execution Visualizer', icon: Cpu },
    { id: 'closures', label: 'Closure Experiment', icon: Layers },
    { id: 'references', label: 'Object References', icon: GitBranch },
    { id: 'playground', label: 'Code Playground', icon: Code2 },
    { id: 'practice', label: 'Practice Session', icon: Brain },
    { id: 'progress', label: 'Learning Progress', icon: CheckCircle2 },
  ];

  return (
    <div className="rounded-md border border-border bg-surface overflow-hidden">
      {/* Tab Strip */}
      <div
        role="tablist"
        aria-label="Product capability previews"
        className="flex flex-wrap items-center gap-1 border-b border-border bg-surface-subtle/50 p-2"
      >
        {tabs.map((t) => {
          const Icon = t.icon;
          const active = tab === t.id;
          return (
            <button
              key={t.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setTab(t.id)}
              className={cn(
                'inline-flex items-center gap-1.5 rounded-sm px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer',
                active
                  ? 'border border-border bg-surface text-foreground shadow-2xs'
                  : 'border border-transparent text-muted-foreground hover:text-foreground'
              )}
            >
              <Icon className={cn('h-3.5 w-3.5', active && 'text-accent')} />
              <span>{t.label}</span>
            </button>
          );
        })}
      </div>

      {/* Tab Content */}
      <div className="p-5 sm:p-6">
        {tab === 'execution' ? (
          <div className="grid gap-6 md:grid-cols-2 md:items-center">
            <div className="space-y-3">
              <Badge variant="outline">Interactive Simulator</Badge>
              <h3 className="text-base font-semibold text-foreground">
                Inspect Creation Phase vs Execution Phase Step by Step
              </h3>
              <p className="text-xs leading-relaxed text-muted-foreground">
                Instead of guessing why `var` logs `undefined` while `let`
                throws a ReferenceError in the Temporal Dead Zone, watch how
                JavaScript creates lexical bindings before line 1 executes.
              </p>
              <Link
                href="/roadmap/week-1/execution-contexts"
                className="inline-flex items-center gap-1.5 text-xs font-medium text-accent hover:underline"
              >
                <span>Open Full Execution Context Lab</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
            <div className="rounded-sm border border-border bg-surface-subtle/40 p-4 font-mono text-[11px] space-y-2.5">
              <div className="flex items-center justify-between text-muted-foreground">
                <span>Phase 1 · Creation</span>
                <span className="text-accent">Memory Allocated</span>
              </div>
              <div className="space-y-1 rounded-sm border border-border bg-surface p-2.5">
                <div>score -&gt; undefined (var binding initialized)</div>
                <div className="text-amber-600 dark:text-amber-400">
                  bonus -&gt; &lt;uninitialized TDZ&gt; (let binding)
                </div>
                <div>applyBonus() -&gt; fn reference hoisted</div>
              </div>
            </div>
          </div>
        ) : null}

        {tab === 'closures' ? (
          <div className="grid gap-6 md:grid-cols-2 md:items-center">
            <div className="space-y-3">
              <Badge variant="outline">Interactive State Experiment</Badge>
              <h3 className="text-base font-semibold text-foreground">
                Private Lexical Scope Retaining State Without Globals
              </h3>
              <p className="text-xs leading-relaxed text-muted-foreground">
                Click Deposit below to simulate calling a closure returned from
                `createVault()`. Notice callers can mutate balance only through
                exposed methods—direct external writes are impossible.
              </p>
              <Link
                href="/roadmap/week-1/closures-lexical-env"
                className="inline-flex items-center gap-1.5 text-xs font-medium text-accent hover:underline"
              >
                <span>Open Closure Bank Lab</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>

            <div className="rounded-sm border border-border bg-surface-subtle/40 p-4 space-y-3">
              <div className="flex items-center justify-between">
                <span className="font-mono text-xs text-muted-foreground">
                  Vault Private Closure Balance
                </span>
                <span className="font-mono text-lg font-semibold text-accent">
                  ₹{balance}
                </span>
              </div>
              <div className="flex flex-wrap gap-2">
                <Button
                  type="button"
                  size="sm"
                  onClick={() => setDeposits((d) => [...d, 250])}
                >
                  vault.deposit(250)
                </Button>
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={() => setDeposits([500])}
                >
                  Reset Vault
                </Button>
              </div>
              <p className="font-mono text-[11px] text-muted-foreground">
                Call history: {deposits.map((n) => `+${n}`).join(' → ')}
              </p>
            </div>
          </div>
        ) : null}

        {tab === 'references' ? (
          <div className="grid gap-6 md:grid-cols-2 md:items-center">
            <div className="space-y-3">
              <Badge variant="outline">Shallow Copy vs Reference Sharing</Badge>
              <h3 className="text-base font-semibold text-foreground">
                See Why Spread `{'{ ...user }'}` Still Shares Nested Objects
              </h3>
              <p className="text-xs leading-relaxed text-muted-foreground">
                Toggle the nested mutation below. Spreading creates a fresh outer
                reference (`copy !== original`), yet `copy.settings ===
                original.settings` still points to the same nested Heap node.
              </p>
              <Link
                href="/roadmap/week-1/shallow-copy"
                className="inline-flex items-center gap-1.5 text-xs font-medium text-accent hover:underline"
              >
                <span>Open Memory &amp; Copy Visualizer</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>

            <div className="rounded-sm border border-border bg-surface-subtle/40 p-4 space-y-3 font-mono text-[11px]">
              <div className="flex items-center justify-between gap-2">
                <span className="text-muted-foreground">
                  const copy = {'{ ...original }'};
                </span>
                <Button
                  type="button"
                  size="sm"
                  variant={mutateNested ? 'secondary' : 'default'}
                  onClick={() => setMutateNested((v) => !v)}
                >
                  {mutateNested
                    ? 'Reset copy.settings.theme'
                    : "copy.settings.theme = 'dark'"}
                </Button>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div className="rounded-sm border border-border bg-surface p-2.5">
                  <p className="text-[10px] text-muted-foreground">original</p>
                  <p className="mt-1">
                    theme:{' '}
                    <span className="text-accent">
                      {mutateNested ? "'dark'" : "'light'"}
                    </span>
                  </p>
                </div>
                <div className="rounded-sm border border-border bg-surface p-2.5">
                  <p className="text-[10px] text-muted-foreground">copy</p>
                  <p className="mt-1">
                    theme:{' '}
                    <span className="text-accent">
                      {mutateNested ? "'dark'" : "'light'"}
                    </span>
                  </p>
                </div>
              </div>
              <p className="text-muted-foreground">
                original.settings === copy.settings →{' '}
                <strong className="text-foreground">true</strong>
              </p>
            </div>
          </div>
        ) : null}

        {tab === 'playground' ? (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="space-y-0.5">
                <h3 className="text-sm font-semibold text-foreground">
                  Lazy-Loaded Interactive Code Playground
                </h3>
                <p className="text-xs text-muted-foreground">
                  Monaco Editor stays unloaded during initial page paint for
                  fast performance, loading only when requested.
                </p>
              </div>
              {!playgroundEnabled ? (
                <Button
                  type="button"
                  size="sm"
                  onClick={() => setPlaygroundEnabled(true)}
                >
                  <Code2 className="h-3.5 w-3.5" />
                  <span>Load Full Monaco Editor</span>
                </Button>
              ) : (
                <Button
                  type="button"
                  size="sm"
                  onClick={runLightweightPreview}
                >
                  <Play className="h-3.5 w-3.5" />
                  <span>Run Preview Snippet</span>
                </Button>
              )}
            </div>

            {playgroundEnabled ? (
              <>
                <LazyCodePlayground
                  code={sandboxCode}
                  onChange={setSandboxCode}
                  onReset={() => setSandboxCode(INITIAL_SANDBOX_SNIPPET)}
                  height="210px"
                  label="closure-limiter.js"
                />
                {sandboxOutput ? (
                  <div className="rounded-sm border border-border bg-surface-subtle/50 p-2.5 font-mono text-xs text-foreground">
                    Output: {sandboxOutput}
                  </div>
                ) : null}
              </>
            ) : (
              <pre className="overflow-x-auto rounded-sm border border-border bg-surface-subtle/50 p-4 font-mono text-[11px] leading-5 text-foreground">
                {INITIAL_SANDBOX_SNIPPET}
              </pre>
            )}
          </div>
        ) : null}

        {tab === 'practice' ? (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="space-y-0.5">
                <Badge variant="accent">Sample Recall Check</Badge>
                <h3 className="text-sm font-semibold text-foreground">
                  Randomized Five-Question Topic Drills
                </h3>
              </div>
              <Link
                href="/roadmap/week-2/getters-setters-this"
                className="text-xs font-medium text-accent hover:underline"
              >
                Open Full 5-Question Session →
              </Link>
            </div>

            <p className="text-xs font-medium text-foreground">
              {SAMPLE_QUESTION.prompt}
            </p>

            <div className="grid gap-2 sm:grid-cols-2">
              {SAMPLE_QUESTION.options.map((opt, idx) => {
                const selected = selectedOption === idx;
                const isRight = idx === SAMPLE_QUESTION.correctIdx;
                return (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => {
                      setSelectedOption(idx);
                      setCheckedPractice(false);
                    }}
                    className={cn(
                      'rounded-sm border px-3 py-2 text-left text-xs transition-colors cursor-pointer',
                      checkedPractice && isRight
                        ? 'border-emerald-500/60 bg-emerald-500/10 text-foreground'
                        : checkedPractice && selected && !isRight
                          ? 'border-rose-500/60 bg-rose-500/10 text-foreground'
                          : selected
                            ? 'border-accent bg-accent/10 text-foreground'
                            : 'border-border bg-surface-subtle/35 text-muted-foreground hover:text-foreground'
                    )}
                  >
                    {opt}
                  </button>
                );
              })}
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <Button
                type="button"
                size="sm"
                disabled={selectedOption === null}
                onClick={() => setCheckedPractice(true)}
              >
                Check Answer
              </Button>
              {checkedPractice ? (
                <p className="text-xs text-muted-foreground">
                  <strong className="text-foreground">Why:</strong>{' '}
                  {SAMPLE_QUESTION.explanation}
                </p>
              ) : null}
            </div>
          </div>
        ) : null}

        {tab === 'progress' ? (
          <div className="grid gap-6 md:grid-cols-2 md:items-center">
            <div className="space-y-3">
              <Badge variant="outline">Server-Synced Mastery &amp; Revision</Badge>
              <h3 className="text-base font-semibold text-foreground">
                Track Understood Topics, Weak Concepts &amp; Coding Solutions
              </h3>
              <p className="text-xs leading-relaxed text-muted-foreground">
                Your dashboard pulls real status across all {totalTopics}{' '}
                chapters, {totalQuestions} practice questions, and{' '}
                {totalProjects} Web-Worker tested builds—then surfaces missed
                concepts automatically in your spaced revision queue.
              </p>
              <Link
                href="/dashboard"
                className="inline-flex items-center gap-1.5 text-xs font-medium text-accent hover:underline"
              >
                <span>Open Your Workspace Dashboard</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>

            <div className="grid grid-cols-2 gap-2.5 text-xs">
              <div className="rounded-sm border border-border bg-surface-subtle/40 p-3">
                <p className="text-muted-foreground">Published Chapters</p>
                <p className="mt-1 font-mono text-lg font-semibold text-foreground">
                  {totalTopics}
                </p>
              </div>
              <div className="rounded-sm border border-border bg-surface-subtle/40 p-3">
                <p className="text-muted-foreground">Question Bank</p>
                <p className="mt-1 font-mono text-lg font-semibold text-foreground">
                  {totalQuestions}
                </p>
              </div>
              <div className="rounded-sm border border-border bg-surface-subtle/40 p-3">
                <p className="text-muted-foreground">Utility Builds</p>
                <p className="mt-1 font-mono text-lg font-semibold text-foreground">
                  {totalProjects}
                </p>
              </div>
              <div className="rounded-sm border border-border bg-surface-subtle/40 p-3">
                <p className="text-muted-foreground">Spaced Revision</p>
                <p className="mt-1 font-mono text-lg font-semibold text-accent">
                  Enabled
                </p>
              </div>
            </div>
          </div>
        ) : null}
      </div>
    </div>
  );
}
