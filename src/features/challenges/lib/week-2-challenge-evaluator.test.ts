import vm from 'node:vm';
import { describe, expect, it } from 'vitest';
import { WEEK_2_CHALLENGES } from '@/config/challenges/week-2-challenges';
import type { ChallengeDefinition } from '@/types/curriculum';

async function runAsyncChallengeInVm(
  challenge: ChallengeDefinition,
  userCode: string
): Promise<{ passed: boolean; passedCount: number; totalCount: number; errors: string[] }> {
  const testCases = challenge.testCases ?? [];
  let passedCount = 0;
  const errors: string[] = [];

  for (const tc of testCases) {
    const assert = {
      ok(cond: unknown, msg?: string) {
        if (!cond) throw new Error(msg || 'Expected value to be truthy');
      },
      equal(actual: unknown, expected: unknown, msg?: string) {
        if (!Object.is(actual, expected)) {
          throw new Error(
            msg || `Expected ${JSON.stringify(expected)}, got ${JSON.stringify(actual)}`
          );
        }
      },
      notEqual(actual: unknown, expected: unknown, msg?: string) {
        if (Object.is(actual, expected)) {
          throw new Error(msg || `Did not expect ${JSON.stringify(expected)}`);
        }
      },
      deepEqual(actual: unknown, expected: unknown, msg?: string) {
        if (JSON.stringify(actual) !== JSON.stringify(expected)) {
          throw new Error(
            msg || `Expected ${JSON.stringify(expected)}, got ${JSON.stringify(actual)}`
          );
        }
      },
      throws(fn: () => unknown) {
        let threw = false;
        try {
          fn();
        } catch {
          threw = true;
        }
        if (!threw) throw new Error('Expected synchronous throw');
      },
      async rejects(fnOrPromise: (() => Promise<unknown>) | Promise<unknown>, match?: string) {
        let rejected = false;
        try {
          await (typeof fnOrPromise === 'function' ? fnOrPromise() : fnOrPromise);
        } catch (err) {
          rejected = true;
          if (match) {
            const txt = err instanceof Error ? err.message : String(err);
            if (!txt.includes(match)) {
              throw new Error(`Expected rejection matching "${match}", got "${txt}"`);
            }
          }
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
      AggregateError,
      Object,
      Array,
      Map,
      Set,
      Math,
      Error,
      TypeError,
    };
    vm.createContext(sandbox);

    const wrapped = `
      (async function () {
        ${userCode}
        ${tc.assertionCode}
      })()
    `;
    try {
      await vm.runInContext(wrapped, sandbox, { timeout: 1500 });
      passedCount++;
    } catch (err) {
      errors.push(
        `${tc.id}: ${err instanceof Error ? err.message : String(err)}`
      );
    }
  }

  return {
    passed: passedCount === testCases.length && testCases.length > 0,
    passedCount,
    totalCount: testCases.length,
    errors,
  };
}

const REFERENCE_SOLUTIONS: Record<string, string> = {
  'ch-w2-proto-lookup': `
    function createInheritedConfig(baseDefaults, userOverrides) {
      const cfg = Object.create(baseDefaults);
      Object.assign(cfg, userOverrides);
      return cfg;
    }
  `,
  'ch-w2-class-inheritance': `
    class Account {
      constructor(owner, balance = 0) {
        this.owner = owner;
        this.balance = balance;
      }
      deposit(amount) {
        this.balance += amount;
        return this.balance;
      }
      summary() {
        return this.owner + ': $' + this.balance;
      }
      static isAccount(val) {
        return val instanceof Account;
      }
    }
    class SavingsAccount extends Account {
      constructor(owner, balance, rate) {
        super(owner, balance);
        this.rate = rate;
      }
      applyInterest() {
        this.balance += this.balance * this.rate;
        return this.balance;
      }
      summary() {
        return super.summary() + ' (' + Math.round(this.rate * 100) + '%)';
      }
    }
  `,
  'ch-w2-this-getter': `
    function createThermostat(initialC = 0) {
      return {
        _c: Math.max(-273.15, initialC),
        get celsius() {
          return this._c;
        },
        set celsius(v) {
          this._c = Math.max(-273.15, v);
        },
        get fahrenheit() {
          return (this._c * 9) / 5 + 32;
        },
      };
    }
  `,
  'ch-w2-my-bind': `
    function myBind(fn, thisArg, ...presetArgs) {
      return function (...laterArgs) {
        return fn.apply(thisArg, [...presetArgs, ...laterArgs]);
      };
    }
  `,
  'ch-w2-delay-promise': `
    function promisify(fn) {
      return function (arg) {
        return new Promise((resolve, reject) => {
          fn(arg, (err, value) => {
            if (err) reject(err);
            else resolve(value);
          });
        });
      };
    }
  `,
  'ch-w2-combinators-summary': `
    async function runBatchSafe(taskFns) {
      const settled = await Promise.allSettled(taskFns.map((fn) => fn()));
      const succeeded = [];
      let failedCount = 0;
      for (const r of settled) {
        if (r.status === 'fulfilled') succeeded.push(r.value);
        else failedCount++;
      }
      return { succeeded, failedCount };
    }
  `,
  'ch-w2-retry-backoff': `
    function waitWithSignal(ms, signal) {
      return new Promise((resolve, reject) => {
        if (signal && signal.aborted) {
          reject(new Error('Aborted'));
          return;
        }
        const onAbort = () => {
          clearTimeout(timer);
          reject(new Error('Aborted'));
        };
        const timer = setTimeout(() => {
          if (signal) signal.removeEventListener('abort', onAbort);
          resolve();
        }, ms);
        if (signal) signal.addEventListener('abort', onAbort, { once: true });
      });
    }
    async function retryWithSignal(fn, maxRetries, baseMs, signal) {
      for (let attempt = 0; attempt <= maxRetries; attempt++) {
        if (signal && signal.aborted) throw new Error('Aborted');
        try {
          return await fn(signal);
        } catch (err) {
          if ((signal && signal.aborted) || attempt === maxRetries) throw err;
          await waitWithSignal(baseMs * Math.pow(2, attempt), signal);
        }
      }
    }
  `,
  'ch-w2-stale-dedup': `
    function createLatestRunner(asyncFn) {
      let latestId = 0;
      return async function (arg) {
        const myId = ++latestId;
        const value = await asyncFn(arg);
        return { fresh: myId === latestId, value };
      };
    }
  `,
};

describe('Week 2 challenge suite verification', () => {
  it('verifies all Week 2 code challenges reject starter stubs and pass reference solutions', async () => {
    const codeChallenges = WEEK_2_CHALLENGES.filter((c) => c.kind === 'code');
    expect(codeChallenges.length).toBe(8);

    for (const challenge of codeChallenges) {
      const refCode = REFERENCE_SOLUTIONS[challenge.id];
      expect(refCode, `Missing reference solution for ${challenge.id}`).toBeDefined();

      const broken = await runAsyncChallengeInVm(challenge, challenge.starterCode ?? '');
      expect(broken.passed, `${challenge.id} starter should fail`).toBe(false);

      const pass = await runAsyncChallengeInVm(challenge, refCode);
      expect(pass.passed, `${challenge.id} errors: ${pass.errors.join('; ')}`).toBe(true);
    }
  });

  it('verifies all Week 2 prediction challenges have valid options and answer indices', () => {
    const predictions = WEEK_2_CHALLENGES.filter((c) => c.kind === 'prediction');
    expect(predictions.length).toBe(2);

    for (const p of predictions) {
      const options = p.options ?? [];
      expect(options.length).toBe(4);
      expect(p.correctOptionIndex).toBeGreaterThanOrEqual(0);
      expect(p.correctOptionIndex).toBeLessThan(options.length);
    }
  });
});
