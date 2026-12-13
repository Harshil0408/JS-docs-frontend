import * as acorn from 'acorn';
import vm from 'node:vm';
import { describe, expect, it } from 'vitest';
import { getAllTopics, getTopicById } from '@/config/curriculum';
import { getTopicContentBundle, WEEK_1_CONTENT_BUNDLES } from '@/content/week-1';

describe('Week 1 Modular Content & Deep Guides', () => {
  it('provides a complete 12-section DeepTopicGuide for every Week 1 topic', () => {
    const topics = getAllTopics().filter((t) => t.weekSlug === 'week-1');
    expect(WEEK_1_CONTENT_BUNDLES.length).toBe(topics.length);

    for (const topic of topics) {
      const bundle = getTopicContentBundle(topic.id);
      expect(bundle).toBeDefined();
      const guide = bundle!.guide;

      expect(guide.problemSolved.length).toBeGreaterThan(40);
      expect(guide.understanding.length).toBeGreaterThanOrEqual(2);
      expect(guide.howItWorks.length).toBeGreaterThanOrEqual(1);
      expect(guide.practicalExamples.length).toBeGreaterThanOrEqual(1);
      expect(guide.stepByStepExecution).toBeDefined();
      expect(guide.stepByStepExecution!.steps.length).toBeGreaterThanOrEqual(2);
      expect(guide.visualExplanation).toBeDefined();
      expect(guide.visualExplanation!.diagram.length).toBeGreaterThan(10);
      expect(guide.realWorldUseCases).toBeDefined();
      expect(guide.realWorldUseCases!.length).toBeGreaterThanOrEqual(1);
      expect(guide.commonMistakes.length).toBeGreaterThanOrEqual(1);
      expect(guide.whenToUse).toBeDefined();
      expect(guide.whenToUse!.length).toBeGreaterThanOrEqual(1);
      expect(guide.whenToAvoid).toBeDefined();
      expect(guide.whenToAvoid!.length).toBeGreaterThanOrEqual(1);
      expect(guide.thingsWorthRemembering.length).toBeGreaterThanOrEqual(2);
      expect(guide.furtherExperimentation).toBeDefined();
      expect(guide.furtherExperimentation!.length).toBeGreaterThanOrEqual(1);

      for (const relId of guide.relatedTopicIds) {
        expect(getTopicById(relId)).toBeDefined();
      }
    }
  });

  it('contains syntactically valid JavaScript in all practical examples and step traces', () => {
    for (const bundle of WEEK_1_CONTENT_BUNDLES) {
      for (const ex of bundle.guide.practicalExamples) {
        expect(() =>
          acorn.parse(ex.code, { ecmaVersion: 'latest', sourceType: 'module' })
        ).not.toThrow();
      }
      if (bundle.guide.stepByStepExecution) {
        expect(() =>
          acorn.parse(bundle.guide.stepByStepExecution!.codeSnippet, {
            ecmaVersion: 'latest',
            sourceType: 'module',
          })
        ).not.toThrow();
      }
    }
  });

  it('provides 15+ unique verified practice questions across difficulties and formats per topic', () => {
    const globalIds = new Set<string>();

    for (const bundle of WEEK_1_CONTENT_BUNDLES) {
      expect(bundle.questions.length).toBeGreaterThanOrEqual(15);

      const difficulties = new Set(bundle.questions.map((q) => q.difficulty));
      expect(difficulties.has('beginner')).toBe(true);
      expect(difficulties.has('intermediate')).toBe(true);
      expect(difficulties.has('advanced')).toBe(true);

      const types = new Set(bundle.questions.map((q) => q.type));
      expect(types.has('mcq')).toBe(true);
      expect(types.has('predict-output')).toBe(true);
      expect(types.has('find-bug')).toBe(true);
      expect(types.has('code')).toBe(true);

      for (const q of bundle.questions) {
        expect(q.topicId).toBe(bundle.topicId);
        expect(globalIds.has(q.id)).toBe(false);
        globalIds.add(q.id);
        expect(q.explanation.length).toBeGreaterThan(20);
        expect(q.hints.length).toBeGreaterThanOrEqual(1);

        if (
          q.type === 'mcq' ||
          q.type === 'scenario' ||
          q.type === 'predict-output'
        ) {
          expect(q.options.length).toBe(4);
          expect(q.optionExplanations.length).toBe(4);
          expect(q.correctOptionIndex).toBeGreaterThanOrEqual(0);
          expect(q.correctOptionIndex).toBeLessThanOrEqual(3);
        }

        if (q.type === 'predict-output') {
          expect(() =>
            acorn.parse(q.codeSnippet, { ecmaVersion: 'latest', sourceType: 'script' })
          ).not.toThrow();

          // Verify predict-output runs cleanly in an isolated VM context without uncaught errors
          const logs: string[] = [];
          const ctx = vm.createContext({
            console: {
              log: (...args: unknown[]) => logs.push(args.map(String).join(' ')),
            },
            structuredClone,
            Date,
            RegExp,
            Set,
            Map,
            WeakMap,
            WeakSet,
            Array,
            Object,
            Number,
            Math,
            JSON,
            parseInt,
            Error,
            TypeError,
            ReferenceError,
          });
          expect(() => vm.runInContext(q.codeSnippet, ctx)).not.toThrow();
          expect(logs.length).toBeGreaterThanOrEqual(1);
        }

        if (q.type === 'code' || (q.type === 'find-bug' && q.mode === 'code-fix')) {
          expect((q.starterCode ?? '').length).toBeGreaterThan(10);
          expect((q.testCases ?? []).length).toBeGreaterThanOrEqual(2);
          for (const tc of q.testCases ?? []) {
            expect(() =>
              acorn.parse(tc.assertionCode, { ecmaVersion: 'latest', sourceType: 'script' })
            ).not.toThrow();
          }
        }
      }
    }
  });
});
