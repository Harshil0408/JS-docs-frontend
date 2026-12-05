'use client';

import { useState } from 'react';
import Link from 'next/link';
import {
  CheckCircle2,
  CheckSquare,
  Hammer,
  Layers,
  Play,
  ShieldCheck,
  Sparkles,
  Square,
  Terminal,
  XCircle,
} from 'lucide-react';
import { AppShell } from '@/components/layout/AppShell';
import { CodePlayground } from '@/components/shared/CodePlayground';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { getTopicById, getTopicHref } from '@/config/curriculum';
import { WEEK_1_REAL_WORLD_PROJECTS } from '@/content/week-1/real-world-projects';
import {
  evaluateChallengeCode,
  runCodeSnippetInWorker,
  type ChallengeEvaluationResult,
  type CodeSnippetRunResult,
} from '@/features/challenges/lib/challenge-evaluator';
import { useLearningStore } from '@/stores/useLearningStore';
import type { ChallengeDefinition } from '@/types/curriculum';
import { cn } from '@/lib/utils/cn';

function diffVariant(diff: 'beginner' | 'intermediate' | 'advanced') {
  if (diff === 'beginner') return 'success';
  if (diff === 'intermediate') return 'warning';
  return 'info';
}

export function RealWorldProjectsView({
  initialProjectId,
}: {
  initialProjectId?: string;
}) {
  const realWorldProgress = useLearningStore((s) => s.realWorldProgress);
  const recordRealWorldAttempt = useLearningStore(
    (s) => s.recordRealWorldAttempt
  );
  const toggleRealWorldExtension = useLearningStore(
    (s) => s.toggleRealWorldExtension
  );

  const [selectedId, setSelectedId] = useState<string>(() => {
    if (
      initialProjectId &&
      WEEK_1_REAL_WORLD_PROJECTS.some((p) => p.id === initialProjectId)
    ) {
      return initialProjectId;
    }
    return WEEK_1_REAL_WORLD_PROJECTS[0]?.id ?? '';
  });

  const [draftCodeMap, setDraftCodeMap] = useState<Record<string, string>>({});
  const [snippetMap, setSnippetMap] = useState<
    Record<string, CodeSnippetRunResult>
  >({});
  const [evalMap, setEvalMap] = useState<
    Record<string, ChallengeEvaluationResult>
  >({});
  const [runningSnippet, setRunningSnippet] = useState(false);
  const [runningTests, setRunningTests] = useState(false);

  const activeProject =
    WEEK_1_REAL_WORLD_PROJECTS.find((p) => p.id === selectedId) ??
    WEEK_1_REAL_WORLD_PROJECTS[0]!;
  const savedEntry = realWorldProgress[activeProject.id];
  const currentCode =
    draftCodeMap[activeProject.id] ??
    savedEntry?.lastCode ??
    activeProject.starterCode;

  const solvedCount = WEEK_1_REAL_WORLD_PROJECTS.filter((p) =>
    Boolean(realWorldProgress[p.id]?.solved)
  ).length;

  const adaptedChallenge: ChallengeDefinition = {
    id: activeProject.id,
    topicId: activeProject.relatedTopicIds[0] ?? 'week-1/closures-lexical-env',
    title: activeProject.title,
    difficulty: activeProject.difficulty,
    kind: 'code',
    prompt: activeProject.realWorldProblem,
    starterCode: activeProject.starterCode,
    testCases: activeProject.testCases,
    hints: activeProject.technicalConstraints,
    referenceInsight: activeProject.whyUseful,
  };

  const handleRunSnippet = async () => {
    setRunningSnippet(true);
    const res = await runCodeSnippetInWorker(currentCode);
    setRunningSnippet(false);
    setSnippetMap((prev) => ({ ...prev, [activeProject.id]: res }));
  };

  const handleRunTests = async () => {
    setRunningTests(true);
    const res = await evaluateChallengeCode(currentCode, adaptedChallenge);
    setRunningTests(false);
    setEvalMap((prev) => ({ ...prev, [activeProject.id]: res }));
    recordRealWorldAttempt(activeProject.id, res.allPassed, currentCode);
  };

  const handleToggleExtension = (taskLabel: string) => {
    toggleRealWorldExtension(activeProject.id, taskLabel);
  };

  const snippetPreview = snippetMap[activeProject.id];
  const evalResult = evalMap[activeProject.id];
  const checkedExtensions = savedEntry?.checkedExtensions ?? [];

  return (
    <AppShell breadcrumb="Workspace › Build It in Real Life">
      <div className="space-y-5">
        {/* Header */}
        <header className="flex flex-wrap items-center justify-between gap-3 border-b border-border pb-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <Hammer className="h-4 w-4 text-accent" />
              <h1 className="text-xl font-semibold tracking-tight text-foreground">
                Build It in Real Life
              </h1>
            </div>
            <p className="text-xs text-muted-foreground">
              Translate core JavaScript runtime mechanics into production-grade utilities verified directly inside an isolated Web Worker.
            </p>
          </div>
          <Badge variant={solvedCount === WEEK_1_REAL_WORLD_PROJECTS.length ? 'success' : 'accent'}>
            {solvedCount} / {WEEK_1_REAL_WORLD_PROJECTS.length} Builds Passed
          </Badge>
        </header>

        {/* Project Selector Strip */}
        <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
          {WEEK_1_REAL_WORLD_PROJECTS.map((proj) => {
            const isSelected = proj.id === activeProject.id;
            const isSolved = Boolean(realWorldProgress[proj.id]?.solved);
            return (
              <button
                key={proj.id}
                type="button"
                onClick={() => setSelectedId(proj.id)}
                className={cn(
                  'flex flex-col justify-between gap-1.5 rounded-md border p-3 text-left transition-colors cursor-pointer',
                  isSelected
                    ? 'border-accent bg-accent/10 text-foreground'
                    : 'border-border bg-surface text-muted-foreground hover:bg-surface-subtle hover:text-foreground'
                )}
              >
                <div className="flex items-center justify-between gap-1.5">
                  <Badge
                    variant={diffVariant(proj.difficulty)}
                    className="capitalize text-[10px]"
                  >
                    {proj.difficulty}
                  </Badge>
                  {isSolved ? (
                    <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500 shrink-0" />
                  ) : null}
                </div>
                <p className="text-xs font-semibold leading-snug text-foreground">
                  {proj.title}
                </p>
              </button>
            );
          })}
        </div>

        {/* Active Project Specification + Interactive Workbench */}
        <div className="space-y-4">
          {/* Brief & Specs */}
          <div className="rounded-md border border-border bg-surface p-4 space-y-4">
            <div className="flex flex-wrap items-start justify-between gap-2 border-b border-border pb-3">
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="text-base font-semibold text-foreground">
                    {activeProject.title}
                  </h2>
                  <Badge variant={diffVariant(activeProject.difficulty)} className="capitalize">
                    {activeProject.difficulty}
                  </Badge>
                  {savedEntry?.solved ? (
                    <Badge variant="success">Production Spec Passed</Badge>
                  ) : null}
                </div>
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {activeProject.relatedTopicIds.map((tid) => {
                    const topic = getTopicById(tid);
                    if (!topic) return null;
                    return (
                      <Link
                        key={tid}
                        href={getTopicHref(topic)}
                        className="rounded-xs border border-border bg-surface-subtle px-2 py-0.5 text-[11px] text-accent hover:border-accent/50"
                      >
                        {topic.title} →
                      </Link>
                    );
                  })}
                </div>
              </div>
            </div>

            <div className="grid gap-4 md:grid-cols-2 text-xs">
              <div className="space-y-1.5">
                <h3 className="font-semibold text-foreground flex items-center gap-1.5">
                  <Layers className="h-3.5 w-3.5 text-accent" />
                  <span>Real-World Problem</span>
                </h3>
                <p className="leading-relaxed text-muted-foreground">
                  {activeProject.realWorldProblem}
                </p>
              </div>
              <div className="space-y-1.5">
                <h3 className="font-semibold text-foreground flex items-center gap-1.5">
                  <Sparkles className="h-3.5 w-3.5 text-accent" />
                  <span>Why Useful in Practice</span>
                </h3>
                <p className="leading-relaxed text-muted-foreground">
                  {activeProject.whyUseful}
                </p>
              </div>
            </div>

            <div className="grid gap-4 md:grid-cols-2 text-xs">
              <div className="rounded-sm border border-border bg-surface-subtle/35 p-3 space-y-1.5">
                <h3 className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                  Functional Requirements
                </h3>
                <ul className="list-disc list-inside space-y-1 text-foreground">
                  {activeProject.functionalRequirements.map((req, idx) => (
                    <li key={`rw-req-${idx}`}>{req}</li>
                  ))}
                </ul>
              </div>

              <div className="rounded-sm border border-border bg-surface-subtle/35 p-3 space-y-1.5">
                <h3 className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
                  <ShieldCheck className="h-3.5 w-3.5 text-accent" />
                  <span>Technical Constraints</span>
                </h3>
                <ul className="list-disc list-inside space-y-1 text-foreground">
                  {activeProject.technicalConstraints.map((con, idx) => (
                    <li key={`rw-con-${idx}`}>{con}</li>
                  ))}
                </ul>
              </div>
            </div>

            {/* Expected Behavior Matrix */}
            <div className="space-y-1.5">
              <h3 className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                Expected Behavior
              </h3>
              <div className="overflow-x-auto rounded-sm border border-border">
                <table className="w-full border-collapse text-left text-xs">
                  <thead>
                    <tr className="border-b border-border bg-surface-subtle/50 text-muted-foreground">
                      <th className="px-3 py-2 font-medium">Scenario</th>
                      <th className="px-3 py-2 font-medium">Expected Outcome</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    {activeProject.expectedBehavior.map((row, idx) => (
                      <tr key={`beh-${idx}`}>
                        <td className="px-3 py-2 font-mono text-[11px] text-accent">
                          {row.scenario}
                        </td>
                        <td className="px-3 py-2 text-foreground">
                          {row.result}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>

          {/* Interactive Code Workbench */}
          <div className="rounded-md border border-border bg-surface p-4 space-y-3">
            <CodePlayground
              code={currentCode}
              onChange={(next) =>
                setDraftCodeMap((prev) => ({
                  ...prev,
                  [activeProject.id]: next,
                }))
              }
              onReset={() =>
                setDraftCodeMap((prev) => ({
                  ...prev,
                  [activeProject.id]: activeProject.starterCode,
                }))
              }
              height="310px"
              label={`${activeProject.id}.js`}
              headerActions={
                <div className="flex items-center gap-1.5">
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={() => void handleRunSnippet()}
                    disabled={runningSnippet || runningTests}
                    className="h-6 px-2.5 text-[11px]"
                  >
                    <Terminal className="h-3 w-3" />
                    <span>{runningSnippet ? 'Running…' : 'Run Code'}</span>
                  </Button>
                  <Button
                    type="button"
                    size="sm"
                    onClick={() => void handleRunTests()}
                    disabled={runningTests || runningSnippet}
                    className="h-6 px-2.5 text-[11px]"
                  >
                    <Play className="h-3 w-3" />
                    <span>
                      {runningTests ? 'Verifying Build…' : 'Submit & Test'}
                    </span>
                  </Button>
                </div>
              }
            />

            {snippetPreview ? (
              <div className="rounded-sm border border-border bg-surface-subtle/40 p-3 space-y-1.5 text-xs">
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-foreground">
                    Worker Run Console Preview
                  </span>
                  <span className="font-mono text-[11px] text-muted-foreground">
                    {snippetPreview.durationMs}ms
                  </span>
                </div>
                {snippetPreview.error ? (
                  <div className="rounded-sm border border-rose-500/40 bg-rose-500/10 p-2 font-mono text-[11px] text-rose-700 dark:text-rose-300">
                    {snippetPreview.error}
                  </div>
                ) : snippetPreview.logs.length > 0 ? (
                  <div className="rounded-sm border border-border bg-surface p-2 font-mono text-[11px]">
                    {snippetPreview.logs.map((line, i) => (
                      <div key={`pvl-${i}`}>{line}</div>
                    ))}
                  </div>
                ) : (
                  <p className="text-[11px] text-muted-foreground">
                    Ran cleanly with zero console logs. Click{' '}
                    <strong>Submit &amp; Test</strong> to verify full suite.
                  </p>
                )}
              </div>
            ) : null}

            {evalResult ? (
              <div className="rounded-sm border border-border bg-surface-subtle/40 p-3 space-y-2 text-xs">
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-foreground">
                    Automated Suite ({evalResult.results.filter((r) => r.passed).length}/{evalResult.results.length} passed)
                  </span>
                  <span className="font-mono text-[11px] text-muted-foreground">
                    {evalResult.durationMs}ms
                  </span>
                </div>

                {evalResult.runtimeError ? (
                  <div className="rounded-sm border border-rose-500/40 bg-rose-500/10 p-2 font-mono text-[11px] text-rose-700 dark:text-rose-300">
                    {evalResult.runtimeError}
                  </div>
                ) : null}

                <ul className="space-y-1.5">
                  {evalResult.results.map((tc) => (
                    <li
                      key={tc.id}
                      className={cn(
                        'space-y-1.5 rounded-sm border px-2.5 py-2',
                        tc.passed
                          ? 'border-emerald-500/30 bg-emerald-500/5'
                          : 'border-rose-500/30 bg-rose-500/5'
                      )}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          {tc.passed ? (
                            <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500 shrink-0" />
                          ) : (
                            <XCircle className="h-3.5 w-3.5 text-rose-500 shrink-0" />
                          )}
                          <div>
                            <p className="font-medium text-foreground">
                              {tc.description}
                            </p>
                            {tc.error && !(tc.expected && tc.actual) ? (
                              <p className="font-mono text-[11px] text-rose-600 dark:text-rose-400">
                                {tc.error}
                              </p>
                            ) : null}
                          </div>
                        </div>
                        <Badge variant={tc.passed ? 'success' : 'danger'}>
                          {tc.passed ? 'PASS' : 'FAIL'}
                        </Badge>
                      </div>

                      {!tc.passed &&
                      tc.expected !== undefined &&
                      tc.actual !== undefined ? (
                        <div className="grid gap-1.5 rounded-sm border border-rose-500/20 bg-surface p-2 font-mono text-[11px] sm:grid-cols-2">
                          <div>
                            <span className="block text-[10px] font-sans uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
                              Expected
                            </span>
                            <code className="break-all text-foreground">
                              {tc.expected}
                            </code>
                          </div>
                          <div>
                            <span className="block text-[10px] font-sans uppercase tracking-wider text-rose-600 dark:text-rose-400">
                              Actual
                            </span>
                            <code className="break-all text-foreground">
                              {tc.actual}
                            </code>
                          </div>
                        </div>
                      ) : null}
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}
          </div>

          {/* Additional Improvements & Interactive Extension Tasks */}
          <div className="grid gap-4 md:grid-cols-2">
            <div className="rounded-md border border-border bg-surface p-4 space-y-2 text-xs">
              <h3 className="font-semibold text-foreground">
                Production Polish &amp; Additional Improvements
              </h3>
              <ul className="list-disc list-inside space-y-1.5 text-muted-foreground">
                {activeProject.additionalImprovements.map((imp, i) => (
                  <li key={`imp-${i}`}>{imp}</li>
                ))}
              </ul>
            </div>

            <div className="rounded-md border border-border bg-surface p-4 space-y-2.5 text-xs">
              <div className="flex items-center justify-between">
                <h3 className="font-semibold text-foreground">
                  Extension Tasks Checklist
                </h3>
                <Badge variant="outline">
                  {checkedExtensions.length}/{activeProject.extensionTasks.length}
                </Badge>
              </div>
              <div className="space-y-1.5">
                {activeProject.extensionTasks.map((task) => {
                  const checked = checkedExtensions.includes(task);
                  return (
                    <button
                      key={task}
                      type="button"
                      onClick={() => handleToggleExtension(task)}
                      className="flex w-full items-start gap-2 rounded-sm border border-border bg-surface-subtle/40 px-2.5 py-2 text-left transition-colors hover:bg-surface-subtle cursor-pointer"
                    >
                      {checked ? (
                        <CheckSquare className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-500" />
                      ) : (
                        <Square className="mt-0.5 h-3.5 w-3.5 shrink-0 text-muted-foreground" />
                      )}
                      <span
                        className={cn(
                          checked
                            ? 'line-through text-muted-foreground'
                            : 'text-foreground'
                        )}
                      >
                        {task}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </div>
    </AppShell>
  );
}
