import * as acorn from 'acorn';
import vm from 'node:vm';
import { describe, expect, it } from 'vitest';
import { getAllTopics, getTopicById } from '@/config/curriculum';
import { ALL_CHALLENGES } from '@/config/challenges';
import { JS_FOUNDATIONS_BUNDLES } from '@/content/js-foundations/lessons';
import { JS_RUNTIME_BUNDLES } from '@/content/js-runtime/lessons';
import { JS_SYNTAX_BUNDLES } from '@/content/js-syntax/lessons';
import { JS_VARIABLES_BUNDLES } from '@/content/js-variables/lessons';
import { JS_TYPES_BUNDLES } from '@/content/js-types/primitives-conversion';
import { JS_OPS_BUNDLES } from '@/content/js-ops/lessons';
import { JS_FLOW_BUNDLES } from '@/content/js-flow/lessons';
import { JS_OBJECTS_BUNDLES } from '@/content/js-objects/lessons';
import { JS_ARRAYS_BUNDLES } from '@/content/js-arrays/lessons';
import { JS_FUNCTIONS_BUNDLES } from '@/content/js-functions/lessons';
import { JS_COLLECTIONS_BUNDLES } from '@/content/js-collections/lessons';
import { JS_OOP_BUNDLES } from '@/content/js-oop/lessons';
import { JS_MODULES_BUNDLES } from '@/content/js-modules/lessons';
import { JS_ITERATORS_BUNDLES } from '@/content/js-iterators/lessons';
import { JS_ERRORS_BUNDLES } from '@/content/js-errors/lessons';
import { JS_ASYNC_BUNDLES } from '@/content/js-async/lessons';
import { JS_DOM_BUNDLES } from '@/content/js-dom/lessons';
import { JS_NETWORK_BUNDLES } from '@/content/js-network/lessons';
import { JS_BUILTINS_BUNDLES } from '@/content/js-builtins/lessons';
import { JS_ENGINEERING_BUNDLES } from '@/content/js-engineering/lessons';
import { JS_INTERNALS_BUNDLES } from '@/content/js-internals/lessons';
import { generatePracticeSession } from '@/features/practice/lib/session-generator';
import type { TopicContentBundle } from '@/content/types';
import type { ChallengeTestCase } from '@/types/curriculum';

const STAGE_NEW_BUNDLES: TopicContentBundle[] = [
  ...JS_FOUNDATIONS_BUNDLES,
  ...JS_RUNTIME_BUNDLES,
  ...JS_SYNTAX_BUNDLES,
  ...JS_VARIABLES_BUNDLES,
  ...JS_TYPES_BUNDLES,
  ...JS_OPS_BUNDLES,
  ...JS_FLOW_BUNDLES,
  ...JS_OBJECTS_BUNDLES,
  ...JS_ARRAYS_BUNDLES,
  ...JS_FUNCTIONS_BUNDLES,
  ...JS_COLLECTIONS_BUNDLES,
  ...JS_OOP_BUNDLES,
  ...JS_MODULES_BUNDLES,
  ...JS_ITERATORS_BUNDLES,
  ...JS_ERRORS_BUNDLES,
  ...JS_ASYNC_BUNDLES,
  ...JS_DOM_BUNDLES,
  ...JS_NETWORK_BUNDLES,
  ...JS_BUILTINS_BUNDLES,
  ...JS_ENGINEERING_BUNDLES,
  ...JS_INTERNALS_BUNDLES,
];

