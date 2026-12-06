import vm from 'node:vm';
import { describe, expect, it } from 'vitest';
import type { RealWorldProjectDefinition } from '@/content/types';
import { WEEK_2_REAL_WORLD_PROJECTS } from '@/content/week-2/real-world-projects';

async function runProjectInVm(
  project: RealWorldProjectDefinition,
  code: string
): Promise<{ passed: boolean; errors: string[] }> {
  const errors: string[] = [];

  for (const tc of project.testCases) {
    const assert = {
      equal(actual: unknown, expected: unknown, msg?: string) {
        if (!Object.is(actual, expected)) {
          throw new Error(
            msg || `Expected ${JSON.stringify(expected)}, got ${JSON.stringify(actual)}`
          );
        }
      },
      deepEqual(actual: unknown, expected: unknown, msg?: string) {
        if (JSON.stringify(actual) !== JSON.stringify(expected)) {
          throw new Error(
            msg || `Expected ${JSON.stringify(expected)}, got ${JSON.stringify(actual)}`
          );
        }
      },
      async rejects(fnOrPromise: (() => Promise<unknown>) | Promise<unknown>) {
        let rejected = false;
        try {
          await (typeof fnOrPromise === 'function' ? fnOrPromise() : fnOrPromise);
        } catch {
          rejected = true;
        }
        if (!rejected) throw new Error('Expected promise to reject');
      },
    };

    const sandbox: Record<string, unknown> = {
      assert,
      setTimeout,
      clearTimeout,
      queueMicrotask,
      AbortController,
      Promise,
      Object,
      Array,
      Map,
      Set,
      Math,
      Error,
    };
    vm.createContext(sandbox);

    const script = `
      (async function () {
        ${code}
        ${tc.assertionCode}
      })()
    `;
    try {
      await vm.runInContext(script, sandbox, { timeout: 1500 });
    } catch (err) {
      errors.push(`${tc.id}: ${err instanceof Error ? err.message : String(err)}`);
    }
  }

  return { passed: errors.length === 0, errors };
}

const REFERENCE_PROJECTS: Record<string, string> = {
  'rw-my-bind-event-emitter': `
    class EventBus {
      constructor() {
        this._events = Object.create(null);
      }
      on(event, listener) {
        if (!this._events[event]) this._events[event] = new Set();
        this._events[event].add(listener);
        return () => this.off(event, listener);
      }
      once(event, listener) {
        const wrapper = (...args) => {
          this.off(event, wrapper);
          listener(...args);
        };
        return this.on(event, wrapper);
      }
      off(event, listener) {
        this._events[event]?.delete(listener);
      }
      emit(event, ...args) {
        const set = this._events[event];
        if (!set) return 0;
        const snapshot = [...set];
        for (const fn of snapshot) fn(...args);
        return snapshot.length;
      }
    }
    function bindMethods(instance, methodNames) {
      for (const name of methodNames) {
        instance[name] = instance[name].bind(instance);
      }
      return instance;
    }
  `,
  'rw-promise-retry-timeout-client': `
    async function runWithTimeout(taskFn, timeoutMs, outerSignal) {
      const controller = new AbortController();
      const onOuterAbort = () => controller.abort(outerSignal.reason || new Error('Aborted'));
      if (outerSignal) {
        if (outerSignal.aborted) controller.abort();
        else outerSignal.addEventListener('abort', onOuterAbort, { once: true });
      }
      const timer = setTimeout(() => controller.abort(new Error('Timeout')), timeoutMs);
      try {
        return await taskFn(controller.signal);
      } finally {
        clearTimeout(timer);
        if (outerSignal) outerSignal.removeEventListener('abort', onOuterAbort);
      }
    }
    async function retryAsync(taskFn, options = {}) {
      const {
        maxRetries = 2,
        baseDelayMs = 10,
        shouldRetry = () => true,
        signal,
      } = options;
      for (let attempt = 0; attempt <= maxRetries; attempt++) {
        if (signal && signal.aborted) throw new Error('Aborted');
        try {
          return await taskFn(signal);
        } catch (err) {
          if ((signal && signal.aborted) || !shouldRetry(err) || attempt === maxRetries) {
            throw err;
          }
          await new Promise((r) => setTimeout(r, baseDelayMs * Math.pow(2, attempt)));
        }
      }
    }
  `,
  'rw-bounded-concurrency-pool': `
    async function runTaskPool(taskFns, concurrencyLimit = 3) {
      if (taskFns.length === 0) return [];
      const limit = Math.max(1, concurrencyLimit);
      const results = new Array(taskFns.length);
      let nextIdx = 0;
      async function worker() {
        while (nextIdx < taskFns.length) {
          const i = nextIdx++;
          try {
            const value = await taskFns[i]();
            results[i] = { status: 'fulfilled', value };
          } catch (reason) {
            results[i] = { status: 'rejected', reason };
          }
        }
      }
      await Promise.all(
        Array.from({ length: Math.min(limit, taskFns.length) }, () => worker())
      );
      return results;
    }
  `,
  'rw-dedup-latest-search-client': `
    function createSearchCoordinator(mockSearch) {
      const pending = new Map();
      let latestId = 0;
      let activeController = null;
      return {
        fetchShared(query) {
          if (pending.has(query)) return pending.get(query);
          const p = Promise.resolve(mockSearch(query)).finally(() => pending.delete(query));
          pending.set(query, p);
          return p;
        },
        async searchLatest(query, onApply) {
          if (activeController) activeController.abort();
          const controller = new AbortController();
          activeController = controller;
          const myId = ++latestId;
          const result = await mockSearch(query, controller.signal);
          if (myId === latestId && !controller.signal.aborted) {
            onApply(result);
          }
          return result;
        },
      };
    }
  `,
};

describe('Week 2 real-world utility builds', () => {
  it('defines 4 projects covering prototypes/bind and async resilience', () => {
    expect(WEEK_2_REAL_WORLD_PROJECTS.length).toBe(4);
  });

  it('rejects starter stubs and passes reference solutions for every Week 2 build', async () => {
    for (const proj of WEEK_2_REAL_WORLD_PROJECTS) {
      const refCode = REFERENCE_PROJECTS[proj.id];
      expect(refCode, `Missing reference solution for ${proj.id}`).toBeDefined();

      const broken = await runProjectInVm(proj, proj.starterCode);
      expect(broken.passed, `${proj.id} starter should fail`).toBe(false);

      const passing = await runProjectInVm(proj, refCode);
      expect(passing.passed, `${proj.id} errors: ${passing.errors.join('; ')}`).toBe(true);
    }
  });
});
