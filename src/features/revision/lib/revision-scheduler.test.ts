import { describe, expect, it } from 'vitest';
import { getAllTopics } from '@/config/curriculum';
import {
  getChallengeDifficultyStats,
  getRevisionCandidates,
} from '@/features/revision/lib/revision-scheduler';

describe('Revision Scheduler & Difficulty Stats', () => {
  it('prioritizes explicitly flagged topics before older mastered topics', () => {
    const topics = getAllTopics();
    const first = topics[0];
    const second = topics[1];

    const candidates = getRevisionCandidates({
      topics,
      now: new Date('2026-12-04T12:00:00Z'),
      topicProgress: {
        [first.id]: {
          topicId: first.id,
          status: 'understood',
          bookmarked: false,
          needsRevision: false,
          exploredAt: '2026-11-20T12:00:00Z',
          understoodAt: '2026-11-20T12:00:00Z',
          lastVisitedAt: '2026-11-20T12:00:00Z',
          lastReviewedAt: null,
          revisionCount: 0,
        },
        [second.id]: {
          topicId: second.id,
          status: 'explored',
          bookmarked: false,
          needsRevision: true,
          exploredAt: '2026-12-04T10:00:00Z',
          understoodAt: null,
          lastVisitedAt: '2026-12-04T10:00:00Z',
          lastReviewedAt: null,
          revisionCount: 0,
        },
      },
      challengeAttempts: {},
    });

    expect(candidates.length).toBe(2);
    expect(candidates[0].topic.id).toBe(second.id);
    expect(candidates[0].reason).toBe('flagged');
    expect(candidates[1].topic.id).toBe(first.id);
    expect(candidates[1].reason).toBe('recall_due');
  });

  it('computes real challenge difficulty totals and solved counts', () => {
    const stats = getChallengeDifficultyStats({
      'ch-a-hoist-predict': {
        challengeId: 'ch-a-hoist-predict',
        topicId: 'week-1/hoisting-tdz',
        solved: true,
        attempts: 1,
        hintsRevealed: 0,
        solvedAt: '2026-12-04T12:00:00Z',
      },
    });

    expect(stats.beginner.total).toBeGreaterThan(0);
    expect(stats.beginner.solved).toBe(1);
    expect(stats.intermediate.total).toBeGreaterThan(0);
    expect(stats.intermediate.solved).toBe(0);
    expect(stats.advanced.total).toBeGreaterThan(0);
  });
});
