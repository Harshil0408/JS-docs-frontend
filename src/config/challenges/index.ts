import { JS_FOUNDATION_CHALLENGES } from '@/config/challenges/js-foundation-challenges';
import { JS_CORE_CHALLENGES } from '@/config/challenges/js-core-challenges';
import { WEEK_1_CHALLENGES } from '@/config/challenges/week-1-challenges';
import { WEEK_2_CHALLENGES } from '@/config/challenges/week-2-challenges';
import type { ChallengeDefinition } from '@/types/curriculum';

export const ALL_CHALLENGES: ChallengeDefinition[] = [
  ...JS_FOUNDATION_CHALLENGES,
  ...JS_CORE_CHALLENGES,
  ...WEEK_1_CHALLENGES,
  ...WEEK_2_CHALLENGES,
];

export function getChallengeById(id: string): ChallengeDefinition | undefined {
  return ALL_CHALLENGES.find((c) => c.id === id);
}

export function getChallengesForTopic(topicId: string): ChallengeDefinition[] {
  return ALL_CHALLENGES.filter((c) => c.topicId === topicId);
}
