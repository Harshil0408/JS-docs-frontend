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

  it('rejects malformed backup JSON on import', () => {
    const result = useLearningStore.getState().importStateJson('{"version": 99}');
    expect(result.ok).toBe(false);
  });
});
