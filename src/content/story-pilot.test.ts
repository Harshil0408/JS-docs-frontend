import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import vm from 'node:vm';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { getChallengesForTopic } from '@/config/challenges';
import { ALL_CONTENT_BUNDLES } from '@/content';
import { StoryLessonContentSchema } from '@/content/schemas';
import { buildChallengeWorkerScript } from '@/features/challenges/lib/challenge-evaluator';
import { closeAllDatabasesForTest } from '@/server/db/sqlite';
import { fileProgressRepository } from '@/server/repositories/file-progress.repository';
import {
  checkServerPracticeAnswer,
  completeServerPracticeSession,
  startServerPracticeSession,
} from '@/server/services/practice.service';

function runSnippetAndCaptureLogs(code: string): string {
  const logs: string[] = [];
  const sandbox = {
    console: {
      log: (...args: unknown[]) => {
        logs.push(
          args
            .map((a) =>
              typeof a === 'string'
                ? a
                : typeof a === 'object' && a !== null
                  ? JSON.stringify(a)
                  : String(a)
            )
            .join(' ')
        );
      },
    },
    Map,
    Set,
    Number,
    Array,
    Object,
  };
  vm.runInNewContext(`"use strict";\n${code}`, sandbox, { timeout: 1000 });
  return logs.join('\n');
}

function runChallengeHarness(
  code: string,
  challenge: ReturnType<typeof getChallengesForTopic>[number]
): { allPassed: boolean } {
  const script = buildChallengeWorkerScript(code, challenge, 'javascript');
  const fn = new Function(script);
  const res = fn() as { results: Array<{ passed: boolean }> };
  return {
    allPassed: res.results.length > 0 && res.results.every((r) => r.passed),
  };
}

