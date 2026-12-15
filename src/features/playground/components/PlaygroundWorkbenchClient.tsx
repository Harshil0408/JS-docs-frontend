'use client';

import { useCallback, useState } from 'react';
import {
  AlertCircle,
  BookmarkPlus,
  Check,
  Loader2,
  Play,
  RotateCcw,
  Terminal,
  Trash2,
} from 'lucide-react';
import { CodePlayground } from '@/components/shared/CodePlayground';
import { DomPlayground } from '@/components/shared/DomPlayground';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { runCodeSnippetInWorker } from '@/features/challenges/lib/challenge-evaluator';
import { AppTooltip, TruncatedText } from '@/features/tooltips';
import { explainJsErrorForBeginner } from '@/lib/errors/explain-js-error';
import { useLearningStore } from '@/stores/useLearningStore';

const DEFAULT_PLAYGROUND_CODE = `// Experiment freely — runs in an isolated Web Worker (2s timeout)
function createCounter(start = 0) {
  let count = start;
  return () => ++count;
}

const next = createCounter(10);
console.log(next(), next(), next());
`;

export function PlaygroundWorkbenchClient({
  initialCode,
  initialTitle,
  initialTopicId,
}: {
  initialCode?: string;
  initialTitle?: string;
  initialTopicId?: string;
}) {
  const savedSnippets = useLearningStore((s) => s.savedSnippets ?? []);
  const saveCodeSnippet = useLearningStore((s) => s.saveCodeSnippet);
  const deleteCodeSnippet = useLearningStore((s) => s.deleteCodeSnippet);

  const [mode, setMode] = useState<'worker' | 'dom'>('worker');
  const [activeSnippetId, setActiveSnippetId] = useState<string | undefined>(
    undefined
  );
  const [title, setTitle] = useState(
    initialTitle?.trim() || 'Untitled Experiment'
  );
  const [code, setCode] = useState(
    initialCode?.trim() ? initialCode : DEFAULT_PLAYGROUND_CODE
  );
  const [running, setRunning] = useState(false);
  const [savedFeedback, setSavedFeedback] = useState(false);
  const [result, setResult] = useState<{
    ok: boolean;
    logs: string[];
    error?: string;
    timedOut?: boolean;
    durationMs: number;
  } | null>(null);

  const handleRun = useCallback(async () => {
    setRunning(true);
    try {
      const res = await runCodeSnippetInWorker(code);
      setResult({
        ok: res.ok,
        logs: res.logs,
        error: res.error,
        timedOut: res.timedOut,
        durationMs: res.durationMs,
      });
    } finally {
      setRunning(false);
    }
  }, [code]);

  const handleSave = () => {
    if (!code.trim()) return;
    saveCodeSnippet({
      id: activeSnippetId,
      title: title.trim() || 'Untitled Experiment',
      topicId: initialTopicId ?? null,
      code,
    });
    setSavedFeedback(true);
    window.setTimeout(() => setSavedFeedback(false), 1800);
  };

  const friendlyErr =
    result && !result.ok && result.error
      ? explainJsErrorForBeginner(
          result.timedOut
            ? 'Execution timed out (possible infinite loop)'
            : result.error
        )
      : null;

  return (
    <div className="space-y-5">
      <header className="flex flex-wrap items-center justify-between gap-3 border-b border-border pb-4">
        <div className="space-y-1">
          <h1 className="text-xl font-semibold tracking-tight text-foreground">
            JavaScript Playground
          </h1>
          <p className="text-xs text-muted-foreground">
            Run experiments in an isolated Web Worker sandbox (2s infinite-loop
            protection) and save snippets to your account.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Snippet title"
            className="h-8 w-52 text-xs"
            aria-label="Snippet title"
          />
          <Button
            type="button"
            size="sm"
            variant="outline"
            onClick={handleSave}
            className="fml-winter-hover"
          >
            {savedFeedback ? (
              <Check className="h-3.5 w-3.5 text-emerald-500" />
            ) : (
              <BookmarkPlus className="h-3.5 w-3.5" />
            )}
            <span>{savedFeedback ? 'Saved' : 'Save Snippet'}</span>
          </Button>
          <Button
            type="button"
            size="sm"
            onClick={() => void handleRun()}
            disabled={running}
            className="fml-winter-hover"
          >
            {running ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <Play className="h-3.5 w-3.5 fill-current" />
            )}
            <span>Run Code</span>
          </Button>
        </div>
      </header>

      <div className="flex items-center gap-1.5">
        <Button
          type="button"
          size="sm"
          variant={mode === 'worker' ? 'secondary' : 'outline'}
          onClick={() => setMode('worker')}
        >
          JS Sandbox (Web Worker)
        </Button>
        <Button
          type="button"
          size="sm"
          variant={mode === 'dom' ? 'secondary' : 'outline'}
          onClick={() => setMode('dom')}
        >
          DOM Playground (HTML + CSS + JS)
        </Button>
      </div>

      {mode === 'dom' ? (
        <DomPlayground />
      ) : (
      <div className="grid gap-5 xl:grid-cols-[1fr_280px]">
        <div className="space-y-4">
          <CodePlayground
            code={code}
            onChange={setCode}
            onReset={() => {
              setCode(initialCode?.trim() ? initialCode : DEFAULT_PLAYGROUND_CODE);
              setResult(null);
            }}
            height="360px"
            label={`${title.toLowerCase().replace(/[^a-z0-9]+/g, '-') || 'sandbox'}.js`}
            headerActions={
              <AppTooltip content="Clear console output" placement="top">
                <Button
                  type="button"
                  size="sm"
                  variant="ghost"
                  onClick={() => setResult(null)}
                  className="h-6 px-2 text-[11px]"
                >
                  <RotateCcw className="h-3 w-3" />
                  <span>Clear Output</span>
                </Button>
              </AppTooltip>
            }
          />

          <section className="rounded-md border border-border bg-surface p-4 space-y-2.5">
            <div className="flex items-center justify-between text-xs">
              <span className="flex items-center gap-1.5 font-mono font-semibold text-foreground">
                <Terminal className="h-3.5 w-3.5 text-accent" />
                <span>Console Output</span>
              </span>
              {result ? (
                <span className="font-mono text-[11px] text-muted-foreground">
                  {result.durationMs} ms · isolated worker
                </span>
              ) : null}
            </div>

            {!result ? (
              <p className="font-mono text-xs text-muted-foreground">
                Click Run Code to execute your snippet and inspect console.log
                output here.
              </p>
            ) : (
              <div className="space-y-2">
                {result.logs.length > 0 ? (
                  <pre className="overflow-x-auto rounded-sm border border-border bg-background/80 p-3 font-mono text-xs leading-relaxed text-foreground">
                    {result.logs.join('\n')}
                  </pre>
                ) : result.ok ? (
                  <p className="font-mono text-xs text-muted-foreground">
                    Executed cleanly with no console.log output.
                  </p>
                ) : null}

                {!result.ok && result.error ? (
                  <div className="rounded-sm border border-rose-500/35 bg-rose-500/10 p-3 space-y-1 text-xs">
                    <div className="flex items-center gap-1.5 font-mono font-semibold text-rose-700 dark:text-rose-300">
                      <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                      <span>{result.error}</span>
                    </div>
                    {friendlyErr ? (
                      <p className="text-[11px] leading-relaxed text-rose-700/90 dark:text-rose-200/90">
                        {friendlyErr.beginnerExplanation}
                        {friendlyErr.checklist[0] ? ` ${friendlyErr.checklist[0]}` : ''}
                      </p>
                    ) : null}
                  </div>
                ) : null}
              </div>
            )}
          </section>
        </div>

        <aside className="rounded-md border border-border bg-surface p-4 space-y-3 h-fit">
          <div className="flex items-center justify-between border-b border-border pb-2">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-foreground">
              Saved Snippets ({savedSnippets.length})
            </h2>
            <button
              type="button"
              onClick={() => {
                setActiveSnippetId(undefined);
                setTitle('New Experiment');
                setCode(DEFAULT_PLAYGROUND_CODE);
                setResult(null);
              }}
              className="cursor-pointer text-[11px] font-medium text-accent hover:underline"
            >
              + New
            </button>
          </div>

          {savedSnippets.length === 0 ? (
            <p className="text-xs leading-relaxed text-muted-foreground">
              Save snippets from any lesson example or right here to revisit and
              tinker with them later.
            </p>
          ) : (
            <ul className="space-y-1.5">
              {savedSnippets.map((snip) => (
                <li
                  key={snip.id}
                  className="flex items-center justify-between gap-2 rounded-sm border border-border bg-surface-subtle/40 px-2.5 py-2"
                >
                  <button
                    type="button"
                    onClick={() => {
                      setActiveSnippetId(snip.id);
                      setTitle(snip.title);
                      setCode(snip.code);
                      setResult(null);
                    }}
                    className="min-w-0 flex-1 cursor-pointer text-left"
                  >
                    <TruncatedText
                      text={snip.title}
                      as="p"
                      lines={1}
                      placement="top-start"
                      className="text-xs font-medium text-foreground hover:text-accent"
                    />
                    <p className="font-mono text-[10px] text-muted-foreground">
                      {new Date(snip.updatedAt).toLocaleDateString()}
                    </p>
                  </button>
                  <AppTooltip content="Delete saved snippet" placement="left">
                    <button
                      type="button"
                      onClick={() => {
                        deleteCodeSnippet(snip.id);
                        if (activeSnippetId === snip.id) {
                          setActiveSnippetId(undefined);
                        }
                      }}
                      aria-label={`Delete snippet ${snip.title}`}
                      className="cursor-pointer rounded-xs p-1 text-muted-foreground hover:bg-surface hover:text-rose-500"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </AppTooltip>
                </li>
              ))}
            </ul>
          )}
        </aside>
      </div>
      )}
    </div>
  );
}
