import vm from 'node:vm';
import { describe, expect, it } from 'vitest';
import { WEEK_1_CHALLENGES } from '@/config/challenges/week-1-challenges';
import { buildChallengeWorkerScript } from '@/features/challenges/lib/challenge-evaluator';
import { getLanguageAdapter } from '@/lib/sandbox/language-adapter';
import type { ChallengeDefinition } from '@/types/curriculum';

function runHarnessInNodeVm(script: string): {
  allPassed: boolean;
  results: Array<{
    id: string;
    passed: boolean;
    error?: string;
    expected?: string;
    actual?: string;
  }>;
} {
  const fn = vm.runInNewContext(`(function(){ "use strict"; ${script} })`, {});
  return fn();
}

const REFERENCE_SOLUTIONS: Record<string, string> = {
  'ch-a-scope-debug': `
    function createTaskHandlers(count) {
      const handlers = [];
      for (let i = 0; i < count; i++) {
        handlers.push(function () { return i; });
      }
      return handlers;
    }
  `,
  'ch-b-deep-clone': `
    function deepClone(value, seen = new WeakMap()) {
      if (typeof value === "function") throw new TypeError("Functions cannot be cloned");
      if (value === null || typeof value !== "object") return value;
      if (seen.has(value)) return seen.get(value);
      const clone = Array.isArray(value) ? [] : {};
      seen.set(value, clone);
      for (const key of Object.keys(value)) {
        clone[key] = deepClone(value[key], seen);
      }
      return clone;
    }
  `,
  'ch-c-bank-closure': `
    function createBankAccount(initialBalance = 0) {
      let balance = initialBalance;
      const history = [];
      return {
        deposit(amount) {
          if (!Number.isFinite(amount) || amount <= 0) return false;
          balance += amount;
          history.push({ type: "deposit", amount, balance });
          return true;
        },
        withdraw(amount) {
          if (!Number.isFinite(amount) || amount <= 0 || amount > balance) return false;
          balance -= amount;
          history.push({ type: "withdraw", amount, balance });
          return true;
        },
        getBalance() { return balance; },
        getHistory() { return history.map(item => ({ ...item })); },
      };
    }
  `,
  'ch-c-custom-map-filter': `
    function myMap(arr, callback) {
      const result = [];
      for (let i = 0; i < arr.length; i++) result.push(callback(arr[i], i, arr));
      return result;
    }
    function myFilter(arr, callback) {
      const result = [];
      for (let i = 0; i < arr.length; i++) {
        if (callback(arr[i], i, arr)) result.push(arr[i]);
      }
      return result;
    }
  `,
  'ch-b-debug-shared-mutation': `
    function updateUserCity(state, nextCity, newTag) {
      return {
        ...state,
        user: {
          ...state.user,
          address: { ...state.user.address, city: nextCity },
          tags: [...state.user.tags, newTag],
        },
      };
    }
  `,
  'ch-c-state-store': `
    function createStore(initialState) {
      let state = { ...initialState };
      const listeners = new Set();
      return {
        getState() { return state; },
        setState(updater) {
          const prev = state;
          const patch = typeof updater === "function" ? updater(state) : updater;
          state = { ...state, ...patch };
          for (const listener of listeners) listener(state, prev);
        },
        subscribe(listener) {
          listeners.add(listener);
          return () => listeners.delete(listener);
        },
      };
    }
  `,
  'ch-c-composition-system': `
    function pipe(...fns) {
      for (const fn of fns) {
        if (typeof fn !== "function") throw new TypeError("Expected function");
      }
      return (x) => fns.reduce((acc, fn) => fn(acc), x);
    }
    function compose(...fns) {
      for (const fn of fns) {
        if (typeof fn !== "function") throw new TypeError("Expected function");
      }
      return (x) => fns.reduceRight((acc, fn) => fn(acc), x);
    }
  `,
  'ch-c-user-pipeline': `
    function createUserPipeline(currentYear = 2026) {
      const normalizeName = (raw) =>
        raw.trim().split(/\\s+/).filter(Boolean).map(w => w[0].toUpperCase() + w.slice(1).toLowerCase()).join(" ");
      return (rawUser) => {
        const email = rawUser.email.trim().toLowerCase();
        const isEmailValid = /^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$/.test(email);
        const age = Math.max(0, currentYear - rawUser.birthYear);
        return {
          fullName: normalizeName(rawUser.rawName),
          email,
          isEmailValid,
          age,
        };
      };
    }
  `,
};

describe('Challenge Evaluator & Week 1 Challenge Suites', () => {
  const codeChallenges: ChallengeDefinition[] = WEEK_1_CHALLENGES.filter(
    (c) => c.kind === 'code'
  );

  it('rejects broken starter code on every code challenge', () => {
    for (const challenge of codeChallenges) {
      const script = buildChallengeWorkerScript(
        challenge.starterCode ?? '',
        challenge
      );
      const outcome = runHarnessInNodeVm(script);
      expect(outcome.allPassed).toBe(false);
    }
  });

  it('passes all test cases when given reference implementations', () => {
    for (const challenge of codeChallenges) {
      const solution =
        REFERENCE_SOLUTIONS[challenge.id] ?? challenge.referenceSolution;
      expect(solution).toBeDefined();
      const script = buildChallengeWorkerScript(solution!, challenge);
      const outcome = runHarnessInNodeVm(script);
      expect(outcome.allPassed).toBe(true);
      expect(outcome.results.every((r) => r.passed)).toBe(true);
    }
  });

  it('captures Expected vs Actual values when equal or deepEqual assertions fail', () => {
    const sampleChallenge: ChallengeDefinition = {
      id: 'sample-diff',
      topicId: 'week-1/closure',
      title: 'Sample Diff',
      difficulty: 'beginner',
      kind: 'code',
      prompt: 'Return 42',
      starterCode: 'function getAns() { return 10; }',
      testCases: [
        {
          id: 'tc-eq',
          description: 'equals 42',
          assertionCode: 'assert.equal(getAns(), 42);',
        },
        {
          id: 'tc-deep',
          description: 'deep equals object',
          assertionCode: 'assert.deepEqual({ v: getAns() }, { v: 42 });',
        },
      ],
      hints: ['Return 42'],
      referenceInsight: 'Return 42 directly.',
    };

    const script = buildChallengeWorkerScript(
      sampleChallenge.starterCode!,
      sampleChallenge
    );
    const outcome = runHarnessInNodeVm(script);
    expect(outcome.allPassed).toBe(false);
    expect(outcome.results[0]?.expected).toBe('42');
    expect(outcome.results[0]?.actual).toBe('10');
    expect(outcome.results[1]?.expected).toBe('{"v":42}');
    expect(outcome.results[1]?.actual).toBe('{"v":10}');
  });

  it('provides JavaScript and TypeScript LanguageAdapters', () => {
    const js = getLanguageAdapter('javascript');
    expect(js.executesDirectlyInBrowser).toBe(true);
    expect(js.prepareExecutableCode('const x = 1;').executableCode).toBe(
      'const x = 1;'
    );

    const ts = getLanguageAdapter('typescript');
    expect(ts.prepareExecutableCode('const x: number = 1;').executableCode).toBe(
      'const x = 1;'
    );
  });
});
