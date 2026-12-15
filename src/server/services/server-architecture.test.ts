import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { checkDatabaseHealth, closeAllDatabasesForTest } from '@/server/db/sqlite';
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
    closeAllDatabasesForTest();
    delete process.env.FML_DATA_DIR;
    await fs.rm(tmpDir, { recursive: true, force: true });
  });

  it('initializes SQLite relational schema and supports DB-backed session revocation', async () => {
    const health = checkDatabaseHealth();
    expect(health.ok).toBe(true);
    expect(health.engine).toBe('sqlite');
    expect(health.tables).toEqual(
      expect.arrayContaining([
        'users',
        'oauth_accounts',
        'user_sessions',
        'learning_progress',
        'practice_sessions',
        'privacy_records',
        'deletion_audit_receipts',
        'public_inquiries',
        'rate_limit_hits',
      ])
    );

    await fileProgressRepository.createSessionRecord({
      tokenHash: 'tok_hash_abc',
      userId: 'usr_demo',
      expiresAtMs: Date.now() + 60_000,
    });
    expect(await fileProgressRepository.isSessionRevoked('tok_hash_abc')).toBe(false);
    await fileProgressRepository.revokeSessionByHash('tok_hash_abc');
    expect(await fileProgressRepository.isSessionRevoked('tok_hash_abc')).toBe(true);
  });

  it('persists email-based profiles and links/removes Google & GitHub OAuth accounts', async () => {
    const profile = {
      id: 'usr_email_01',
      username: 'ada_dev',
      email: 'ada@example.com',
      displayName: 'Ada Lovelace',
      salt: 'salt123',
      passwordHash: hashPasswordServer('secret123', 'salt123'),
      authProvider: 'credentials' as const,
      avatarUrl: null,
      createdAt: new Date().toISOString(),
    };

    await fileProgressRepository.saveProfiles([profile]);
    const loaded = (await fileProgressRepository.loadProfiles()).find(
      (p) => p.id === 'usr_email_01'
    );
    expect(loaded?.email).toBe('ada@example.com');
    expect(loaded?.authProvider).toBe('credentials');

    await fileProgressRepository.linkOAuthAccount({
      provider: 'github',
      providerAccountId: 'gh_42',
      userId: 'usr_email_01',
      email: 'ada@example.com',
    });
    expect(
      await fileProgressRepository.findUserIdByOAuthAccount('github', 'gh_42')
    ).toBe('usr_email_01');

    await fileProgressRepository.deleteOAuthAccountsForUser('usr_email_01');
    expect(
      await fileProgressRepository.findUserIdByOAuthAccount('github', 'gh_42')
    ).toBeNull();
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
    const expectedAnswerText =
      'options' in rawQ &&
      Array.isArray(rawQ.options) &&
      'correctOptionIndex' in rawQ &&
      typeof rawQ.correctOptionIndex === 'number'
        ? rawQ.options[rawQ.correctOptionIndex]
        : '';
    const rightIdx =
      'options' in firstOptQ && Array.isArray(firstOptQ.options)
        ? firstOptQ.options.indexOf(expectedAnswerText)
        : 0;
    expect(rightIdx).toBeGreaterThanOrEqual(0);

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
    expect(nav.totalTopics).toBe(124);
    expect(nav.modules.length).toBe(21);
    expect(nav.weeks.length).toBe(9);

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
  }, 15000);
});
