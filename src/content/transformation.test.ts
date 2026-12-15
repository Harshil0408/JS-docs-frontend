import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { STAGE_CAPSTONES } from '@/config/challenges/stage-capstones';
import { getAllTopics } from '@/config/curriculum';
import { ALL_CONTENT_BUNDLES } from '@/content';
import { StoryLessonContentSchema } from '@/content/schemas';
import { buildChallengeWorkerScript } from '@/features/challenges/lib/challenge-evaluator';
import { resolveStoryLesson } from '@/lib/content/guide-to-story';
import { closeAllDatabasesForTest } from '@/server/db/sqlite';
import { fileProgressRepository } from '@/server/repositories/file-progress.repository';
import { hashPasswordServer, verifyPasswordServer } from '@/server/services/auth.service';
import {
  requestPasswordResetForEmail,
  resetPasswordWithToken,
} from '@/server/services/auth-tokens.service';

async function runCapstoneHarness(
  code: string,
  challenge: (typeof STAGE_CAPSTONES)[number]
): Promise<boolean> {
  const script = buildChallengeWorkerScript(code, challenge, 'javascript');
  const fn = new Function(script);
  const res = (await fn()) as { results: Array<{ passed: boolean }> };
  return res.results.length > 0 && res.results.every((r) => r.passed);
}

describe('Complete Transformation Verification — 124 Lessons, 9 Stage Capstones & Auth Recovery', () => {
  let tmpDir: string;

  beforeEach(async () => {
    tmpDir = await fs.mkdtemp(path.join(os.tmpdir(), 'fml-transform-test-'));
    process.env.FML_DATA_DIR = tmpDir;
  });

  afterEach(async () => {
    closeAllDatabasesForTest();
    delete process.env.FML_DATA_DIR;
    await fs.rm(tmpDir, { recursive: true, force: true });
  });

  it('ensures every single one of the 124 lessons has quiz questions and resolves to valid StoryLessonContent', () => {
    const allTopics = getAllTopics();
    expect(allTopics.length).toBe(124);

    const bundleMap = new Map(ALL_CONTENT_BUNDLES.map((b) => [b.topicId, b]));
    const emptyQuizTopics: string[] = [];

    for (const topic of allTopics) {
      const bundle = bundleMap.get(topic.id);
      expect(bundle, `Missing bundle for ${topic.id}`).toBeDefined();
      if ((bundle?.questions.length ?? 0) === 0) {
        emptyQuizTopics.push(topic.id);
      }
      const story = resolveStoryLesson(bundle!.guide, topic.labKind);
      const parsed = StoryLessonContentSchema.safeParse(story);
      expect(parsed.success, `Story adapter invalid for ${topic.id}`).toBe(true);
    }

    expect(emptyQuizTopics).toEqual([]);
  });

  it('verifies all 9 Stage-End Capstones reject starter stubs and pass reference solutions', async () => {
    const stageNumbers = [1, 2, 3, 4, 5, 6, 7, 8, 9];
    for (const n of stageNumbers) {
      const cap = STAGE_CAPSTONES[n];
      expect(cap, `Missing capstone for stage ${n}`).toBeDefined();
      expect(await runCapstoneHarness(cap!.starterCode!, cap!)).toBe(false);
      expect(await runCapstoneHarness(cap!.referenceSolution!, cap!)).toBe(true);
    }
  });

  it('issues one-time hashed password reset tokens, updates scrypt hash, revokes sessions, and blocks replay', async () => {
    await fileProgressRepository.saveProfiles([
      {
        id: 'usr_reset_1',
        username: 'reset_tester',
        email: 'reset@example.com',
        displayName: 'Reset Tester',
        salt: 'old_salt',
        passwordHash: hashPasswordServer('oldpass123', 'old_salt'),
        authProvider: 'credentials',
        avatarUrl: null,
        createdAt: new Date().toISOString(),
      },
    ]);

    await fileProgressRepository.createSessionRecord({
      tokenHash: 'sess_before_reset',
      userId: 'usr_reset_1',
      expiresAtMs: Date.now() + 60_000,
    });

    const req = await requestPasswordResetForEmail('reset@example.com');
    expect(req.ok).toBe(true);
    expect(req.devPreviewUrl).toContain('/reset-password?token=');

    const token = new URL(req.devPreviewUrl!).searchParams.get('token')!;
    const reset = await resetPasswordWithToken({
      token,
      newPassword: 'newSecurePassword99',
    });
    expect(reset.ok).toBe(true);

    // Password updated & old session revoked
    const updated = (await fileProgressRepository.loadProfiles()).find(
      (p) => p.id === 'usr_reset_1'
    )!;
    expect(
      verifyPasswordServer('newSecurePassword99', updated.salt, updated.passwordHash)
    ).toBe(true);
    expect(await fileProgressRepository.isSessionRevoked('sess_before_reset')).toBe(
      true
    );

    // Token replay must fail
    const replay = await resetPasswordWithToken({
      token,
      newPassword: 'anotherPassword',
    });
    expect(replay.ok).toBe(false);
  });
});
