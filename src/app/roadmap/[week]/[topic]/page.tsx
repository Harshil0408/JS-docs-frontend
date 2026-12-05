import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import {
  getAllTopics,
  getModuleForTopic,
  getTopicBySlugs,
} from '@/config/curriculum';
import { TopicWorkspace } from '@/components/layout/TopicWorkspace';

export function generateStaticParams() {
  return getAllTopics().map((topic) => ({
    week: topic.weekSlug,
    topic: topic.slug,
  }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ week: string; topic: string }>;
}): Promise<Metadata> {
  const { week, topic: topicSlug } = await params;
  const topic = getTopicBySlugs(week, topicSlug);
  if (!topic) {
    return { title: 'Topic Not Found — Frontend Mastery Lab' };
  }
  const mod = getModuleForTopic(topic.id);
  return {
    title: `${topic.title}${mod ? ` (${mod.code})` : ''} — Frontend Mastery Lab`,
    description: topic.internalMechanism,
  };
}

export default async function TopicPage({
  params,
}: {
  params: Promise<{ week: string; topic: string }>;
}) {
  const { week, topic: topicSlug } = await params;
  const topic = getTopicBySlugs(week, topicSlug);

  if (!topic) {
    notFound();
  }

  return <TopicWorkspace topic={topic} />;
}