async function runVmAssertions(
  userCode: string,
  testCases: ChallengeTestCase[],
  prelude = ''
): Promise<{ passed: boolean; failedDesc?: string }> {
  const assert = {
    ok(cond: unknown, msg?: string) {
      if (!cond) throw new Error(msg || 'Expected value to be truthy');
    },
    equal(actual: unknown, expected: unknown, msg?: string) {
      if (!Object.is(actual, expected)) {
        throw new Error(msg || `Expected ${JSON.stringify(expected)}, got ${JSON.stringify(actual)}`);
      }
    },
    notEqual(actual: unknown, expected: unknown, msg?: string) {
      if (Object.is(actual, expected)) {
        throw new Error(msg || `Did not expect ${JSON.stringify(expected)}`);
      }
    },
    deepEqual(actual: unknown, expected: unknown, msg?: string) {
      if (JSON.stringify(actual) !== JSON.stringify(expected)) {
        throw new Error(msg || `Expected ${JSON.stringify(expected)}, got ${JSON.stringify(actual)}`);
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
          if (!txt.includes(match)) throw new Error(`Expected rejection matching "${match}", got "${txt}"`);
        }
      }
      if (!rejected) throw new Error('Expected promise to reject');
    },
  };

  for (const tc of testCases) {
    try {
      const ctx = vm.createContext({
        assert,
        console: { log: () => {}, warn: () => {}, error: () => {} },
        setTimeout,
        clearTimeout,
        queueMicrotask,
        AbortController,
        Promise,
        AggregateError,
        URL,
        URLSearchParams,
        TextEncoder,
        TextDecoder,
      });
      const isAsync =
        /\bawait\b|\basync\b/.test(tc.assertionCode) ||
        /\bawait\b|\basync\b/.test(userCode);
      if (isAsync) {
        const execPromise = vm.runInContext(
          `${prelude}\n${userCode}\n;(async () => {\n${tc.assertionCode}\n})()`,
          ctx,
          { timeout: 1000 }
        ) as Promise<unknown>;
        await Promise.race([
          execPromise,
          new Promise((_, reject) =>
            setTimeout(() => reject(new Error('Async VM timeout exceeded')), 1500)
          ),
        ]);
      } else {
        vm.runInContext(`${prelude}\n${userCode}\n${tc.assertionCode}`, ctx, {
          timeout: 1000,
        });
      }
    } catch (err) {
      return {
        passed: false,
        failedDesc: `${tc.description}: ${err instanceof Error ? err.message : String(err)}`,
      };
    }
  }
  return { passed: true };
}

