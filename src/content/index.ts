import type { TopicContentBundle } from '@/content/types';
import { WEEK_1_CONTENT_BUNDLES } from '@/content/week-1';
import { WEEK_2_CONTENT_BUNDLES } from '@/content/week-2';

export const ALL_CONTENT_BUNDLES: TopicContentBundle[] = [
  ...WEEK_1_CONTENT_BUNDLES,
  ...WEEK_2_CONTENT_BUNDLES,
];

const bundleByTopicId = new Map<string, TopicContentBundle>(
  ALL_CONTENT_BUNDLES.map((bundle) => [bundle.topicId, bundle])
);

export function getTopicContentBundle(
  topicId: string
): TopicContentBundle | undefined {
  return bundleByTopicId.get(topicId);
}
