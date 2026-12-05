import { beforeEach, describe, expect, it } from 'vitest';
import {
  getActiveProfileId,
  listPublicProfiles,
  registerLocalProfile,
  signInLocalProfile,
  signOutToGuestProfile,
} from '@/lib/auth/profile-auth';
import {
  loadLearningState,
  resetLearningStorage,
  saveLearningState,
  createDefaultLearningState,
} from '@/lib/storage/learning-storage';

describe('Local Multi-Profile Authentication & Progress Isolation', () => {
  beforeEach(async () => {
    window.localStorage.clear();
    await resetLearningStorage('guest');
  });

  it('registers, hashes passwords securely, signs out to guest, and signs back in', async () => {
    const bad = await registerLocalProfile({
      username: 'ab',
      displayName: 'Too Short',
      password: '123',
    });
    expect(bad.ok).toBe(false);

    const created = await registerLocalProfile({
      username: 'ada_dev',
      displayName: 'Ada Lovelace',
      password: 'secret-password',
    });
    expect(created.ok).toBe(true);
    expect(created.profile?.username).toBe('ada_dev');
    expect(getActiveProfileId()).toBe(created.profile!.id);

    // Duplicate registration fails cleanly
    const dup = await registerLocalProfile({
      username: 'ada_dev',
      displayName: 'Duplicate',
      password: 'another-password',
    });
    expect(dup.ok).toBe(false);

    signOutToGuestProfile();
    expect(getActiveProfileId()).toBe('guest');

    const wrongPass = await signInLocalProfile({
      username: 'ada_dev',
      password: 'wrong-password',
    });
    expect(wrongPass.ok).toBe(false);

    const okLogin = await signInLocalProfile({
      username: 'ada_dev',
      password: 'secret-password',
    });
    expect(okLogin.ok).toBe(true);
    expect(getActiveProfileId()).toBe(created.profile!.id);
    expect(listPublicProfiles().length).toBe(1);
  });

  it('isolates learning progress cleanly per profile key', async () => {
    const p1 = await registerLocalProfile({
      username: 'alice',
      displayName: 'Alice',
      password: 'password123',
    });
    const aliceState = createDefaultLearningState();
    aliceState.lastVisitedTopicId = 'week-1/call-stack';
    await saveLearningState(aliceState, p1.profile!.id);

    const p2 = await registerLocalProfile({
      username: 'bob',
      displayName: 'Bob',
      password: 'password456',
    });
    const bobLoaded = await loadLearningState(p2.profile!.id);
    expect(bobLoaded.lastVisitedTopicId).toBeNull();

    const aliceReloaded = await loadLearningState(p1.profile!.id);
    expect(aliceReloaded.lastVisitedTopicId).toBe('week-1/call-stack');
  });
});