describe('Pilot Lesson (Closures) — Schema, Live Output Execution, Practice Ladder & Engagement', () => {
  let tmpDir: string;

  beforeEach(async () => {
    tmpDir = await fs.mkdtemp(path.join(os.tmpdir(), 'fml-pilot-test-'));
    process.env.FML_DATA_DIR = tmpDir;
  });

  afterEach(async () => {
    closeAllDatabasesForTest();
    delete process.env.FML_DATA_DIR;
    await fs.rm(tmpDir, { recursive: true, force: true });
  });

  it('validates and executes every runnable code example across all upgraded Story lessons', () => {
    const storyBundles = ALL_CONTENT_BUNDLES.filter((b) => Boolean(b.guide.story));
    expect(storyBundles.length).toBeGreaterThanOrEqual(5);

    let totalExamplesVerified = 0;

    for (const bundle of storyBundles) {
      const story = bundle.guide.story!;
      const parsed = StoryLessonContentSchema.safeParse(story);
      expect(parsed.success, `Schema failed for ${bundle.topicId}`).toBe(true);

      const checks: Array<{ label: string; code: string; expected: string }> = [];

      if (story.whyItExists?.brokenWithoutIt) {
        checks.push({
          label: `${bundle.topicId}:whyItExists`,
          code: story.whyItExists.brokenWithoutIt.code,
          expected: story.whyItExists.brokenWithoutIt.output,
        });
      }
      if (story.syntaxAnatomy) {
        checks.push({
          label: `${bundle.topicId}:syntaxAnatomy`,
          code: story.syntaxAnatomy.example.code,
          expected: story.syntaxAnatomy.example.output,
        });
      }
      for (const step of story.progression ?? []) {
        checks.push({
          label: `${bundle.topicId}:progression:${step.id}`,
          code: step.example.code,
          expected: step.example.output,
        });
      }
      for (const edge of story.variationsAndEdgeCases ?? []) {
        checks.push({
          label: `${bundle.topicId}:edge:${edge.id}`,
          code: edge.example.code,
          expected: edge.example.output,
        });
      }
      for (const m of story.commonMistakes ?? []) {
        if (m.brokenOutput !== undefined) {
          checks.push({
            label: `${bundle.topicId}:mistake-broken:${m.id}`,
            code: m.brokenCode,
            expected: m.brokenOutput,
          });
        }
        if (m.fixedOutput !== undefined) {
          checks.push({
            label: `${bundle.topicId}:mistake-fixed:${m.id}`,
            code: m.fixedCode,
            expected: m.fixedOutput,
          });
        }
      }
      for (const rw of story.realWorldUsage ?? []) {
        checks.push({
          label: `${bundle.topicId}:realWorld:${rw.id}`,
          code: rw.example.code,
          expected: rw.example.output,
        });
      }

      for (const check of checks) {
        const actual = runSnippetAndCaptureLogs(check.code);
        expect(actual, `Output mismatch in ${check.label}`).toBe(check.expected);
        totalExamplesVerified += 1;
      }
    }

    expect(totalExamplesVerified).toBeGreaterThanOrEqual(30);
  });

  it('verifies all 4 Closures Practice Ladder challenges (Warm-up, Fix, Build, Stretch)', () => {
    const challenges = getChallengesForTopic('week-1/closures-lexical-env');
    expect(challenges.map((c) => c.ladderTier)).toEqual([
      'warm-up',
      'fix',
      'build',
      'stretch',
    ]);

    for (const ch of challenges) {
      expect(ch.starterCode).toBeTruthy();
      expect(ch.referenceSolution).toBeTruthy();
      expect(runChallengeHarness(ch.starterCode!, ch).allPassed).toBe(false);
      expect(runChallengeHarness(ch.referenceSolution!, ch).allPassed).toBe(
        true
      );
      if (ch.hiddenTestCases && ch.hiddenTestCases.length > 0) {
        const withHidden = {
          ...ch,
          testCases: [...(ch.testCases ?? []), ...ch.hiddenTestCases],
        };
        expect(
          runChallengeHarness(ch.referenceSolution!, withHidden).allPassed
        ).toBe(true);
      }
    }
  });

  it('grades fill-the-code & order-the-execution server-side and populates mistakesLog + questionReviewQueue', async () => {
    const started = await startServerPracticeSession({
      ownerId: 'usr_pilot',
      topicId: 'week-1/closures-lexical-env',
      preferredQuestionIds: [
        'q-c2-fill-counter',
        'q-c2-order-counter-lifecycle',
        'q-c2-predict-live-binding',
      ],
    });
    expect(started).not.toBeNull();

    // Correct fill-the-code
    const fillRes = await checkServerPracticeAnswer({
      ownerId: 'usr_pilot',
      sessionId: started!.sessionId,
      questionId: 'q-c2-fill-counter',
      blankAnswers: { '1': 'let', '2': 'return' },
    });
    expect(fillRes.ok).toBe(true);
    if (fillRes.ok) expect(fillRes.feedback.correct).toBe(true);

    // Wrong order-the-execution (should log mistake + queue review)
    const orderRes = await checkServerPracticeAnswer({
      ownerId: 'usr_pilot',
      sessionId: started!.sessionId,
      questionId: 'q-c2-order-counter-lifecycle',
      orderedIndices: [0, 1, 2, 3],
    });
    expect(orderRes.ok).toBe(true);
    if (orderRes.ok) {
      expect(orderRes.feedback.correct).toBe(false);
      expect(orderRes.feedback.correctOrder).toEqual([2, 1, 3, 0]);
    }

    const done = await completeServerPracticeSession({
      ownerId: 'usr_pilot',
      sessionId: started!.sessionId,
    });
    expect(done.ok).toBe(true);

    const saved = await fileProgressRepository.loadProgress('usr_pilot');
    expect(saved.topicProgress['week-1/closures-lexical-env']?.status).toBe(
      'practised'
    );
    expect(saved.questionReviewQueue['q-c2-order-counter-lifecycle']).toBeDefined();
    expect(
      saved.mistakesLog.some(
        (m) => m.questionId === 'q-c2-order-counter-lifecycle' && !m.resolvedAt
      )
    ).toBe(true);
  });
});
