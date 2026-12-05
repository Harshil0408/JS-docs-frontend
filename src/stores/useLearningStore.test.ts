import { beforeEach, describe, expect, it } from 'vitest';
import { useLearningStore } from '@/stores/useLearningStore';

describe('useLearningStore', () => {
  beforeEach(async () => {
    await useLearningStore.getState().resetProgress();
  });

  it('marks visited topics as explored and tracks lastVisitedTopicId', () => {
    useLearningStore.getState().visitTopic('week-1/execution-contexts');
    const state = useLearningStore.getState();

    expect(state.lastVisitedTopicId).toBe('week-1/execution-contexts');
    expect(state.topicProgress['week-1/execution-contexts']?.status).toBe('explored');
    expect(state.activeDays.length).toBe(1);
  });

  it('toggles understood status, bookmark, and revision flags accurately', () => {
    const store = useLearningStore.getState();
    store.toggleUnderstood('week-1/hoisting-tdz');
    expect(useLearningStore.getState().topicProgress['week-1/hoisting-tdz']?.status).toBe(
      'understood'
    );

    store.toggleBookmark('week-1/hoisting-tdz');
    expect(useLearningStore.getState().topicProgress['week-1/hoisting-tdz']?.bookmarked).toBe(
      true
    );

    store.toggleNeedsRevision('week-1/hoisting-tdz');
    expect(
      useLearningStore.getState().topicProgress['week-1/hoisting-tdz']?.needsRevision
    ).toBe(true);

    store.recordRevisionPass('week-1/hoisting-tdz');
    const updated = useLearningStore.getState().topicProgress['week-1/hoisting-tdz'];
    expect(updated?.needsRevision).toBe(false);
    expect(updated?.revisionCount).toBe(1);
  });

  it('rejects malformed backup JSON on import and migrates valid v1 backup cleanly to v2', () => {
    const badResult = useLearningStore.getState().importStateJson('{"version": 99}');
    expect(badResult.ok).toBe(false);

    const v1Payload = JSON.stringify({
      version: 1,
      topicProgress: {},
      challengeAttempts: {},
      activeDays: ['2026-12-01'],
      lastVisitedTopicId: 'week-1/call-stack',
      preferences: { fontSize: 14, showLineNumbers: true, autoPlaySpeedMs: 700 },
    });
    const okResult = useLearningStore.getState().importStateJson(v1Payload);
    expect(okResult.ok).toBe(true);
    const state = useLearningStore.getState();
    expect(state.version).toBe(2);
    expect(state.lastVisitedTopicId).toBe('week-1/call-stack');
    expect(state.preferences.fontSize).toBe(14);
  });

  it('records practice sessions, spaced schedules, and real-world builds', () => {
    const store = useLearningStore.getState();
    store.recordPracticeSession({
      sessionId: 's-1',
      topicId: 'week-1/closures-lexical-env',
      durationSeconds: 120,
      outcomes: [
        {
          questionId: 'cl-q1',
          topicId: 'week-1/closures-lexical-env',
          conceptTag: 'closure-definition',
          type: 'mcq',
          difficulty: 'beginner',
          correct: false,
        },
        {
          questionId: 'cl-q8',
          topicId: 'week-1/closures-lexical-env',
          conceptTag: 'two-counters-isolated',
          type: 'predict-output',
          difficulty: 'beginner',
          correct: true,
        },
      ],
    });
    store.recordRealWorldAttempt('rw-closure-state-store', true, 'function createStore() {}');

    const state = useLearningStore.getState();
    expect(state.practiceSessions.length).toBe(1);
    expect(state.practiceSessions[0]?.percentage).toBe(50);
    expect(state.revisionSchedule['week-1/closures-lexical-env']?.intervalDays).toBe(1);
    expect(state.realWorldProgress['rw-closure-state-store']?.solved).toBe(true);
  });
});
