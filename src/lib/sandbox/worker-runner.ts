export interface WorkerExecutionResult<T = unknown> {
  ok: boolean;
  result?: T;
  logs: string[];
  error?: string;
  timedOut?: boolean;
  durationMs: number;
}

/**
 * Runs dynamically assembled harness script inside an ephemeral Blob Web Worker
 * with strict timeout enforcement and shadowed network, storage, and worker APIs.
 */
export function runInWorkerSandbox<T = unknown>(
  harnessScript: string,
  timeoutMs = 2000
): Promise<WorkerExecutionResult<T>> {
  const startedAt =
    typeof performance !== 'undefined' ? performance.now() : Date.now();

  if (typeof Worker === 'undefined' || typeof Blob === 'undefined') {
    return Promise.resolve({
      ok: false,
      logs: [],
      error: 'Web Worker execution is only available in the browser environment.',
      durationMs: 0,
    });
  }

  const workerSource = `
    self.onmessage = function(event) {
      const logs = [];
      const MAX_LOGS = 200;
      const emit = self.postMessage.bind(self);

      const formatArg = (arg) => {
        if (typeof arg === 'string') return arg;
        if (typeof arg === 'undefined') return 'undefined';
        if (typeof arg === 'function') return '[Function ' + (arg.name || 'anonymous') + ']';
        if (typeof arg === 'symbol') return arg.toString();
        if (arg === null || typeof arg !== 'object') return String(arg);
        const seen = new WeakSet();
        try {
          return JSON.stringify(arg, function(_k, v) {
            if (typeof v === 'function') return '[Function]';
            if (typeof v === 'undefined') return '[undefined]';
            if (typeof v === 'bigint') return v.toString() + 'n';
            if (typeof v === 'object' && v !== null) {
              if (seen.has(v)) return '[Circular]';
              seen.add(v);
            }
            return v;
          });
        } catch (_err) {
          return String(arg);
        }
      };

      const sandboxConsole = {
        log: function() {
          if (logs.length >= MAX_LOGS) return;
          const parts = [];
          for (let i = 0; i < arguments.length; i += 1) {
            parts.push(formatArg(arguments[i]));
          }
          logs.push(parts.join(' '));
        },
        warn: function() {
          sandboxConsole.log.apply(null, arguments);
        },
        error: function() {
          sandboxConsole.log.apply(null, arguments);
        },
        info: function() {
          sandboxConsole.log.apply(null, arguments);
        },
      };

      try {
        // Shadow privileged host/network/storage APIs inside dynamic execution scope
        const runner = new Function(
          'console',
          'fetch',
          'XMLHttpRequest',
          'WebSocket',
          'EventSource',
          'importScripts',
          'indexedDB',
          'caches',
          'localStorage',
          'sessionStorage',
          'BroadcastChannel',
          'Worker',
          'SharedWorker',
          'MessageChannel',
          'navigator',
          'postMessage',
          'close',
          'self',
          'globalThis',
          '"use strict";\\n' + event.data.code
        );

        Promise.resolve(
          runner(
            sandboxConsole,
            undefined,
            undefined,
            undefined,
            undefined,
            undefined,
            undefined,
            undefined,
            undefined,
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
          )
        ).then(
          function(resolved) {
            emit({ ok: true, result: resolved, logs: logs });
          },
          function(err) {
            const message = err && err.message ? String(err.message) : String(err);
            emit({ ok: false, error: message, logs: logs });
          }
        );
      } catch (err) {
        const message = err && err.message ? String(err.message) : String(err);
        emit({ ok: false, error: message, logs: logs });
      }
    };
  `;

  return new Promise((resolve) => {
    const blob = new Blob([workerSource], { type: 'application/javascript' });
    const url = URL.createObjectURL(blob);
    const worker = new Worker(url);
    let settled = false;

    const cleanup = () => {
      worker.terminate();
      URL.revokeObjectURL(url);
    };

    const timer = window.setTimeout(() => {
      if (settled) return;
      settled = true;
      cleanup();
      resolve({
        ok: false,
        logs: [],
        error: `Execution timed out after ${timeoutMs}ms (check for infinite loops or unbounded recursion).`,
        timedOut: true,
        durationMs: timeoutMs,
      });
    }, timeoutMs);

    worker.onmessage = (event) => {
      if (settled) return;
      settled = true;
      window.clearTimeout(timer);
      cleanup();
      const finishedAt =
        typeof performance !== 'undefined' ? performance.now() : Date.now();
      const payload = event.data as {
        ok: boolean;
        result?: T;
        error?: string;
        logs?: string[];
      };
      resolve({
        ok: payload.ok,
        result: payload.result,
        error: payload.error,
        logs: payload.logs ?? [],
        durationMs: Math.max(1, Math.round(finishedAt - startedAt)),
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
        durationMs: Math.round(
          (typeof performance !== 'undefined' ? performance.now() : Date.now()) -
            startedAt
        ),
      });
    };

    worker.postMessage({ code: harnessScript });
  });
}
