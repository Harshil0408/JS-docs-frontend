export interface WorkerSandboxResult<T = unknown> {
  ok: boolean;
  result?: T;
  logs: string[];
  error?: string;
  timedOut?: boolean;
  durationMs: number;
}

/**
 * Executes JavaScript code inside an isolated browser Web Worker with:
 * - No DOM/window access
 * - Shadowed network/storage globals (fetch, XMLHttpRequest, WebSocket, importScripts, indexedDB)
 * - Hard timeout watchdog that terminates runaway infinite loops
 */
export function runInWorkerSandbox<T = unknown>(
  harnessScript: string,
  timeoutMs = 2000
): Promise<WorkerSandboxResult<T>> {
  if (typeof window === 'undefined' || typeof Worker === 'undefined') {
    return Promise.resolve({
      ok: false,
      logs: [],
      error: 'Web Worker sandbox is only available in browser environments.',
      durationMs: 0,
    });
  }

  const startedAt = performance.now();

  const workerBootstrap = `
    "use strict";
    self.onmessage = function (event) {
      const source = event.data && event.data.source ? String(event.data.source) : "";
      const logs = [];
      const formatArg = (v) => {
        if (typeof v === "string") return v;
        if (typeof v === "function") return "[Function: " + (v.name || "anonymous") + "]";
        try {
          return JSON.stringify(v);
        } catch {
          return String(v);
        }
      };
      const capturedConsole = {
        log: (...args) => logs.push(args.map(formatArg).join(" ")),
        warn: (...args) => logs.push("[warn] " + args.map(formatArg).join(" ")),
        error: (...args) => logs.push("[error] " + args.map(formatArg).join(" ")),
      };

      try {
        const fn = new Function(
          "console",
          "fetch",
          "XMLHttpRequest",
          "WebSocket",
          "EventSource",
          "importScripts",
          "indexedDB",
          "caches",
          "navigator",
          "self",
          "globalThis",
          '"use strict";\\n' + source
        );
        const result = fn(
          capturedConsole,
          undefined,
          undefined,
          undefined,
          undefined,
          undefined,
          undefined,
          undefined,
          undefined,
          undefined,
          undefined
        );
        self.postMessage({ ok: true, result, logs });
      } catch (err) {
        self.postMessage({
          ok: false,
          logs,
          error: err && err.message ? err.name + ": " + err.message : String(err),
        });
      }
    };
  `;

  const blob = new Blob([workerBootstrap], { type: 'application/javascript' });
  const blobUrl = URL.createObjectURL(blob);
  const worker = new Worker(blobUrl);

  return new Promise<WorkerSandboxResult<T>>((resolve) => {
    let settled = false;

    const cleanup = () => {
      URL.revokeObjectURL(blobUrl);
      worker.terminate();
    };

    const timer = window.setTimeout(() => {
      if (settled) return;
      settled = true;
      cleanup();
      resolve({
        ok: false,
        logs: [],
        error: `Execution timed out after ${timeoutMs}ms (terminated Web Worker).`,
        timedOut: true,
        durationMs: Math.round(performance.now() - startedAt),
      });
    }, timeoutMs);

    worker.onmessage = (event: MessageEvent<{
      ok: boolean;
      result?: T;
      logs?: string[];
      error?: string;
    }>) => {
      if (settled) return;
      settled = true;
      window.clearTimeout(timer);
      cleanup();
      resolve({
        ok: event.data.ok,
        result: event.data.result,
        logs: event.data.logs ?? [],
        error: event.data.error,
        durationMs: Math.round(performance.now() - startedAt),
      });
    };

    worker.onerror = (err) => {
      if (settled) return;
      settled = true;
      window.clearTimeout(timer);
      cleanup();
      resolve({
        ok: false,
        logs: [],
        error: err.message || 'Worker runtime failure.',
        durationMs: Math.round(performance.now() - startedAt),
      });
    };

    worker.postMessage({ source: harnessScript });
  });
}
