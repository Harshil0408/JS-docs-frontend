'use client';

import { useCallback, useState } from 'react';
import Link from 'next/link';
import {
  AlertCircle,
  BookmarkPlus,
  Check,
  ExternalLink,
  Eye,
  FlaskConical,
  Loader2,
  Pencil,
  Play,
  RotateCcw,
  Terminal,
  X,
} from 'lucide-react';
import { CopyCodeButton } from '@/components/shared/CopyCodeButton';
import { Button } from '@/components/ui/button';
import { runCodeSnippetInWorker } from '@/features/challenges/lib/challenge-evaluator';
import { AppTooltip } from '@/features/tooltips';
import { explainJsErrorForBeginner } from '@/lib/errors/explain-js-error';
import { useLearningStore } from '@/stores/useLearningStore';
import { cn } from '@/lib/utils/cn';

interface RunnableCodeBlockProps {
  code: string;
  label?: string;
  output?: string;
  className?: string;
  /** Disable inline execution for pseudo-code, bash commands, or non-JS snippets */
  runnable?: boolean;
  /** Start directly in editable interactive mode */
  defaultEditable?: boolean;
  /** Optional "Predict the output" prompt shown before revealing expected output */
  predictPrompt?: string;
  /** Optional experimentation prompts encouraging learners to tweak the snippet */
  tryChanging?: string[];
  /** Optional lesson context for saving snippets & linking to /playground */
  topicId?: string;
  snippetTitle?: string;
}

/**
 * Normalizes ES module `export` prefixes so doc snippets run smoothly inside
 * the isolated classic Web Worker sandbox without SyntaxError.
 */
export function prepareDocSnippetForWorker(rawCode: string): string {
  return rawCode
    .replace(/^\s*export\s+default\s+/gm, '')
    .replace(/^\s*export\s+(?=(?:async\s+)?(?:function|const|let|var|class)\b)/gm, '');
}

