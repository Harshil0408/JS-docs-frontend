import * as acorn from 'acorn';
import vm from 'node:vm';
import { describe, expect, it } from 'vitest';
import { getAllTopics } from '@/config/curriculum';
import { WEEK_2_CONTENT_BUNDLES } from '@/content/week-2';
import { getTopicContentBundle } from '@/content';

function parseSnippet(code: string, sourceType: 'module' | 'script' = 'module'): boolean {
  try {
    acorn.parse(code, { ecmaVersion: 'latest', sourceType });
    return true;
  } catch {
    return false;
  }
}

async function runSnippetInVm(code: string): Promise<string[]> {
  const logs: string[] = [];
  const formatVal = (v: unknown): string => {
    if (v === null) return 'null';
    if (v === undefined) return 'undefined';
    if (typeof v === 'object') {
      try {
        return JSON.stringify(v);
      } catch {
        return String(v);
      }
    }
    return String(v);
  };

  const sandbox: Record<string, unknown> = {
    console: {
      log: (...args: unknown[]) => logs.push(args.map(formatVal).join(' ')),
    },
    setTimeout,
    clearTimeout,
    queueMicrotask,
    AbortController,
    Promise,
    AggregateError,
    Math,
    Object,
    Array,
    Map,
    Set,
    Error,
    TypeError,
    JSON,
  };
  vm.createContext(sandbox);
  vm.runInContext(code, sandbox, { timeout: 500 });
  await new Promise((resolve) => setTimeout(resolve, 65));
  return logs;
}

describe('Week 2 deep guides & practice banks', () => {
  it('provides a complete bundle for every Week 2 curriculum topic', () => {
    const week2Topics = getAllTopics().filter((t) => t.weekSlug === 'week-2');
    expect(week2Topics.length).toBe(9);
    expect(WEEK_2_CONTENT_BUNDLES.length).toBe(9);

    for (const topic of week2Topics) {
      const bundle = getTopicContentBundle(topic.id);
      expect(bundle).toBeDefined();
      expect(bundle?.topicId).toBe(topic.id);
    }
  });

  it('includes natural section headings and all 12 learning guide sections per topic', () => {
    for (const bundle of WEEK_2_CONTENT_BUNDLES) {
      const g = bundle.guide;
      expect(g.sectionHeadings?.intro?.length).toBeGreaterThan(8);
      expect(g.sectionHeadings?.internals?.length).toBeGreaterThan(8);
      expect(g.sectionHeadings?.fitTitle?.length).toBeGreaterThan(8);
      expect(g.sectionHeadings?.avoidTitle?.length).toBeGreaterThan(8);

      expect(g.problemSolved.length).toBeGreaterThan(30);
      expect(g.understanding.length).toBeGreaterThanOrEqual(2);
      expect(g.howItWorks.length).toBeGreaterThanOrEqual(2);
      expect(g.practicalExamples.length).toBeGreaterThanOrEqual(2);
      expect(g.stepByStepExecution).toBeDefined();
      expect(g.stepByStepExecution!.steps.length).toBeGreaterThanOrEqual(2);
      expect(g.visualExplanation).toBeDefined();
      expect(g.visualExplanation!.diagram.length).toBeGreaterThan(10);
      expect(g.realWorldUseCases).toBeDefined();
      expect(g.realWorldUseCases!.length).toBeGreaterThanOrEqual(2);
      expect(g.commonMistakes.length).toBeGreaterThanOrEqual(2);
      expect(g.whenToUse).toBeDefined();
      expect(g.whenToUse!.length).toBeGreaterThanOrEqual(2);
      expect(g.whenToAvoid).toBeDefined();
      expect(g.whenToAvoid!.length).toBeGreaterThanOrEqual(2);
      expect(g.thingsWorthRemembering.length).toBeGreaterThanOrEqual(2);
      expect(g.furtherExperimentation).toBeDefined();
      expect(g.furtherExperimentation!.length).toBeGreaterThanOrEqual(1);
    }
  });

  it('has valid JS syntax across guide examples, traces, and question code snippets', () => {
    for (const bundle of WEEK_2_CONTENT_BUNDLES) {
      for (const ex of bundle.guide.practicalExamples) {
        expect(parseSnippet(ex.code)).toBe(true);
      }
      if (bundle.guide.stepByStepExecution) {
        expect(parseSnippet(bundle.guide.stepByStepExecution.codeSnippet)).toBe(
          true
        );
      }

      for (const q of bundle.questions) {
        if ('codeSnippet' in q && typeof q.codeSnippet === 'string') {
          expect(parseSnippet(q.codeSnippet, 'script')).toBe(true);
        }
        if ('starterCode' in q && typeof q.starterCode === 'string') {
          expect(parseSnippet(q.starterCode, 'script')).toBe(true);
        }
      }
    }
  });

  it('contains 16 valid, uniquely-IDed questions across formats and difficulties per topic', () => {
    const seenIds = new Set<string>();

    for (const bundle of WEEK_2_CONTENT_BUNDLES) {
      expect(bundle.questions.length).toBe(16);

      const types = new Set(bundle.questions.map((q) => q.type));
      expect(types.has('mcq')).toBe(true);
      expect(types.has('scenario')).toBe(true);
      expect(types.has('predict-output')).toBe(true);
      expect(types.has('find-bug')).toBe(true);
      expect(types.has('code')).toBe(true);

      const diffs = new Set(bundle.questions.map((q) => q.difficulty));
      expect(diffs.has('beginner')).toBe(true);
      expect(diffs.has('intermediate')).toBe(true);
      expect(diffs.has('advanced')).toBe(true);

      for (const q of bundle.questions) {
        expect(seenIds.has(q.id)).toBe(false);
        seenIds.add(q.id);
        expect(q.explanation.length).toBeGreaterThan(10);
      }
    }
    expect(seenIds.size).toBe(144);
  });

  it('produces valid console output for every Week 2 predict-output snippet', async () => {
    for (const bundle of WEEK_2_CONTENT_BUNDLES) {
      for (const q of bundle.questions) {
        if (q.type !== 'predict-output') continue;
        const logs = await runSnippetInVm(q.codeSnippet);
        expect(logs.length).toBeGreaterThan(0);
        const expected = q.options[q.correctOptionIndex] ?? '';
        const normalizedSingle = logs.join(' ').trim();
        const normalizedPipe = logs.join(' | ').trim();
        const normalizedArrow = logs.join(' -> ').trim();
        const normalizedThen = logs.join(' then ').trim();
        const matchesAnyFormat =
          normalizedSingle === expected ||
          normalizedPipe === expected ||
          normalizedArrow === expected ||
          normalizedThen === expected ||
          expected.includes(normalizedPipe) ||
          expected.includes(normalizedSingle);
        expect(
          matchesAnyFormat,
          `${q.id}: logs="${normalizedPipe}" vs expected="${expected}"`
        ).toBe(true);
      }
    }
  });
});
