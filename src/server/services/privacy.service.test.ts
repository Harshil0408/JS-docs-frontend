import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { closeAllDatabasesForTest } from '@/server/db/sqlite';
import { checkSlidingRateLimit, clearRateLimitBucketsForTest } from '@/server/lib/rate-limit';
import { fileProgressRepository } from '@/server/repositories/file-progress.repository';
import { registerServerProfile } from '@/server/services/auth.service';
import {
  submitPrivacyRequestForAuthenticatedUser,
  submitPublicInquiry,
  updateConsentPreferenceForOwner,
} from '@/server/services/privacy.service';

describe('DPDP-oriented privacy, consent, erasure & security controls', () => {
  let tmpDir: string;

  beforeEach(async () => {
    tmpDir = await fs.mkdtemp(path.join(os.tmpdir(), 'fml-privacy-test-'));
    process.env.FML_DATA_DIR = tmpDir;
    clearRateLimitBucketsForTest();
  });

  afterEach(async () => {
    closeAllDatabasesForTest();
    delete process.env.FML_DATA_DIR;
    await fs.rm(tmpDir, { recursive: true, force: true });
  });

  it('rejects unauthenticated privacy request submissions cleanly', async () => {
    const res = await submitPrivacyRequestForAuthenticatedUser({
      ownerId: '',
      isAuthenticated: false,
      type: 'access',
      subject: 'My data summary',
      details: 'Should be blocked when unauthenticated',
    });
    expect(res.ok).toBe(false);
    if (!res.ok) {
      expect(res.status).toBe(401);
    }
  });

  it('records unbundled optional consent and supports instant withdrawal', async () => {
    const ownerId = 'usr_consent_tester';
    const initial = await fileProgressRepository.loadPrivacyRecord(ownerId);
    expect(Object.keys(initial.consents)).toEqual([]);

    const granted = await updateConsentPreferenceForOwner({
      ownerId,
      purpose: 'optional_product_updates',
      granted: true,
    });
    expect(granted.consents.optional_product_updates?.granted).toBe(true);
    expect(granted.consents.optional_curriculum_research).toBeUndefined();

    const withdrawn = await updateConsentPreferenceForOwner({
      ownerId,
      purpose: 'optional_product_updates',
      granted: false,
    });
    expect(withdrawn.consents.optional_product_updates?.granted).toBe(false);
    expect(
      withdrawn.requests.some((r) => r.type === 'consent_withdrawal')
    ).toBe(true);
  });

  it('applies display-name corrections and records grievances only for matching authenticated user', async () => {
    const salt = 'fixed-salt';
    await fileProgressRepository.saveProfiles([
      {
        id: 'usr_alice_1',
        username: 'alice',
        displayName: 'Alice A',
        salt,
        passwordHash: 'deadbeef',
        createdAt: new Date().toISOString(),
      },
      {
        id: 'usr_bob_2',
        username: 'bob',
        displayName: 'Bob B',
        salt,
        passwordHash: 'deadbeef',
        createdAt: new Date().toISOString(),
      },
    ]);

    const corrected = await submitPrivacyRequestForAuthenticatedUser({
      ownerId: 'usr_alice_1',
      isAuthenticated: true,
      type: 'correction',
      subject: 'Update display name',
      details: 'Use full display name',
      correctedDisplayName: 'Alice Lovelace',
    });

    expect(corrected.ok).toBe(true);
    if (corrected.ok) {
      expect(corrected.entry.status).toBe('completed');
      expect(corrected.updatedProfile?.displayName).toBe('Alice Lovelace');
    }

    const profilesAfter = await fileProgressRepository.loadProfiles();
    expect(profilesAfter.find((p) => p.id === 'usr_alice_1')?.displayName).toBe(
      'Alice Lovelace'
    );
    expect(profilesAfter.find((p) => p.id === 'usr_bob_2')?.displayName).toBe(
      'Bob B'
    );

    const grievance = await submitPrivacyRequestForAuthenticatedUser({
      ownerId: 'usr_alice_1',
      isAuthenticated: true,
      type: 'grievance',
      subject: 'Delay question',
      details: 'Checking response acknowledgement',
    });
    expect(grievance.ok).toBe(true);
    if (grievance.ok) {
      expect(grievance.entry.status).toBe('acknowledged');
    }

    const bobPrivacy = await fileProgressRepository.loadPrivacyRecord('usr_bob_2');
    expect(bobPrivacy.requests.length).toBe(0);
  });

  it('removes progress, quiz sessions, and privacy files during owner deletion without harming other users', async () => {
    const userA = 'usr_delete_me';
    const userB = 'usr_keep_me';

    await fileProgressRepository.saveProfiles([
      {
        id: userA,
        username: 'deluser',
        displayName: 'Delete Me',
        salt: 's',
        passwordHash: 'h',
        createdAt: new Date().toISOString(),
      },
      {
        id: userB,
        username: 'keepuser',
        displayName: 'Keep Me',
        salt: 's',
        passwordHash: 'h',
        createdAt: new Date().toISOString(),
      },
    ]);

    await fileProgressRepository.saveProgress(userA, {
      ...(await fileProgressRepository.loadProgress(userA)),
      lastVisitedTopicId: 'week-1/closures-lexical-env',
    });
    await fileProgressRepository.saveProgress(userB, {
      ...(await fileProgressRepository.loadProgress(userB)),
      lastVisitedTopicId: 'week-2/event-loop-queues',
    });

    await fileProgressRepository.savePracticeSession({
      sessionId: 'sess_a1',
      ownerId: userA,
      topicId: 'week-1/closures-lexical-env',
      createdAtMs: Date.now(),
      questionIds: ['q1'],
      checkedByQuestionId: {},
      completed: false,
    });
    await fileProgressRepository.savePracticeSession({
      sessionId: 'sess_b1',
      ownerId: userB,
      topicId: 'week-2/event-loop-queues',
      createdAtMs: Date.now(),
      questionIds: ['q2'],
      checkedByQuestionId: {},
      completed: true,
    });

    const removedSessions = await fileProgressRepository.deletePracticeSessionsForOwner(
      userA
    );
    await fileProgressRepository.deleteProgress(userA);
    await fileProgressRepository.deletePrivacyRecord(userA);
    await fileProgressRepository.saveProfiles(
      (await fileProgressRepository.loadProfiles()).filter((p) => p.id !== userA)
    );

    expect(removedSessions).toBe(1);
    expect(await fileProgressRepository.loadPracticeSession('sess_a1')).toBeNull();
    expect(
      await fileProgressRepository.loadPracticeSession('sess_b1')
    ).not.toBeNull();

    const remainingProfiles = await fileProgressRepository.loadProfiles();
    expect(remainingProfiles.map((p) => p.id)).toEqual([userB]);
  });

  it('rejects registration when adultConfirmed is explicitly false', async () => {
    const res = await registerServerProfile({
      username: 'minor_user',
      displayName: 'Minor',
      password: 'password123',
      adultConfirmed: false,
    });
    expect(res.ok).toBe(false);
    expect(res.error).toContain('18');
  });

  it('persists public inquiries and enforces sliding-window rate limits', async () => {
    const inquiry = await submitPublicInquiry({
      category: 'privacy',
      replyHandle: '',
      subject: 'Question on retention',
      message: 'How long are quiz session records kept on the server?',
      noticeAcknowledged: true,
    });
    expect(inquiry.id.startsWith('inq_')).toBe(true);
    expect(inquiry.status).toBe('acknowledged');

    expect(checkSlidingRateLimit('test:key', 2, 60_000).allowed).toBe(true);
    expect(checkSlidingRateLimit('test:key', 2, 60_000).allowed).toBe(true);
    const blocked = checkSlidingRateLimit('test:key', 2, 60_000);
    expect(blocked.allowed).toBe(false);
    expect(blocked.retryAfterSeconds).toBeGreaterThan(0);
  });
});
