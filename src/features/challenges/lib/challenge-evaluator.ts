import {
  getLanguageAdapter,
  type SupportedLanguage,
} from '@/lib/sandbox/language-adapter';
import { runInWorkerSandbox } from '@/lib/sandbox/worker-runner';
import type { ChallengeDefinition } from '@/types/curriculum';

export interface TestCaseResult {
  id: string;
  description: string;
  passed: boolean;
  error?: string;
  expected?: string;
  actual?: string;
}

export interface ChallengeEvaluationResult {
  allPassed: boolean;
  results: TestCaseResult[];
  logs: string[];
  runtimeError?: string;
  timedOut?: boolean;
  durationMs: number;
  warnings?: string[];
}

export interface CodeSnippetRunResult {
  ok: boolean;
  logs: string[];
  returnPreview?: string;
  error?: string;
  timedOut?: boolean;
  durationMs: number;
  warnings?: string[];
}

export function buildChallengeWorkerScript(
  userCode: string,
  challenge: ChallengeDefinition,
  language: SupportedLanguage = 'javascript'
): string {
  const preparedUser =
    getLanguageAdapter(language).prepareExecutableCode(userCode);
  const prelude = challenge.preludeCode ? `${challenge.preludeCode}\n` : '';
  const cases = challenge.testCases ?? [];
  const isAsyncSuite =
    cases.some((tc) => /\bawait\b|\basync\b|assert\.rejects/.test(tc.assertionCode)) ||
    /\bawait\b/.test(preparedUser.executableCode);

  const testInvocations = cases
    .map((tc) => {
      if (isAsyncSuite) {
        return `
    await (async function() {
      try {
        ${tc.assertionCode}
        results.push({ id: ${JSON.stringify(tc.id)}, description: ${JSON.stringify(tc.description)}, passed: true });
      } catch (err) {
        const msg = err && err.message ? String(err.message) : String(err);
        const entry = {
          id: ${JSON.stringify(tc.id)},
          description: ${JSON.stringify(tc.description)},
          passed: false,
          error: msg
        };
        if (err && typeof err === 'object') {
          if ('expectedValue' in err) entry.expected = String(err.expectedValue);
          if ('actualValue' in err) entry.actual = String(err.actualValue);
        }
        results.push(entry);
      }
    })();`;
      }

      return `
    (function() {
      try {
        ${tc.assertionCode}
        results.push({ id: ${JSON.stringify(tc.id)}, description: ${JSON.stringify(tc.description)}, passed: true });
      } catch (err) {
        const msg = err && err.message ? String(err.message) : String(err);
        const entry = {
          id: ${JSON.stringify(tc.id)},
          description: ${JSON.stringify(tc.description)},
          passed: false,
          error: msg
        };
        if (err && typeof err === 'object') {
          if ('expectedValue' in err) entry.expected = String(err.expectedValue);
          if ('actualValue' in err) entry.actual = String(err.actualValue);
        }
        results.push(entry);
      }
    })();`;
    })
    .join('\n');

  return `
    const results = [];
    const __fmt = (val) => {
      if (val === undefined) return 'undefined';
      if (val === null) return 'null';
      if (typeof val === 'function') return '[Function]';
      if (typeof val === 'string') return JSON.stringify(val);
      const seen = new WeakSet();
      try {
        return JSON.stringify(val, function(_k, v) {
          if (typeof v === 'object' && v !== null) {
            if (seen.has(v)) return '[Circular]';
            seen.add(v);
          }
          if (typeof v === 'undefined') return '[undefined]';
          if (typeof v === 'function') return '[Function]';
          return v;
        });
      } catch (_e) {
        return String(val);
      }
    };

    const __failAssertion = function (msg, actualVal, expectedVal) {
      const err = new Error(msg);
      if (arguments.length >= 2) err.actualValue = __fmt(actualVal);
      if (arguments.length >= 3) err.expectedValue = __fmt(expectedVal);
      throw err;
    };

    const deepEqualValues = (a, b) => {
      if (Object.is(a, b)) return true;
      if (a instanceof Date && b instanceof Date) return a.getTime() === b.getTime();
      if (a instanceof RegExp && b instanceof RegExp) return a.source === b.source && a.flags === b.flags;
      if (typeof a !== 'object' || a === null || typeof b !== 'object' || b === null) return false;
      if (Array.isArray(a) !== Array.isArray(b)) return false;
      const keysA = Object.keys(a);
      const keysB = Object.keys(b);
      if (keysA.length !== keysB.length) return false;
      for (const k of keysA) {
        if (!Object.prototype.hasOwnProperty.call(b, k)) return false;
        if (!deepEqualValues(a[k], b[k])) return false;
      }
      return true;
    };

    const assert = {
      ok(cond, msg) {
        if (!cond) __failAssertion(msg || 'Expected truthy assertion to pass.', cond, true);
      },
      equal(actual, expected, msg) {
        if (!Object.is(actual, expected)) {
          __failAssertion(
            msg || ('Expected ' + __fmt(expected) + ', received ' + __fmt(actual)),
            actual,
            expected
          );
        }
      },
      notEqual(actual, unexpected, msg) {
        if (Object.is(actual, unexpected)) {
          __failAssertion(
            msg || ('Expected distinct reference/value, but got equal ' + __fmt(actual)),
            actual,
            '!= ' + __fmt(unexpected)
          );
        }
      },
      deepEqual(actual, expected, msg) {
        if (!deepEqualValues(actual, expected)) {
          __failAssertion(
            msg || ('Expected ' + __fmt(expected) + ', received ' + __fmt(actual)),
            actual,
            expected
          );
        }
      },
      throws(fn, msg) {
        let threw = false;
        try {
          fn();
        } catch (_e) {
          threw = true;
        }
        if (!threw) __failAssertion(msg || 'Expected function to throw an error.', 'no error', 'Error thrown');
      },
      async rejects(fnOrPromise, msg) {
        let rejected = false;
        try {
          const promise = typeof fnOrPromise === 'function' ? fnOrPromise() : fnOrPromise;
          await promise;
        } catch (_e) {
          rejected = true;
        }
        if (!rejected) __failAssertion(msg || 'Expected promise to reject.', 'resolved', 'Promise rejected');
      }
    };

    ${
      isAsyncSuite
        ? `return (async function() {
    ${prelude}
    ${preparedUser.executableCode}
    ${testInvocations}

    return {
      allPassed: results.length > 0 && results.every(r => r.passed),
      results
    };
    })();`
        : `${prelude}
    ${preparedUser.executableCode}
    ${testInvocations}

    return {
      allPassed: results.length > 0 && results.every(r => r.passed),
      results
    };`
    }
  `;
}

