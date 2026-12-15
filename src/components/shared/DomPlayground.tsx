'use client';

import { useEffect, useId, useRef, useState } from 'react';
import {
  AlertCircle,
  Code2,
  Eye,
  Play,
  RotateCcw,
  Terminal,
  Trash2,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils/cn';

const DEFAULT_HTML = `<div class="card">
  <h2 id="title">DOM Event Delegation Lab</h2>
  <p id="status">Click any button below to inspect event.target:</p>
  <div id="btn-group">
    <button data-action="save">Save Draft</button>
    <button data-action="publish">Publish</button>
    <button data-action="reset">Reset</button>
  </div>
</div>`;

const DEFAULT_CSS = `body { font-family: system-ui, sans-serif; padding: 14px; margin: 0; color: #0f172a; }
.card { border: 1px solid #cbd5e1; border-radius: 8px; padding: 14px; }
h2 { margin: 0 0 8px; font-size: 15px; }
p { margin: 0 0 10px; font-size: 13px; color: #475569; }
#btn-group { display: flex; gap: 8px; flex-wrap: wrap; }
button { padding: 6px 12px; border: 1px solid #0f766e; background: #0f766e; color: white; border-radius: 6px; cursor: pointer; font-size: 12px; }
button:hover { opacity: 0.9; }`;

const DEFAULT_JS = `const group = document.getElementById("btn-group");
const status = document.getElementById("status");

group.addEventListener("click", (event) => {
  const btn = event.target.closest("button");
  if (!btn) return;
  const action = btn.dataset.action;
  status.textContent = "Triggered action: " + action;
  console.log("Delegated click:", action);
});`;

interface DomPlaygroundProps {
  initialHtml?: string;
  initialCss?: string;
  initialJs?: string;
  title?: string;
}

function buildSandboxedSrcDoc(
  html: string,
  css: string,
  js: string,
  nonce: string
): string {
  const safeJs = js.replace(/<\/script>/gi, '<\\/script>');
  const safeCss = css.replace(/<\/style>/gi, '<\\/style>');
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; script-src 'unsafe-inline';" />
<style>${safeCss}</style>
</head>
<body>
${html}
<script>
(function() {
  const NONCE = ${JSON.stringify(nonce)};
  const send = (kind, payload) => {
    try { parent.postMessage({ nonce: NONCE, kind, payload }, '*'); } catch (_) {}
  };
  const fmt = (v) => {
    if (typeof v === 'string') return v;
    if (v === undefined) return 'undefined';
    if (v === null) return 'null';
    try { return JSON.stringify(v); } catch (_) { return String(v); }
  };
  ['log', 'warn', 'error', 'info'].forEach((level) => {
    const orig = console[level];
    console[level] = function() {
      const text = Array.from(arguments).map(fmt).join(' ');
      send(level === 'error' ? 'error' : 'log', text);
      if (orig) orig.apply(console, arguments);
    };
  });
  window.addEventListener('error', (e) => {
    send('error', e.message || 'Runtime error in DOM sandbox');
  });
  try {
    ${safeJs}
  } catch (err) {
    send('error', err && err.message ? err.message : String(err));
  }
})();
</script>
</body>
</html>`;
}

export function DomPlayground({
  initialHtml = DEFAULT_HTML,
  initialCss = DEFAULT_CSS,
  initialJs = DEFAULT_JS,
  title = 'Interactive DOM Sandbox (HTML + CSS + JS)',
}: DomPlaygroundProps) {
  const nonce = useId();
  const iframeRef = useRef<HTMLIFrameElement | null>(null);
  const [tab, setTab] = useState<'html' | 'css' | 'js'>('js');
  const [html, setHtml] = useState(initialHtml);
  const [css, setCss] = useState(initialCss);
  const [js, setJs] = useState(initialJs);
  const [runKey, setRunKey] = useState(1);
  const [cleared, setCleared] = useState(false);
  const [logs, setLogs] = useState<Array<{ kind: 'log' | 'error'; text: string }>>([]);

  useEffect(() => {
    const onMessage = (event: MessageEvent) => {
      if (event.source !== iframeRef.current?.contentWindow) return;
      const data = event.data as
        | { nonce?: string; kind?: 'log' | 'error'; payload?: string }
        | undefined;
      if (!data || data.nonce !== nonce || typeof data.payload !== 'string') {
        return;
      }
      setLogs((prev) => [
        ...prev.slice(-99),
        { kind: data.kind === 'error' ? 'error' : 'log', text: data.payload! },
      ]);
    };
    window.addEventListener('message', onMessage);
    return () => window.removeEventListener('message', onMessage);
  }, [nonce]);

  const handleRun = () => {
    setLogs([]);
    setCleared(false);
    setRunKey((k) => k + 1);
  };

  const handleReset = () => {
    setHtml(initialHtml);
    setCss(initialCss);
    setJs(initialJs);
    setLogs([]);
    setCleared(false);
    setRunKey((k) => k + 1);
  };

  const srcDoc = cleared ? '' : buildSandboxedSrcDoc(html, css, js, nonce);

  return (
    <section
      aria-label={title}
      className="rounded-md border border-border bg-surface p-4 space-y-3"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border pb-2.5">
        <div className="flex items-center gap-2">
          <Code2 className="h-4 w-4 text-accent" />
          <h2 className="text-sm font-semibold text-foreground">{title}</h2>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <Button type="button" size="sm" onClick={handleRun} className="h-7 gap-1 px-2.5 text-xs">
            <Play className="h-3 w-3 fill-current" />
            <span>Run</span>
          </Button>
          <Button type="button" size="sm" variant="outline" onClick={handleReset} className="h-7 gap-1 px-2.5 text-xs">
            <RotateCcw className="h-3 w-3" />
            <span>Reset</span>
          </Button>
          <Button
            type="button"
            size="sm"
            variant="ghost"
            onClick={() => {
              setCleared(true);
              setLogs([]);
            }}
            className="h-7 gap-1 px-2 text-xs text-muted-foreground"
          >
            <Trash2 className="h-3 w-3" />
            <span>Clear</span>
          </Button>
        </div>
      </div>

      <div className="grid gap-3 lg:grid-cols-2">
        {/* Editors */}
        <div className="space-y-2">
          <div className="flex items-center gap-1">
            {(['html', 'css', 'js'] as const).map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setTab(t)}
                className={cn(
                  'cursor-pointer rounded-sm border px-2.5 py-1 font-mono text-[11px] uppercase transition-colors',
                  tab === t
                    ? 'border-accent bg-accent/12 font-semibold text-accent'
                    : 'border-border bg-surface-subtle/40 text-muted-foreground hover:text-foreground'
                )}
              >
                {t}
              </button>
            ))}
          </div>

          <textarea
            value={tab === 'html' ? html : tab === 'css' ? css : js}
            onChange={(e) => {
              if (tab === 'html') setHtml(e.target.value);
              else if (tab === 'css') setCss(e.target.value);
              else setJs(e.target.value);
            }}
            onKeyDown={(e) => {
              if (e.key === 'Escape') e.currentTarget.blur();
              if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
                e.preventDefault();
                handleRun();
              }
            }}
            rows={12}
            spellCheck={false}
            aria-label={`${tab.toUpperCase()} code editor`}
            className="w-full resize-y rounded-sm border border-border bg-background p-3 font-mono text-xs leading-relaxed text-foreground focus:border-accent focus:outline-none"
          />
        </div>

        {/* Sandboxed Live Preview + Console */}
        <div className="space-y-2">
          <div className="flex items-center justify-between text-[11px] text-muted-foreground">
            <span className="inline-flex items-center gap-1 font-mono font-semibold text-foreground">
              <Eye className="h-3.5 w-3.5 text-accent" />
              <span>Live Preview (Sandboxed iframe)</span>
            </span>
            <span className="font-mono text-[10px]">
              sandbox=&quot;allow-scripts&quot;
            </span>
          </div>

          <iframe
            key={runKey}
            ref={iframeRef}
            title="Sandboxed DOM Preview"
            sandbox="allow-scripts"
            srcDoc={srcDoc}
            className="h-52 w-full rounded-sm border border-border bg-white"
          />

          <div className="rounded-sm border border-border bg-surface-subtle/45 p-2.5 space-y-1.5">
            <div className="flex items-center gap-1.5 font-mono text-[11px] font-semibold text-foreground">
              <Terminal className="h-3 w-3 text-accent" />
              <span>Console Output</span>
            </div>
            {logs.length === 0 ? (
              <p className="font-mono text-[11px] text-muted-foreground">
                Interact with the preview above or call console.log(...) to inspect events.
              </p>
            ) : (
              <div className="max-h-28 overflow-y-auto space-y-1 font-mono text-[11px]">
                {logs.map((entry, idx) => (
                  <div
                    key={idx}
                    className={cn(
                      'flex items-start gap-1.5 rounded-xs px-1.5 py-0.5',
                      entry.kind === 'error'
                        ? 'bg-rose-500/10 text-rose-700 dark:text-rose-300'
                        : 'text-foreground'
                    )}
                  >
                    {entry.kind === 'error' ? (
                      <AlertCircle className="mt-0.5 h-3 w-3 shrink-0" />
                    ) : null}
                    <span>{entry.text}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
