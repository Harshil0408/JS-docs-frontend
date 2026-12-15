'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import {
  Bug,
  CheckCircle2,
  Eye,
  Lightbulb,
  Play,
  RotateCcw,
  Sparkles,
  XCircle,
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { AppTooltip, TruncatedText } from '@/features/tooltips';
import {
  LIVE_BUG_SCENARIOS,
  type LiveBugScenario,
} from '@/features/engagement/data/live-bugs';
import { LessonCompletionEffect } from '@/features/winter-effects';
import { runCodeSnippetInWorker } from '@/features/challenges/lib/challenge-evaluator';
import { useLearningStore } from '@/stores/useLearningStore';
import { cn } from '@/lib/utils/cn';

function buildPreviewSrcDoc(scenario: LiveBugScenario, userCode: string): string {
  const safeCode = userCode.replace(/<\/script>/gi, '<\\/script>');
  const safeMount = scenario.previewMountJs.replace(/<\/script>/gi, '<\\/script>');

  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8" />
<style>
  * { box-sizing: border-box; font-family: ui-sans-serif, system-ui, -apple-system, sans-serif; }
  body { margin: 0; padding: 14px; background: #0f172a; color: #e2e8f0; font-size: 13px; }
  .card { background: #1e293b; border: 1px solid #334155; border-radius: 8px; padding: 14px; }
  .row { display: flex; align-items: center; justify-content: space-between; gap: 10px; }
  .grid2 { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; }
  .grid3 { display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px; }
  .mini { background: #0f172a; border: 1px solid #334155; border-radius: 6px; padding: 10px; display: flex; flex-direction: column; gap: 4px; }
  .label { font-size: 11px; color: #94a3b8; text-transform: uppercase; letter-spacing: 0.04em; }
  .big { font-size: 20px; color: #38bdf8; font-family: ui-monospace, monospace; }
  .actions { display: flex; flex-wrap: wrap; gap: 8px; margin-top: 10px; }
  button { cursor: pointer; border: 1px solid #0284c7; background: #0284c7; color: #fff; padding: 6px 12px; border-radius: 6px; font-size: 12px; font-weight: 600; }
  button:hover { background: #0369a1; }
  button.ghost { background: transparent; border-color: #475569; color: #cbd5e1; }
  button.ghost:hover { background: #334155; }
  input { width: 100%; padding: 8px 10px; border-radius: 6px; border: 1px solid #475569; background: #0f172a; color: #f8fafc; font-size: 13px; }
  .hint { margin: 10px 0 0; font-size: 11px; color: #94a3b8; line-height: 1.4; }
  #errBox { margin-top: 8px; padding: 8px; border-radius: 6px; background: #450a0a; color: #fecaca; font-family: ui-monospace, monospace; font-size: 11px; display: none; }
</style>
</head>
<body>
${scenario.previewHtml}
<div id="errBox"></div>
<script>
window.onerror = function(msg) {
  var el = document.getElementById('errBox');
  if (el) { el.style.display = 'block'; el.textContent = 'Runtime error: ' + msg; }
};
try {
${safeCode}
${safeMount}
} catch (err) {
  var el = document.getElementById('errBox');
  if (el) { el.style.display = 'block'; el.textContent = 'Syntax/Runtime error: ' + (err && err.message ? err.message : String(err)); }
}
</script>
</body>
</html>`;
}

export function LiveBugLabClient() {
  const solvedBugIds = useLearningStore((s) => s.solvedBugIds ?? []);
  const recordBugLabSolve = useLearningStore((s) => s.recordBugLabSolve);

  const [selectedId, setSelectedId] = useState<string>(LIVE_BUG_SCENARIOS[0].id);
  const scenario =
    LIVE_BUG_SCENARIOS.find((s) => s.id === selectedId) ??
    LIVE_BUG_SCENARIOS[0];

  const [codeByBug, setCodeByBug] = useState<Record<string, string>>({});
  const [appliedCodeByBug, setAppliedCodeByBug] = useState<
    Record<string, string>
  >({});
  const [previewNonce, setPreviewNonce] = useState(0);
  const [hintsShown, setHintsShown] = useState(0);
  const [testing, setTesting] = useState(false);
  const [testResult, setTestResult] = useState<{
    passed: boolean;
    message: string;
  } | null>(null);
  const [burstKey, setBurstKey] = useState(0);

  const currentCode = codeByBug[scenario.id] ?? scenario.buggyCode;
  const appliedCode = appliedCodeByBug[scenario.id] ?? scenario.buggyCode;
  const isSolved = solvedBugIds.includes(scenario.id);

  const srcDoc = useMemo(
    () => buildPreviewSrcDoc(scenario, appliedCode),
    [scenario, appliedCode]
  );

  const handleSelectScenario = (id: string) => {
    setSelectedId(id);
    setHintsShown(0);
    setTestResult(null);
  };

  const handleApplyAndVerify = async () => {
    setAppliedCodeByBug((prev) => ({ ...prev, [scenario.id]: currentCode }));
    setPreviewNonce((n) => n + 1);
    setTesting(true);
    setTestResult(null);

    try {
      const wrapped = `
        ${currentCode}
        (async () => {
          const msg = await (async () => {
            ${scenario.verificationCode}
          })();
          console.log('__BUGLAB_PASS__:' + msg);
        })().catch((err) => {
          console.error(err && err.message ? err.message : String(err));
        });
      `;
      const res = await runCodeSnippetInWorker(wrapped);
      const passLine = res.logs.find((l: string) =>
        l.startsWith('__BUGLAB_PASS__:')
      );
      if (passLine && !res.error && !res.timedOut) {
        const cleanMsg = passLine.replace('__BUGLAB_PASS__:', '');
        setTestResult({ passed: true, message: cleanMsg });
        if (!isSolved) {
          setBurstKey((k) => k + 1);
        }
        recordBugLabSolve(scenario.id);
      } else {
        setTestResult({
          passed: false,
          message:
            res.timedOut
              ? 'Timed out after 2.5s (possible infinite loop or unresolved Promise).'
              : res.error ??
                res.logs.join(' | ') ??
                'Bug still present — check the expected behavior and try again.',
        });
      }
    } finally {
      setTesting(false);
    }
  };

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-4 border-b border-border pb-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <Bug className="h-4 w-4 text-accent" />
            <h1 className="text-xl font-semibold tracking-tight text-foreground">
              Interactive &ldquo;Break &amp; Fix&rdquo; Live Bug Lab
            </h1>
          </div>
          <p className="max-w-2xl text-xs text-muted-foreground">
            Click the broken live widget on the left to reproduce a real
            frontend bug, fix the JavaScript on the right, and apply your fix
            live against automated tests.
          </p>
        </div>

        <div className="rounded-md border border-border bg-surface px-3 py-1.5 font-mono text-xs">
          <span className="text-muted-foreground">Bugs Squashed: </span>
          <strong className="text-foreground">
            {solvedBugIds.length}/{LIVE_BUG_SCENARIOS.length}
          </strong>
        </div>
      </header>

      {/* Scenario Selector Strip */}
      <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
        {LIVE_BUG_SCENARIOS.map((item) => {
          const solved = solvedBugIds.includes(item.id);
          const active = item.id === scenario.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => handleSelectScenario(item.id)}
              className={cn(
                'flex items-start justify-between gap-2 rounded-md border p-3 text-left transition-colors cursor-pointer',
                active
                  ? 'border-accent bg-accent/10'
                  : 'border-border bg-surface hover:border-accent/50'
              )}
            >
              <div className="min-w-0 space-y-0.5">
                <TruncatedText
                  text={item.title}
                  as="p"
                  lines={1}
                  placement="top-start"
                  className="text-xs font-semibold text-foreground"
                />
                <p className="font-mono text-[10px] text-muted-foreground">
                  {item.category} · {item.difficulty}
                </p>
              </div>
              {solved ? (
                <AppTooltip content="Bug fixed and verified" placement="top">
                  <span>
                    <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-500" />
                  </span>
                </AppTooltip>
              ) : (
                <Badge variant="outline" className="shrink-0 text-[10px]">
                  Bug
                </Badge>
              )}
            </button>
          );
        })}
      </div>

      {/* Main Split Workbench */}
      <div className="grid gap-5 lg:grid-cols-2">
        {/* Left: Live Sandboxed Widget + Bug Report */}
        <section className="space-y-4 rounded-md border border-border bg-surface p-4">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border pb-2.5">
            <div className="flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-accent" />
              <h2 className="text-sm font-semibold text-foreground">
                Live Interactive Widget
              </h2>
            </div>
            <Link
              href={`/javascript/${scenario.relatedLessonSlug}`}
              className="text-[11px] font-medium text-accent hover:underline"
            >
              Related Lesson →
            </Link>
          </div>

          <iframe
            key={`${scenario.id}-${previewNonce}`}
            title={`Live preview for ${scenario.title}`}
            sandbox="allow-scripts"
            srcDoc={srcDoc}
            className="h-52 w-full rounded-md border border-border bg-[#0f172a]"
          />

          <div className="space-y-2 rounded-md border border-border bg-surface-subtle/40 p-3 text-xs">
            <p>
              <strong className="text-foreground">Bug Symptom:</strong>{' '}
              <span className="text-muted-foreground">{scenario.symptom}</span>
            </p>
            <p>
              <strong className="text-foreground">How to Reproduce:</strong>{' '}
              <span className="text-muted-foreground">
                {scenario.reproduceSteps}
              </span>
            </p>
            <p>
              <strong className="text-foreground">Expected Behavior:</strong>{' '}
              <span className="text-muted-foreground">
                {scenario.expectedBehavior}
              </span>
            </p>
          </div>

          {/* Progressive Hints */}
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              {hintsShown < scenario.hints.length ? (
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={() => setHintsShown((h) => h + 1)}
                  className="h-7 gap-1 text-[11px]"
                >
                  <Lightbulb className="h-3 w-3" />
                  <span>
                    Show Hint ({hintsShown}/{scenario.hints.length})
                  </span>
                </Button>
              ) : null}
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={() => {
                  setCodeByBug((prev) => ({
                    ...prev,
                    [scenario.id]: scenario.solutionCode,
                  }));
                }}
                className="h-7 gap-1 text-[11px]"
              >
                <Eye className="h-3 w-3" />
                <span>Load Reference Fix</span>
              </Button>
            </div>

            {hintsShown > 0 ? (
              <ul className="space-y-1 rounded-sm border border-amber-500/30 bg-amber-500/5 p-2.5 text-xs text-foreground">
                {scenario.hints.slice(0, hintsShown).map((hint, i) => (
                  <li key={i}>
                    <strong className="font-mono text-[11px] text-amber-600 dark:text-amber-300">
                      Hint {i + 1}:
                    </strong>{' '}
                    {hint}
                  </li>
                ))}
              </ul>
            ) : null}
          </div>
        </section>

        {/* Right: Code Editor & Automated Verification */}
        <section className="flex flex-col space-y-3 rounded-md border border-border bg-surface p-4">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border pb-2.5">
            <span className="font-mono text-xs font-semibold text-foreground">
              fix-{scenario.id}.js
            </span>
            <div className="flex items-center gap-2">
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={() => {
                  setCodeByBug((prev) => ({
                    ...prev,
                    [scenario.id]: scenario.buggyCode,
                  }));
                  setAppliedCodeByBug((prev) => ({
                    ...prev,
                    [scenario.id]: scenario.buggyCode,
                  }));
                  setPreviewNonce((n) => n + 1);
                  setTestResult(null);
                }}
                className="h-7 gap-1 text-[11px]"
              >
                <RotateCcw className="h-3 w-3" />
                <span>Reset Bug</span>
              </Button>

              <div className="relative inline-flex">
                <LessonCompletionEffect triggerKey={burstKey} />
                <Button
                  type="button"
                  size="sm"
                  disabled={testing}
                  onClick={() => void handleApplyAndVerify()}
                  className="h-7 gap-1 text-xs"
                >
                  <Play className="h-3 w-3" />
                  <span>
                    {testing ? 'Testing…' : 'Apply Live & Verify Fix'}
                  </span>
                </Button>
              </div>
            </div>
          </div>

          <textarea
            value={currentCode}
            onChange={(e) =>
              setCodeByBug((prev) => ({
                ...prev,
                [scenario.id]: e.target.value,
              }))
            }
            spellCheck={false}
            rows={15}
            aria-label={`Code editor for ${scenario.title}`}
            className="w-full flex-1 rounded-md border border-border bg-surface-subtle/50 p-3 font-mono text-xs leading-relaxed text-foreground focus:outline-none focus:ring-1 focus:ring-accent"
          />

          {testResult ? (
            <div
              className={cn(
                'flex items-start gap-2 rounded-md border p-3 text-xs',
                testResult.passed
                  ? 'border-emerald-500/50 bg-emerald-500/10 text-emerald-800 dark:text-emerald-200'
                  : 'border-rose-500/50 bg-rose-500/10 text-rose-800 dark:text-rose-200'
              )}
            >
              {testResult.passed ? (
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-500" />
              ) : (
                <XCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-500" />
              )}
              <p className="font-mono leading-relaxed">{testResult.message}</p>
            </div>
          ) : (
            <p className="text-[11px] text-muted-foreground">
              Click <strong>Apply Live &amp; Verify Fix</strong> to update the
              live widget on the left and run automated verification tests.
            </p>
          )}
        </section>
      </div>
    </div>
  );
}
