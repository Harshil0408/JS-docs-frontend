'use client';

import { useState } from 'react';
import {
  CheckCircle2,
  CheckSquare,
  Play,
  Square,
  Terminal,
  XCircle,
} from 'lucide-react';
import { CodePlayground } from '@/components/shared/CodePlayground';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  evaluateChallengeCode,
  runCodeSnippetInWorker,
  type ChallengeEvaluationResult,
  type CodeSnippetRunResult,
} from '@/features/challenges/lib/challenge-evaluator';
import { useLearningStore } from '@/stores/useLearningStore';
import type { ChallengeDefinition, ChallengeTestCase } from '@/types/curriculum';
import { cn } from '@/lib/utils/cn';

interface ProjectWorkbenchClientProps {
  projectId: string;
  title: string;
  difficulty: 'beginner' | 'intermediate' | 'advanced';
  primaryTopicId: string;
  realWorldProblem: string;
  whyUseful: string;
  starterCode: string;
  testCases: ChallengeTestCase[];
  technicalConstraints: string[];
}

export function ProjectWorkbenchClient({
  projectId,
  title,
  difficulty,
  primaryTopicId,
  realWorldProblem,
  whyUseful,
  starterCode,
  testCases,
  technicalConstraints,
}: ProjectWorkbenchClientProps) {
  const savedEntry = useLearningStore((s) => s.realWorldProgress[projectId]);
  const recordRealWorldAttempt = useLearningStore(
    (s) => s.recordRealWorldAttempt
  );

  const [draftCode, setDraftCode] = useState<string | null>(null);
  const [snippetPreview, setSnippetPreview] =
    useState<CodeSnippetRunResult | null>(null);
  const [evalResult, setEvalResult] =
    useState<ChallengeEvaluationResult | null>(null);
  const [runningSnippet, setRunningSnippet] = useState(false);
  const [runningTests, setRunningTests] = useState(false);

  const currentCode = draftCode ?? savedEntry?.lastCode ?? starterCode;

  const adaptedChallenge: ChallengeDefinition = {
    id: projectId,
    topicId: primaryTopicId,
    title,
    difficulty,
    kind: 'code',
    prompt: realWorldProblem,
    starterCode,
    testCases,
    hints: technicalConstraints,
    referenceInsight: whyUseful,
  };

  const handleRunSnippet = async () => {
    setRunningSnippet(true);
    const res = await runCodeSnippetInWorker(currentCode);
    setRunningSnippet(false);
    setSnippetPreview(res);
  };

  const handleRunTests = async () => {
    setRunningTests(true);
    const res = await evaluateChallengeCode(currentCode, adaptedChallenge);
    setRunningTests(false);
    setEvalResult(res);
    recordRealWorldAttempt(projectId, res.allPassed, currentCode);
  };

  return (
    <div className="rounded-md border border-border bg-surface p-4 space-y-3">
      <CodePlayground
        code={currentCode}
        onChange={(next) => setDraftCode(next)}
        onReset={() => setDraftCode(starterCode)}
        height="310px"
        label={`${projectId}.js`}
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
              <span>{runningTests ? 'Verifying Build…' : 'Submit & Test'}</span>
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
              Automated Suite (
              {evalResult.results.filter((r) => r.passed).length}/
              {evalResult.results.length} passed)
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
                      <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-emerald-500" />
                    ) : (
                      <XCircle className="h-3.5 w-3.5 shrink-0 text-rose-500" />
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
  );
}

const EMPTY_EXTENSIONS: string[] = [];

export function ExtensionTasksClient({
  projectId,
  tasks,
}: {
  projectId: string;
  tasks: string[];
}) {
  const checkedExtensions = useLearningStore(
    (s) => s.realWorldProgress[projectId]?.checkedExtensions ?? EMPTY_EXTENSIONS
  );
  const toggleRealWorldExtension = useLearningStore(
    (s) => s.toggleRealWorldExtension
  );

  return (
    <div className="rounded-md border border-border bg-surface p-4 space-y-2.5 text-xs">
      <div className="flex items-center justify-between">
        <h3 className="font-semibold text-foreground">
          Extension Tasks Checklist
        </h3>
        <Badge variant="outline">
          {checkedExtensions.length}/{tasks.length}
        </Badge>
      </div>
      <div className="space-y-1.5">
        {tasks.map((task) => {
          const checked = checkedExtensions.includes(task);
          return (
            <button
              key={task}
              type="button"
              onClick={() => toggleRealWorldExtension(projectId, task)}
              className="flex w-full items-start gap-2 rounded-sm border border-border bg-surface-subtle/40 px-2.5 py-2 text-left transition-colors hover:bg-surface-subtle cursor-pointer"
            >
              {checked ? (
                <CheckSquare className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-500" />
              ) : (
                <Square className="mt-0.5 h-3.5 w-3.5 shrink-0 text-muted-foreground" />
              )}
              <span
                className={cn(
                  checked ? 'line-through text-muted-foreground' : 'text-foreground'
                )}
              >
                {task}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
