import { WEEK_1_CHALLENGES } from '@/config/challenges/week-1-challenges';
import type { ChallengeDifficulty, TopicDefinition } from '@/types/curriculum';
import type {
  ChallengeAttempt,
  PracticeQuestionAttempt,
  PracticeSessionSummary,
  RevisionScheduleEntry,
  TopicProgressRecord,
} from '@/types/progress';

export type RevisionReason =
  | 'flagged'
  | 'weak_practice'
  | 'recall_due'
  | 'unsolved_challenge'
  | 'mastered';

export interface RevisionCandidate {
  topic: TopicDefinition;
  reason: RevisionReason;
  priority: number;
  revisionCount: number;
  lastTouchedAt: string | null;
  missedConcepts: string[];
  missedQuestionIds: string[];
  lastPracticePct: number | null;
  intervalDays: number;
  nextDueAt: string | null;
  unsolvedChallengeIds: string[];
}

export const SPACED_INTERVAL_STEPS_DAYS = [1, 3, 7, 14] as const;

export function computeNextSpacedSchedule(
  topicId: string,
  prev: RevisionScheduleEntry | undefined,
  scorePct: number,
  failedConcepts: string[] = [],
  now: Date = new Date()
): RevisionScheduleEntry {
  const prevReps = prev?.repetitionCount ?? 0;
  let nextReps: number;
  let intervalDays: number;

  if (scorePct < 60) {
    // Missed core concepts -> reset to 1-day spaced interval
    nextReps = 0;
    intervalDays = 1;
  } else if (scorePct < 80) {
    // Partial mastery -> stabilize on short interval (1d -> 3d)
    nextReps = Math.max(1, prevReps);
    intervalDays = Math.min(3, prev?.intervalDays ?? 1);
  } else {
    // Strong score -> advance smoothly along 1d -> 3d -> 7d -> 14d
    nextReps = prevReps + 1;
    const stepIndex = Math.min(
      SPACED_INTERVAL_STEPS_DAYS.length - 1,
      Math.max(0, nextReps - 1)
    );
    intervalDays = SPACED_INTERVAL_STEPS_DAYS[stepIndex] ?? 14;
  }

  const nextDue = new Date(
    now.getTime() + intervalDays * 24 * 60 * 60 * 1000
  ).toISOString();

  return {
    topicId,
    intervalDays,
    repetitionCount: nextReps,
    lastReviewedAt: now.toISOString(),
    nextDueAt: nextDue,
    lastScorePct: scorePct,
    failedConcepts: Array.from(new Set(failedConcepts)),
  };
}

const MS_PER_DAY = 1000 * 60 * 60 * 24;

export function getRevisionCandidates(params: {
  topics: TopicDefinition[];
  topicProgress: Record<string, TopicProgressRecord>;
  challengeAttempts: Record<string, ChallengeAttempt>;
  practiceSessions?: PracticeSessionSummary[];
  questionHistory?: Record<string, PracticeQuestionAttempt>;
  revisionSchedule?: Record<string, RevisionScheduleEntry>;
  now?: Date;
}): RevisionCandidate[] {
  const {
    topics,
    topicProgress,
    challengeAttempts,
    practiceSessions = [],
    questionHistory = {},
    revisionSchedule = {},
    now = new Date(),
  } = params;

  const candidates: RevisionCandidate[] = [];

  for (const topic of topics) {
    const rec = topicProgress[topic.id];
    const schedule = revisionSchedule[topic.id];

    const topicSessions = practiceSessions.filter(
      (s) => s.topicId === topic.id
    );
    const latestSession = topicSessions[0] ?? null;
    const lastPracticePct = latestSession ? latestSession.percentage : null;

    const wrongQuestions = Object.values(questionHistory).filter(
      (q) => q.topicId === topic.id && !q.lastCorrect
    );
    const missedQuestionIds = wrongQuestions.map((q) => q.questionId);
    const missedConceptSet = new Set<string>([
      ...wrongQuestions.map((q) => q.conceptTag),
      ...(latestSession?.weakConcepts ?? []),
      ...(schedule?.failedConcepts ?? []),
    ]);

    const unsolvedChallengeIds = topic.challengeIds.filter(
      (cid) => !challengeAttempts[cid]?.solved
    );
    const hasStartedAnyChallenge = topic.challengeIds.some(
      (cid) => (challengeAttempts[cid]?.attempts ?? 0) > 0
    );

    const hasInteraction =
      Boolean(rec && rec.status !== 'not_started') ||
      topicSessions.length > 0 ||
      wrongQuestions.length > 0 ||
      hasStartedAnyChallenge;

    if (!hasInteraction) continue;

    const referenceTime =
      rec?.lastReviewedAt ??
      rec?.understoodAt ??
      rec?.lastVisitedAt ??
      latestSession?.completedAt ??
      null;
    const daysSinceTouch = referenceTime
      ? (now.getTime() - Date.parse(referenceTime)) / MS_PER_DAY
      : 0;

    const scheduleDue =
      schedule !== undefined && Date.parse(schedule.nextDueAt) <= now.getTime();
    const hasWeakPractice =
      wrongQuestions.length > 0 ||
      (lastPracticePct !== null && lastPracticePct < 75);

    let reason: RevisionReason = 'mastered';
    let priority = 20;

    if (rec?.needsRevision) {
      reason = 'flagged';
      priority = 100 + Math.min(20, wrongQuestions.length * 4);
    } else if (hasWeakPractice) {
      reason = 'weak_practice';
      priority = 85 + wrongQuestions.length * 3;
    } else if (
      scheduleDue ||
      (rec?.status === 'understood' && daysSinceTouch >= 3) ||
      (rec?.status === 'explored' && daysSinceTouch >= 5)
    ) {
      reason = 'recall_due';
      priority = 70 + Math.min(14, Math.floor(daysSinceTouch));
    } else if (
      hasStartedAnyChallenge &&
      unsolvedChallengeIds.length > 0
    ) {
      reason = 'unsolved_challenge';
      priority = 55;
    }

    candidates.push({
      topic,
      reason,
      priority,
      revisionCount: rec?.revisionCount ?? 0,
      lastTouchedAt: referenceTime,
      missedConcepts: Array.from(missedConceptSet),
      missedQuestionIds,
      lastPracticePct,
      intervalDays: schedule?.intervalDays ?? 1,
      nextDueAt: schedule?.nextDueAt ?? null,
      unsolvedChallengeIds,
    });
  }

  return candidates.sort((a, b) => {
    if (b.priority !== a.priority) return b.priority - a.priority;
    return (a.revisionCount ?? 0) - (b.revisionCount ?? 0);
  });
}

export function getChallengeDifficultyStats(
  challengeAttempts: Record<string, ChallengeAttempt>
): Record<ChallengeDifficulty, { total: number; solved: number }> {
  const summary: Record<ChallengeDifficulty, { total: number; solved: number }> = {
    beginner: { total: 0, solved: 0 },
    intermediate: { total: 0, solved: 0 },
    advanced: { total: 0, solved: 0 },
  };

  for (const ch of WEEK_1_CHALLENGES) {
    summary[ch.difficulty].total += 1;
    if (challengeAttempts[ch.id]?.solved) {
      summary[ch.difficulty].solved += 1;
    }
  }

  return summary;
}
