import { describe, expect, it } from 'vitest';
import { ALL_CONTENT_BUNDLES } from '@/content';
import { WEEK_1_CONTENT_BUNDLES } from '@/content/week-1';
import {
  DEFAULT_QUESTION_DISTRIBUTION,
  evaluatePracticeSessionSummary,
  generatePracticeSession,
} from '@/features/practice/lib/session-generator';
import {
  createEmptyPracticeHistory,
  getSortedRecentIdsForTopic,
  recordPracticeSessionOutcome,
} from '@/features/practice/lib/practice-history-storage';

function createDeterministicRng(seed = 1234567): () => number {
  let state = seed >>> 0;
  return () => {
    state = (1664525 * state + 1013904223) >>> 0;
    return state / 0x100000000;
  };
}

describe('Practice Session Generator & Summary Scoring', () => {
  it('selects 5 unique balanced questions respecting distribution across all topics', () => {
    const rng = createDeterministicRng(42);

    for (const bundle of ALL_CONTENT_BUNDLES) {
      if (bundle.questions.length === 0) {
        continue;
      }

      const session = generatePracticeSession(bundle, {
        sessionSize: 5,
        distribution: bundle.questionDistribution ?? DEFAULT_QUESTION_DISTRIBUTION,
        rng,
      });

      expect(session.questions.length).toBe(5);
      const ids = new Set(session.questions.map((q) => q.id));
      expect(ids.size).toBe(5);

      if (bundle.questions.some((q) => q.difficulty !== 'beginner')) {
        const hasNonBeginner = session.questions.some(
          (q) => q.difficulty !== 'beginner'
        );
        expect(hasNonBeginner).toBe(true);
      }

      // Check distribution quotas on full 15+ question banks where quotas are customizable
      if (bundle.questions.length >= 10) {
        const dist = bundle.questionDistribution ?? DEFAULT_QUESTION_DISTRIBUTION;
        for (const [qType, expectedCount] of Object.entries(dist)) {
          const actualCount = session.questions.filter(
            (q) => q.type === qType
          ).length;
          expect(actualCount).toBe(expectedCount);
        }
      }
    }
  });

  it('avoids recently attempted questions when sufficient fresh alternatives exist', () => {
    const bundle = WEEK_1_CONTENT_BUNDLES[0]!;
    const rng = createDeterministicRng(99);

    const first = generatePracticeSession(bundle, { sessionSize: 5, rng });
    const firstIds = first.questions.map((q) => q.id);

    const second = generatePracticeSession(bundle, {
      sessionSize: 5,
      recentIds: firstIds,
      excludeIds: firstIds,
      rng,
    });

    const overlap = second.questions.filter((q) => firstIds.includes(q.id));
    expect(overlap.length).toBe(0);
  });

  it('tracks attempt history cleanly and scores practice sessions with weak-concept analytics', () => {
    const bundle = WEEK_1_CONTENT_BUNDLES[14]!; // closures-lexical-env
    const session = generatePracticeSession(bundle, {
      sessionSize: 5,
      rng: createDeterministicRng(7),
    });

    const responses: Record<
      string,
      { questionId: string; selectedOptionIndex?: number; correct: boolean }
    > = {};
    session.questions.forEach((q, idx) => {
      responses[q.id] = {
        questionId: q.id,
        selectedOptionIndex: 0,
        correct: idx < 3, // 3/5 correct = 60%
      };
    });

    const summary = evaluatePracticeSessionSummary(
      session,
      responses,
      142,
      bundle.guide.relatedTopicIds
    );

    expect(summary.score).toBe(3);
    expect(summary.totalQuestions).toBe(5);
    expect(summary.percentage).toBe(60);
    expect(summary.durationSeconds).toBe(142);
    expect(summary.missedQuestions.length).toBe(2);
    expect(summary.weakConcepts.length).toBeGreaterThanOrEqual(1);
    expect(summary.recommendedTopicIds.length).toBeGreaterThan(0);

    const initialHistory = createEmptyPracticeHistory();
    const nextHistory = recordPracticeSessionOutcome(initialHistory, {
      sessionId: session.sessionId,
      topicId: bundle.topicId,
      durationSeconds: 142,
      outcomes: session.questions.map((q, idx) => ({
        questionId: q.id,
        topicId: q.topicId,
        conceptTag: q.conceptTag,
        type: q.type,
        difficulty: q.difficulty,
        correct: idx < 3,
      })),
    });

    expect(nextHistory.sessions.length).toBe(1);
    expect(getSortedRecentIdsForTopic(nextHistory, bundle.topicId).length).toBe(5);
  });
});
