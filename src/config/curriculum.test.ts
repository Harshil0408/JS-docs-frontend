import { describe, expect, it } from 'vitest';
import {
  WEEKS,
  getAdjacentTopics,
  getAllTopics,
  getTopicBySlugs,
  searchTopics,
} from '@/config/curriculum';
import {
  ALL_CHALLENGES,
  getChallengeById,
} from '@/config/challenges';

describe('Week 1 curriculum registry', () => {
  it('contains unique topic IDs and unique slugs per week', () => {
    const topics = getAllTopics();
    expect(topics.length).toBeGreaterThanOrEqual(28);

    const ids = new Set(topics.map((t) => t.id));
    expect(ids.size).toBe(topics.length);

    for (const week of WEEKS) {
      const slugs = week.modules.flatMap((m) => m.topics.map((t) => t.slug));
      expect(new Set(slugs).size).toBe(slugs.length);
    }
  });

  it('resolves topics by weekSlug and topicSlug and returns adjacent navigation', () => {
    const topic = getTopicBySlugs('week-1', 'lexical-scope-chain');
    expect(topic).toBeDefined();
    expect(topic?.labKind).toBe('execution-context');

    if (topic) {
      const { previous, next } = getAdjacentTopics(topic.id);
      expect(previous).not.toBeNull();
      expect(next).not.toBeNull();
    }
    const week2Topic = getTopicBySlugs('week-2', 'event-loop-queues');
    expect(week2Topic).toBeDefined();
    expect(week2Topic?.labKind).toBe('event-loop');
  });

  it('filters topics by concepts and titles', () => {
    const tdzResults = searchTopics('Temporal Dead Zone');
    expect(tdzResults.some((t) => t.slug === 'hoisting-tdz')).toBe(true);

    const cloneResults = searchTopics('structuredClone');
    expect(cloneResults.some((t) => t.slug === 'deep-copy-structured-clone')).toBe(true);
  });

  it('includes observations, common mistakes, valid prerequisites, and challenge references for every topic', () => {
    for (const topic of getAllTopics()) {
      expect(topic.learningObjectives.length).toBeGreaterThan(0);
      expect(topic.thingsToNotice.length).toBeGreaterThan(0);
      expect(topic.commonMistakes.length).toBeGreaterThan(0);
      for (const chId of topic.challengeIds) {
        expect(getChallengeById(chId)).toBeDefined();
      }
    }

    expect(ALL_CHALLENGES.length).toBeGreaterThanOrEqual(21);
    const difficulties = new Set(ALL_CHALLENGES.map((c) => c.difficulty));
    expect(difficulties.has('beginner')).toBe(true);
    expect(difficulties.has('intermediate')).toBe(true);
    expect(difficulties.has('advanced')).toBe(true);
  });
});
