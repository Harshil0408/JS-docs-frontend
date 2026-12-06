import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { hashPasswordServer, verifyPasswordServer } from '@/server/services/auth.service';
import { fileProgressRepository } from '@/server/repositories/file-progress.repository';
import {
  getPublicSidebarNav,
  getPublicTopicPagePayload,
  getServerTopicContentBundle,
} from '@/server/services/curriculum.service';
import {
  checkServerPracticeAnswer,
  completeServerPracticeSession,
  sanitizePracticeQuestionForClient,
  startServerPracticeSession,
} from '@/server/services/practice.service';

async function collectTsFiles(dir: string): Promise<string[]> {
  const entries = await fs.readdir(dir, { withFileTypes: true });
  const results: string[] = [];
  for (const entry of entries) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...(await collectTsFiles(full)));
    } else if (entry.name.endsWith('.ts') || entry.name.endsWith('.tsx')) {
      results.push(full);
    }
  }
  return results;
}

describe('Server-Only Services, Sanitization & Architecture Boundaries', () => {
  let tmpDir: string;

  beforeEach(async () => {
    tmpDir = await fs.mkdtemp(path.join(os.tmpdir(), 'fml-server-test-'));
    process.env.FML_DATA_DIR = tmpDir;
  });

  afterEach(async () => {
    delete process.env.FML_DATA_DIR;
    await fs.rm(tmpDir, { recursive: true, force: true });
  });

  it('hashes and verifies passwords with timing-safe scrypt comparison', () => {
    const hash = hashPasswordServer('hunter2-pass', 'fixed-salt');
    expect(verifyPasswordServer('hunter2-pass', 'fixed-salt', hash)).toBe(true);
    expect(verifyPasswordServer('wrong-pass', 'fixed-salt', hash)).toBe(false);
  });

  it('strips answer keys and explanations before sending practice questions to clients', () => {
    const bundle = getServerTopicContentBundle('week-1/execution-contexts')!;
    for (const q of bundle.questions) {
      const sanitized = sanitizePracticeQuestionForClient(q) as unknown as Record<
        string,
        unknown
      >;
      expect('correctOptionIndex' in sanitized).toBe(false);
      expect('optionExplanations' in sanitized).toBe(false);
      expect('explanation' in sanitized).toBe(false);
      expect('executionSequence' in sanitized).toBe(false);
    }
  });

  it('evaluates practice sessions strictly server-side and rejects cross-user access', async () => {
    const started = await startServerPracticeSession({
      ownerId: 'usr_alice',
      topicId: 'week-1/execution-contexts',
    });
    expect(started).not.toBeNull();
    expect(started!.questions.length).toBe(5);

    const firstOptQ = started!.questions.find(
      (q) =>
        q.type === 'mcq' ||
        q.type === 'scenario' ||
        q.type === 'predict-output'
    )!;
    const rawBundle = getServerTopicContentBundle('week-1/execution-contexts')!;
    const rawQ = rawBundle.questions.find((q) => q.id === firstOptQ.id)!;
    const rightIdx =
      'correctOptionIndex' in rawQ ? rawQ.correctOptionIndex : 0;

    // Cross-user check must be forbidden (403)
    const forbidden = await checkServerPracticeAnswer({
      ownerId: 'usr_eve',
      sessionId: started!.sessionId,
      questionId: firstOptQ.id,
      selectedOptionIndex: rightIdx,
    });
    expect(forbidden.ok).toBe(false);
    if (!forbidden.ok) {
      expect(forbidden.status).toBe(403);
    }

    // Valid user grading unlocks feedback + updates score cleanly
    const graded = await checkServerPracticeAnswer({
      ownerId: 'usr_alice',
      sessionId: started!.sessionId,
      questionId: firstOptQ.id,
      selectedOptionIndex: rightIdx,
    });
    expect(graded.ok).toBe(true);
    if (graded.ok) {
      expect(graded.feedback.correct).toBe(true);
      expect(graded.feedback.explanation.length).toBeGreaterThan(10);
    }

    const done = await completeServerPracticeSession({
      ownerId: 'usr_alice',
      sessionId: started!.sessionId,
    });
    expect(done.ok).toBe(true);

    const saved = await fileProgressRepository.loadProgress('usr_alice');
    expect(saved.practiceSessions.length).toBe(1);
    expect(saved.questionHistory[firstOptQ.id]?.lastCorrect).toBe(true);
  });

  it('keeps public sidebar nav slim and topic payloads free of practice answer keys', () => {
    const nav = getPublicSidebarNav();
    expect(nav.totalTopics).toBe(28);
    expect(nav.modules.length).toBe(5);
    expect(nav.weeks.length).toBe(2);

    const sampleTopic = nav.modules[0]!.topics[0]!;
    expect('shortProblem' in sampleTopic).toBe(false);
    expect('internalMechanism' in sampleTopic).toBe(false);

    const payload = getPublicTopicPagePayload('week-1', 'closures-lexical-env');
    expect(payload).not.toBeNull();
    expect(payload!.practiceBankMeta.totalQuestions).toBeGreaterThanOrEqual(16);
    expect('questions' in (payload as unknown as Record<string, unknown>)).toBe(false);
  });

  it('enforces server-only boundary: no Client Component imports from @/server/', async () => {
    const srcRoot = path.join(process.cwd(), 'src');
    const files = await collectTsFiles(srcRoot);
    const violations: string[] = [];

    for (const file of files) {
      const content = await fs.readFile(file, 'utf8');
      const trimmed = content.trimStart();
      const isClientComponent =
        trimmed.startsWith("'use client';") ||
        trimmed.startsWith('"use client";');
      if (!isClientComponent) continue;

      if (content.includes('@/server/')) {
        violations.push(path.relative(process.cwd(), file));
      }
    }

    expect(violations).toEqual([]);
  });
});
