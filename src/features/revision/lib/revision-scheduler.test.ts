import { describe, expect, it } from 'vitest';
import { getAllTopics } from '@/config/curriculum';
import {
  computeNextSpacedSchedule,
  getChallengeDifficultyStats,
  getRevisionCandidates,
} from '@/features/revision/lib/revision-scheduler';

describe('Revision Scheduler & Difficulty Stats', () => {
  it('prioritizes explicitly flagged topics before older mastered topics', () => {
    const topics = getAllTopics();
    const first = topics[0]!;
    const second = topics[1]!;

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
    expect(candidates[0]!.topic.id).toBe(second.id);
    expect(candidates[0]!.reason).toBe('flagged');
    expect(candidates[1]!.topic.id).toBe(first.id);
    expect(candidates[1]!.reason).toBe('recall_due');
  });

  it('surfaces weak practice performance and missed question concepts cleanly', () => {
    const topics = getAllTopics();
    const t0 = topics[0]!;
    const candidates = getRevisionCandidates({
      topics,
      now: new Date('2026-12-04T12:00:00Z'),
      topicProgress: {},
      challengeAttempts: {},
      practiceSessions: [
        {
          sessionId: 'ps-1',
          topicId: t0.id,
          completedAt: '2026-12-04T10:00:00Z',
          durationSeconds: 90,
          score: 2,
          totalQuestions: 5,
          percentage: 40,
          questionIds: ['ec-q1', 'ec-q2', 'ec-q8', 'ec-q12', 'ec-q15'],
          missedQuestionIds: ['ec-q1', 'ec-q2', 'ec-q8'],
          weakConcepts: ['global-execution-context', 'local-isolation'],
          accuracyByType: { mcq: { correct: 1, total: 2 } },
        },
      ],
      questionHistory: {
        'ec-q1': {
          questionId: 'ec-q1',
          topicId: t0.id,
          conceptTag: 'global-execution-context',
          type: 'mcq',
          difficulty: 'beginner',
          attempts: 1,
          correctCount: 0,
          lastCorrect: false,
          lastAttemptedAt: '2026-12-04T10:00:00Z',
        },
      },
    });

    expect(candidates[0]!.reason).toBe('weak_practice');
    expect(candidates[0]!.missedQuestionIds).toContain('ec-q1');
    expect(candidates[0]!.missedConcepts).toContain('global-execution-context');
  });

  it('advances spaced repetition intervals 1d -> 3d -> 7d -> 14d on strong passes and resets on low score', () => {
    const topicId = 'week-1/execution-contexts';
    const day0 = new Date('2026-12-01T00:00:00Z');
    const s1 = computeNextSpacedSchedule(topicId, undefined, 100, [], day0);
    expect(s1.intervalDays).toBe(1);
    const s2 = computeNextSpacedSchedule(topicId, s1, 100, [], day0);
    expect(s2.intervalDays).toBe(3);
    const s3 = computeNextSpacedSchedule(topicId, s2, 90, [], day0);
    expect(s3.intervalDays).toBe(7);
    const s4 = computeNextSpacedSchedule(topicId, s3, 85, [], day0);
    expect(s4.intervalDays).toBe(14);

    // Low score drops interval back down to 1d
    const dropped = computeNextSpacedSchedule(topicId, s4, 40, ['tdz'], day0);
    expect(dropped.intervalDays).toBe(1);
    expect(dropped.failedConcepts).toEqual(['tdz']);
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
