import { getChallengeById } from '@/config/challenges';
import type { PracticeQuestionType } from '@/content/types';
import { DEFAULT_QUESTION_DISTRIBUTION } from '@/features/practice/lib/session-generator';
import {
  RevisionDrillClient,
  type RevisionQueueItemPayload,
} from '@/features/revision/components/RevisionDrillClient';
import { getServerTopicContentBundle } from '@/server/services/curriculum.service';
import { getRevisionPageDataForSession } from '@/server/services/progress.service';
import type { ChallengeDefinition } from '@/types/curriculum';

export async function RevisionStreamView() {
  const { candidates } = await getRevisionPageDataForSession();

  const items: RevisionQueueItemPayload[] = candidates.map((c) => {
    const bundle = getServerTopicContentBundle(c.topic.id);
    const challenges = c.topic.challengeIds
      .map((id) => getChallengeById(id))
      .filter((ch): ch is ChallengeDefinition => Boolean(ch));

    return {
      topicId: c.topic.id,
      topicTitle: c.topic.title,
      topicHref: c.topicHref,
      moduleCode: c.moduleCode,
      difficulty: c.topic.difficulty ?? 'beginner',
      shortProblem: c.topic.shortProblem,
      internalMechanism: c.topic.internalMechanism,
      reason: c.reason,
      missedQuestionIds: c.missedQuestionIds,
      missedConcepts: c.missedConcepts,
      nextDueAt: c.nextDueAt,
      intervalDays: c.intervalDays,
      lastPracticePct: c.lastPracticePct,
      challenges,
      practiceBankMeta: {
        totalQuestions: bundle?.questions.length ?? 0,
        distribution: bundle?.questionDistribution ?? {
          ...(DEFAULT_QUESTION_DISTRIBUTION as Record<
            PracticeQuestionType,
            number
          >),
        },
      },
    };
  });

  return <RevisionDrillClient candidates={items} />;
}