describe('Progressive Stages Curriculum Verification', () => {
  it('provides full documentation-quality guides and real references for every Stage 1-9 bundle', () => {
    expect(STAGE_NEW_BUNDLES.length).toBe(96);

    const seenTopicIds = new Set<string>();
    for (const bundle of STAGE_NEW_BUNDLES) {
      expect(seenTopicIds.has(bundle.topicId)).toBe(false);
      seenTopicIds.add(bundle.topicId);

      const topic = getTopicById(bundle.topicId);
      expect(topic).toBeDefined();

      const g = bundle.guide;
      expect(g.officialDefinition?.definition.length).toBeGreaterThan(30);
      expect(g.officialDefinition?.simpleExplanation.length).toBeGreaterThan(20);
      if (!g.story) {
        expect(g.keyTerms && g.keyTerms.length).toBeGreaterThanOrEqual(2);
      }
      expect(g.problemSolved.length).toBeGreaterThan(40);
      expect(g.understanding.length).toBeGreaterThanOrEqual(1);
      expect(g.howItWorks.length).toBeGreaterThanOrEqual(1);
      expect(g.practicalExamples.length).toBeGreaterThanOrEqual(1);
      expect(g.commonMistakes.length).toBeGreaterThanOrEqual(1);
      expect(g.thingsWorthRemembering.length).toBeGreaterThanOrEqual(2);
      expect(g.documentationLinks && g.documentationLinks.length).toBeGreaterThanOrEqual(1);

      expect(
        g.relatedTopicIds.every((relId) => getTopicById(relId) !== undefined),
        `Dead relatedTopicId in ${bundle.topicId}: ${JSON.stringify(g.relatedTopicIds)}`
      ).toBe(true);
      for (const ex of g.practicalExamples) {
        expect(() =>
          acorn.parse(ex.code, { ecmaVersion: 'latest', sourceType: 'module' })
        ).not.toThrow();
      }
    }
  });

  it('registers Stage 1-9 topics (124 exact) without breaking existing week-1 and week-2 topic counts', () => {
    const allTopics = getAllTopics();
    expect(allTopics.length).toBe(124); // 96 new + 19 week-1 + 9 week-2
    expect(allTopics.filter((t) => t.weekSlug === 'week-1').length).toBe(19);
    expect(allTopics.filter((t) => t.weekSlug === 'week-2').length).toBe(9);
    for (const topic of allTopics) {
      expect(
        (topic.prerequisites ?? []).every((preId) => getTopicById(preId) !== undefined),
        `Dead prerequisite in ${topic.id}: ${JSON.stringify(topic.prerequisites)}`
      ).toBe(true);
    }
  });

  it('validates practice questions, beginner adaptive sessions, and VM code solutions', async () => {
    const questionIds = new Set<string>();

    for (const bundle of STAGE_NEW_BUNDLES) {
      if (bundle.questions.length > 0) {
        expect(bundle.questions.length).toBeGreaterThanOrEqual(5);

        const session = generatePracticeSession(bundle, {
          targetDifficulty: 'beginner',
        });
        expect(session.questions.length).toBe(5);
      }

      for (const q of bundle.questions) {
        expect(questionIds.has(q.id)).toBe(false);
        questionIds.add(q.id);

        if (
          'codeSnippet' in q &&
          typeof q.codeSnippet === 'string' &&
          (q.type === 'predict-output' ||
            q.type === 'code' ||
            (q.type === 'find-bug' && q.mode === 'code-fix'))
        ) {
          expect(
            () => acorn.parse(q.codeSnippet!, { ecmaVersion: 'latest', sourceType: 'script' }),
            `Failed parsing snippet for ${q.id}`
          ).not.toThrow();
        }

        if (
          (q.type === 'code' || (q.type === 'find-bug' && q.mode === 'code-fix')) &&
          q.testCases &&
          q.testCases.length > 0
        ) {
          expect(q.referenceSolution).toBeDefined();
          const starter = q.starterCode ?? q.codeSnippet ?? '';
          const starterRun = await runVmAssertions(starter, q.testCases);
          expect(starterRun.passed).toBe(false);

          const solRun = await runVmAssertions(q.referenceSolution!, q.testCases);
          expect(solRun).toEqual({ passed: true });
        }
      }
    }
  }, 20000);

  it('verifies every code challenge (progressive + legacy Week 1/2) has full scaffolding, rejects starter stubs, and passes sample + hidden checks', async () => {
    const stageChallenges = ALL_CHALLENGES.filter((c) => c.id.startsWith('ch-js-'));
    expect(stageChallenges.length).toBe(18);

    const allCodeChallenges = ALL_CHALLENGES.filter((c) => c.kind === 'code');
    expect(allCodeChallenges.length).toBeGreaterThanOrEqual(37);

    for (const ch of allCodeChallenges) {
      const allChecks = [...(ch.testCases ?? []), ...(ch.hiddenTestCases ?? [])];
      expect(allChecks.length).toBeGreaterThanOrEqual(1);
      expect(ch.whyMatters?.length).toBeGreaterThan(20);
      expect(ch.requiredConcepts?.length).toBeGreaterThanOrEqual(2);
      expect(ch.beforeYouCode?.expectedTask.length).toBeGreaterThan(10);
      expect(ch.referenceSolution).toBeDefined();
      expect(ch.solutionExplanation?.length).toBeGreaterThanOrEqual(2);

      const starterRun = await runVmAssertions(ch.starterCode ?? '', allChecks, ch.preludeCode ?? '');
      expect(starterRun.passed, `Starter unexpectedly passed for ${ch.id}`).toBe(false);

      const solRun = await runVmAssertions(ch.referenceSolution!, allChecks, ch.preludeCode ?? '');
      expect(solRun, `Reference failed on ${ch.id}`).toEqual({ passed: true });
    }
  }, 20000);
});