export async function evaluateChallengeCode(
  userCode: string,
  challenge: ChallengeDefinition,
  language: SupportedLanguage = 'javascript'
): Promise<ChallengeEvaluationResult> {
  const prepared = getLanguageAdapter(language).prepareExecutableCode(userCode);
  const script = buildChallengeWorkerScript(userCode, challenge, language);
  const timeoutMs =
    (challenge.testCases ?? []).some((tc) => /\bawait\b|assert\.rejects/.test(tc.assertionCode)) ||
    /\bawait\b/.test(prepared.executableCode)
      ? 4500
      : 2000;
  const workerRes = await runInWorkerSandbox<{
    allPassed: boolean;
    results: TestCaseResult[];
  }>(script, timeoutMs);

  if (!workerRes.ok || !workerRes.result) {
    return {
      allPassed: false,
      results: (challenge.testCases ?? []).map((tc) => ({
        id: tc.id,
        description: tc.description,
        passed: false,
      })),
      logs: workerRes.logs,
      runtimeError: workerRes.error ?? 'Unknown challenge execution failure.',
      timedOut: workerRes.timedOut,
      durationMs: workerRes.durationMs,
      warnings: prepared.warnings,
    };
  }

  return {
    allPassed: workerRes.result.allPassed,
    results: workerRes.result.results,
    logs: workerRes.logs,
    durationMs: workerRes.durationMs,
    warnings: prepared.warnings,
  };
}

/**
 * Executes user code directly in the Web Worker sandbox without running submission assertions,
 * returning console logs cleanly so developers can experiment freely before submitting.
 */
export async function runCodeSnippetInWorker(
  userCode: string,
  preludeCode?: string,
  language: SupportedLanguage = 'javascript'
): Promise<CodeSnippetRunResult> {
  const prepared = getLanguageAdapter(language).prepareExecutableCode(userCode);
  const prelude = preludeCode ? `${preludeCode}\n` : '';
  const hasAwait = /\bawait\b/.test(prepared.executableCode);
  const script = hasAwait
    ? `
    return (async function() {
      ${prelude}
      ${prepared.executableCode}
      return { ran: true };
    })();
  `
    : `
    ${prelude}
    ${prepared.executableCode}
    return { ran: true };
  `;

  const workerRes = await runInWorkerSandbox<{ ran: boolean }>(
    script,
    hasAwait ? 4000 : 2000
  );

  return {
    ok: workerRes.ok,
    logs: workerRes.logs,
    error: workerRes.error,
    timedOut: workerRes.timedOut,
    durationMs: workerRes.durationMs,
    warnings: prepared.warnings,
  };
}
