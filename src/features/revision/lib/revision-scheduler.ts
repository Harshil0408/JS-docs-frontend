import { WEEK_1_CHALLENGES } from '@/config/challenges/week-1-challenges';
import type { TopicDefinition } from '@/types/curriculum';
import type { ChallengeAttempt, TopicProgressRecord } from '@/types/progress';

export interface RevisionCandidate {
  topic: TopicDefinition;
  reason: 'flagged' | 'recall_due' | 'reinforce_mastered';
  priorityScore: number;
  lastTouchedAt: string | null;
  revisionCount: number;
  recommendedChallengeId: string | null;
}

/**
 * Selects and orders topics for practical revision based purely on persisted learning records:
 * 1. Explicitly flagged topics (`needsRevision === true`) come first.
 * 2. Previously understood topics with older review/understood timestamps or unsolved challenges.
 */
export function getRevisionCandidates(params: {
  topics: TopicDefinition[];
  topicProgress: Record<string, TopicProgressRecord>;
  challengeAttempts: Record<string, ChallengeAttempt>;
  now?: Date;
}): RevisionCandidate[] {
  const { topics, topicProgress, challengeAttempts, now = new Date() } = params;
  const nowMs = now.getTime();
  const candidates: RevisionCandidate[] = [];

  for (const topic of topics) {
    const rec = topicProgress[topic.id];
    if (!rec) continue;

    const isFlagged = rec.needsRevision;
    const isUnderstood = rec.status === 'understood';
    if (!isFlagged && !isUnderstood) continue;

    const anchorIso = rec.lastReviewedAt ?? rec.understoodAt ?? rec.lastVisitedAt;
    const anchorMs = anchorIso ? Date.parse(anchorIso) : nowMs;
    const daysElapsed = Math.max(0, (nowMs - anchorMs) / (1000 * 60 * 60 * 24));

    const topicChallengeIds = topic.challengeIds;
    const unsolvedChallengeId =
      topicChallengeIds.find((id) => !challengeAttempts[id]?.solved) ??
      topicChallengeIds[0] ??
      null;

    let priorityScore = daysElapsed;
    let reason: RevisionCandidate['reason'] = 'reinforce_mastered';

    if (isFlagged) {
      priorityScore += 1000;
      reason = 'flagged';
    } else if (daysElapsed >= 3 || unsolvedChallengeId) {
      priorityScore += unsolvedChallengeId && !challengeAttempts[unsolvedChallengeId]?.solved ? 40 : 10;
      reason = 'recall_due';
    }

    candidates.push({
      topic,
      reason,
      priorityScore,
      lastTouchedAt: anchorIso ?? null,
      revisionCount: rec.revisionCount,
      recommendedChallengeId: unsolvedChallengeId,
    });
  }

  return candidates.sort((a, b) => b.priorityScore - a.priorityScore);
}

export function getChallengeDifficultyStats(
  challengeAttempts: Record<string, ChallengeAttempt>
): Record<'beginner' | 'intermediate' | 'advanced', { solved: number; total: number }> {
  const stats = {
    beginner: { solved: 0, total: 0 },
    intermediate: { solved: 0, total: 0 },
    advanced: { solved: 0, total: 0 },
  };

  for (const ch of WEEK_1_CHALLENGES) {
    stats[ch.difficulty].total += 1;
    if (challengeAttempts[ch.id]?.solved) {
      stats[ch.difficulty].solved += 1;
    }
  }

  return stats;
}
