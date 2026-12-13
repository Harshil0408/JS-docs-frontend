import { notFound, permanentRedirect } from 'next/navigation';
import { getTopicBySlugs, getTopicHref } from '@/config/curriculum';

interface LegacyTopicPageProps {
  params: Promise<{ week: string; topic: string }>;
}

export default async function LegacyRoadmapTopicRedirect({
  params,
}: LegacyTopicPageProps) {
  const { week, topic: topicSlug } = await params;
  const topic = getTopicBySlugs(week, topicSlug);
  if (!topic) {
    notFound();
  }
  permanentRedirect(getTopicHref(topic));
}
