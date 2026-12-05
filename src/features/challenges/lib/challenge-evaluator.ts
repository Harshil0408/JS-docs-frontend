import { runInWorkerSandbox } from '@/lib/sandbox/worker-runner';
import type { ChallengeDefinition } from '@/types/curriculum';

export interface TestCaseExecutionResult {
  id: string;
  description: string;
  passed: boolean;
  error?: string;
}

export interface ChallengeEvaluationResult {
  allPassed: boolean;
  results: TestCaseExecutionResult[];
  logs: string[];
  runtimeError?: string;
  timedOut?: boolean;
  durationMs: number;
}

export function buildChallengeWorkerScript(
  userCode: string,
  challenge: ChallengeDefinition
): string {
  const testCases = challenge.testCases ?? [];
  const prelude = challenge.preludeCode ?? '';

  const serializedTests = testCases.map((tc) => ({
    id: tc.id,
    description: tc.description,
    code: tc.assertionCode,
  }));

  return `
    const deepEqual = (a, b) => {
      if (Object.is(a, b)) return true;
      if (typeof a !== typeof b || a === null || b === null) return false;
      if (typeof a !== "object") return false;
      if (Array.isArray(a) !== Array.isArray(b)) return false;
      const keysA = Object.keys(a);
      const keysB = Object.keys(b);
      if (keysA.length !== keysB.length) return false;
      for (const k of keysA) {
        if (!Object.prototype.hasOwnProperty.call(b, k)) return false;
        if (!deepEqual(a[k], b[k])) return false;
      }
      return true;
    };

    const assert = {
      ok(cond, msg) {
        if (!cond) throw new Error(msg || "Expected condition to be truthy.");
      },
      equal(actual, expected, msg) {
        if (!Object.is(actual, expected)) {
          throw new Error(
            msg || "Expected " + JSON.stringify(actual) + " to equal " + JSON.stringify(expected)
          );
        }
      },
      deepEqual(actual, expected, msg) {
        if (!deepEqual(actual, expected)) {
          throw new Error(
            msg || "Expected " + JSON.stringify(actual) + " to deep-equal " + JSON.stringify(expected)
          );
        }
      },
      throws(fn, msg) {
        let threw = false;
        try {
          fn();
        } catch {
          threw = true;
        }
        if (!threw) {
          throw new Error(msg || "Expected function to throw an error.");
        }
      },
    };

    ${prelude}
    ${userCode}

    const __tests = [
      ${serializedTests
        .map(
          (tc) => `{
            id: ${JSON.stringify(tc.id)},
            description: ${JSON.stringify(tc.description)},
            run: function () {
              ${tc.code}
            }
          }`
        )
        .join(',\n')}
    ];

    const __results = [];
    for (const __t of __tests) {
      try {
        __t.run();
        __results.push({ id: __t.id, description: __t.description, passed: true });
      } catch (err) {
        __results.push({
          id: __t.id,
          description: __t.description,
          passed: false,
          error: err && err.message ? err.message : String(err),
        });
      }
    }

    return {
      allPassed: __results.length > 0 && __results.every((r) => r.passed),
      results: __results,
    };
  `;
}

export async function evaluateChallengeCode(
  userCode: string,
  challenge: ChallengeDefinition
): Promise<ChallengeEvaluationResult> {
  const script = buildChallengeWorkerScript(userCode, challenge);
  const workerRes = await runInWorkerSandbox<{
    allPassed: boolean;
    results: TestCaseExecutionResult[];
  }>(script, 2000);

  if (!workerRes.ok || !workerRes.result) {
    return {
      allPassed: false,
      results: (challenge.testCases ?? []).map((tc) => ({
        id: tc.id,
        description: tc.description,
        passed: false,
      })),
      logs: workerRes.logs,
      runtimeError: workerRes.error ?? 'Evaluation failed.',
      timedOut: workerRes.timedOut,
      durationMs: workerRes.durationMs,
    };
  }

  return {
    allPassed: workerRes.result.allPassed,
    results: workerRes.result.results,
    logs: workerRes.logs,
    durationMs: workerRes.durationMs,
  };
}