export function RunnableCodeBlock({
  code,
  label = 'js',
  output,
  className,
  runnable = true,
  defaultEditable = false,
  predictPrompt,
  tryChanging,
  topicId,
  snippetTitle,
}: RunnableCodeBlockProps) {
  const saveCodeSnippet = useLearningStore((s) => s.saveCodeSnippet);
  const [editing, setEditing] = useState(defaultEditable);
  const [draft, setDraft] = useState(code);
  const [running, setRunning] = useState(false);
  const [outputRevealed, setOutputRevealed] = useState(!predictPrompt);
  const [savedSnippet, setSavedSnippet] = useState(false);
  const [runResult, setRunResult] = useState<{
    ok: boolean;
    logs: string[];
    error?: string;
    timedOut?: boolean;
    durationMs: number;
  } | null>(null);

  const handleRun = useCallback(async () => {
    setRunning(true);
    setOutputRevealed(true);
    try {
      const prepared = prepareDocSnippetForWorker(editing ? draft : code);
      const res = await runCodeSnippetInWorker(prepared);
      setRunResult({
        ok: res.ok,
        logs: res.logs,
        error: res.error,
        timedOut: res.timedOut,
        durationMs: res.durationMs,
      });
    } finally {
      setRunning(false);
    }
  }, [code, draft, editing]);

  const handleSaveSnippet = () => {
    saveCodeSnippet({
      title: snippetTitle || label || 'Lesson Snippet',
      topicId: topicId ?? null,
      code: editing ? draft : code,
    });
    setSavedSnippet(true);
    window.setTimeout(() => setSavedSnippet(false), 1800);
  };

  const playgroundHref = `/playground?code=${encodeURIComponent(
    prepareDocSnippetForWorker(editing ? draft : code)
  )}&title=${encodeURIComponent(snippetTitle || label || 'Experiment')}${
    topicId ? `&topic=${encodeURIComponent(topicId)}` : ''
  }`;

  const handleReset = () => {
    setDraft(code);
    setRunResult(null);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Escape') {
      e.currentTarget.blur();
      return;
    }
    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
      e.preventDefault();
      void handleRun();
      return;
    }
    if (e.key === 'Tab') {
      e.preventDefault();
      const target = e.currentTarget;
      const start = target.selectionStart;
      const end = target.selectionEnd;
      const next = `${draft.slice(0, start)}  ${draft.slice(end)}`;
      setDraft(next);
      requestAnimationFrame(() => {
        target.selectionStart = start + 2;
        target.selectionEnd = start + 2;
      });
    }
  };

  const friendlyErr =
    runResult && !runResult.ok && runResult.error
      ? explainJsErrorForBeginner(
          runResult.timedOut ? 'Execution timed out (possible infinite loop)' : runResult.error
        )
      : null;

  const lineCount = Math.max(3, (editing ? draft : code).split('\n').length);

  return (
    <div
      className={cn(
        'overflow-hidden rounded-md border border-border bg-surface',
        className
      )}
    >
      {/* Toolbar */}
      <div className="flex min-h-8 flex-wrap items-center justify-between gap-2 border-b border-border bg-surface-subtle/60 px-3 py-1">
        <div className="flex items-center gap-2">
          <span className="font-mono text-[11px] text-muted-foreground">
            {label}
          </span>
          {editing ? (
            <span className="rounded-xs bg-accent/12 px-1.5 py-0.5 font-mono text-[10px] font-medium text-accent">
              Editable · Ctrl+Enter Run · Esc Exit
            </span>
          ) : null}
        </div>

        <div className="flex items-center gap-1.5">
          {runnable ? (
            <>
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={() => {
                  setEditing(true);
                  void handleRun();
                }}
                disabled={running}
                className="h-6 gap-1 px-2 text-[11px] text-emerald-600 hover:text-emerald-700 dark:text-emerald-400"
              >
                {running ? (
                  <Loader2 className="h-3 w-3 animate-spin" />
                ) : (
                  <Play className="h-3 w-3 fill-current" />
                )}
                <span>Run</span>
              </Button>

              {!editing ? (
                <Button
                  type="button"
                  size="sm"
                  variant="ghost"
                  onClick={() => setEditing(true)}
                  className="h-6 gap-1 px-2 text-[11px] text-muted-foreground hover:text-foreground"
                >
                  <Pencil className="h-3 w-3" />
                  <span>Edit</span>
                </Button>
              ) : (
                <>
                  {draft !== code ? (
                    <AppTooltip content="Reset code to original example" placement="top">
                      <Button
                        type="button"
                        size="sm"
                        variant="ghost"
                        onClick={handleReset}
                        className="h-6 gap-1 px-2 text-[11px] text-muted-foreground hover:text-foreground"
                      >
                        <RotateCcw className="h-3 w-3" />
                        <span>Reset</span>
                      </Button>
                    </AppTooltip>
                  ) : null}
                  {!defaultEditable ? (
                    <AppTooltip content="Close inline editor" placement="top">
                      <Button
                        type="button"
                        size="sm"
                        variant="ghost"
                        onClick={() => setEditing(false)}
                        aria-label="Close editor"
                        className="h-6 px-1.5 text-muted-foreground hover:text-foreground"
                      >
                        <X className="h-3 w-3" />
                      </Button>
                    </AppTooltip>
                  ) : null}
                </>
              )}
            </>
          ) : null}

          {runnable ? (
            <>
              <AppTooltip
                content={savedSnippet ? 'Saved to your snippets' : 'Save snippet to your account'}
                placement="top"
              >
                <Button
                  type="button"
                  size="sm"
                  variant="ghost"
                  onClick={handleSaveSnippet}
                  aria-label="Save snippet to your account"
                  className="h-6 gap-1 px-2 text-[11px] text-muted-foreground hover:text-foreground"
                >
                  {savedSnippet ? (
                    <Check className="h-3 w-3 text-emerald-500" />
                  ) : (
                    <BookmarkPlus className="h-3 w-3" />
                  )}
                  <span className="hidden sm:inline">
                    {savedSnippet ? 'Saved' : 'Save'}
                  </span>
                </Button>
              </AppTooltip>
              <AppTooltip content="Open in full JavaScript Playground" placement="top">
                <Link
                  href={playgroundHref}
                  aria-label="Open in full JavaScript Playground"
                  className="inline-flex h-6 items-center gap-1 rounded-sm px-2 text-[11px] text-muted-foreground transition-colors hover:bg-surface-subtle hover:text-foreground"
                >
                  <ExternalLink className="h-3 w-3" />
                  <span className="hidden sm:inline">Playground</span>
                </Link>
              </AppTooltip>
            </>
          ) : null}

          <CopyCodeButton code={editing ? draft : code} />
        </div>
      </div>

      {/* Code View or Live Editable Area */}
      {editing ? (
        <div className="flex bg-background/70">
          <div
            aria-hidden="true"
            className="select-none border-r border-border/60 bg-surface-subtle/30 px-2.5 py-3 text-right font-mono text-[11px] leading-relaxed text-muted-foreground/60"
          >
            {Array.from({ length: lineCount }, (_, idx) => (
              <div key={idx}>{idx + 1}</div>
            ))}
          </div>
          <textarea
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={handleKeyDown}
            rows={Math.min(18, lineCount + 1)}
            spellCheck={false}
            autoCapitalize="off"
            autoCorrect="off"
            aria-label={`Editable JavaScript code for ${label}`}
            className="w-full resize-y bg-transparent p-3 font-mono text-xs leading-relaxed text-foreground focus:outline-none"
          />
        </div>
      ) : (
        <pre className="overflow-x-auto p-3 font-mono text-xs leading-relaxed text-foreground">
          <code>{code}</code>
        </pre>
      )}

      {/* Live Worker Output Console */}
      {runResult ? (
        <div className="border-t border-border bg-surface-subtle/45 px-3 py-2.5 space-y-1.5">
          <div className="flex items-center justify-between text-[11px]">
            <span className="flex items-center gap-1.5 font-mono font-semibold text-foreground">
              <Terminal className="h-3 w-3 text-accent" />
              <span>Live Console Output</span>
            </span>
            <span className="font-mono text-[10px] text-muted-foreground">
              {runResult.durationMs} ms · isolated worker
            </span>
          </div>

          {runResult.logs.length > 0 ? (
            <pre className="overflow-x-auto rounded-xs border border-border bg-background/80 p-2 font-mono text-[11px] leading-relaxed text-foreground">
              {runResult.logs.join('\n')}
            </pre>
          ) : runResult.ok ? (
            <p className="font-mono text-[11px] text-muted-foreground">
              Ran cleanly with no console.log output. Add{' '}
              <code className="text-foreground">console.log(...)</code> to inspect values.
            </p>
          ) : null}

          {!runResult.ok && runResult.error ? (
            <div className="rounded-xs border border-rose-500/30 bg-rose-500/8 p-2 text-xs space-y-1">
              <div className="flex items-center gap-1.5 font-mono text-[11px] font-semibold text-rose-600 dark:text-rose-400">
                <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                <span>{friendlyErr?.title ?? 'Runtime Error'}</span>
              </div>
              <p className="font-mono text-[11px] text-rose-600/90 dark:text-rose-300">
                {runResult.error}
              </p>
              {friendlyErr ? (
                <p className="text-[11px] text-muted-foreground">
                  <strong className="text-foreground">Tip: </strong>
                  {friendlyErr.beginnerExplanation}
                  {friendlyErr.checklist[0] ? ` ${friendlyErr.checklist[0]}` : ''}
                </p>
              ) : null}
            </div>
          ) : null}
        </div>
      ) : output !== undefined ? (
        predictPrompt && !outputRevealed ? (
          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border bg-amber-500/8 px-3 py-2 text-xs">
            <span className="text-foreground">
              <strong className="font-semibold text-amber-700 dark:text-amber-300">
                Predict first:{' '}
              </strong>
              {predictPrompt}
            </span>
            <div className="flex items-center gap-1.5">
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={() => setOutputRevealed(true)}
                className="h-6 gap-1 px-2 text-[11px]"
              >
                <Eye className="h-3 w-3" />
                <span>Reveal Output</span>
              </Button>
            </div>
          </div>
        ) : (
          <div className="border-t border-border bg-surface-subtle/35 px-3 py-2 font-mono text-[11px] text-muted-foreground">
            <span className="font-semibold text-foreground">Expected Output: </span>
            <span>{output}</span>
          </div>
        )
      ) : null}

      {tryChanging && tryChanging.length > 0 ? (
        <div className="border-t border-border/70 bg-surface-subtle/25 px-3 py-2 space-y-1">
          <p className="flex items-center gap-1.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-accent">
            <FlaskConical className="h-3 w-3" />
            <span>Try changing this</span>
          </p>
          <ul className="space-y-0.5 text-[11px] text-muted-foreground">
            {tryChanging.map((prompt) => (
              <li key={prompt} className="leading-relaxed">
                • {prompt}
              </li>
            ))}
          </ul>
        </div>
      ) : null}
    </div>
  );
}
