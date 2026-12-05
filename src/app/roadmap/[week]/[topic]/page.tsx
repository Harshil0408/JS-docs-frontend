import { notFound } from 'next/navigation';
import { TopicWorkspace } from '@/components/layout/TopicWorkspace';
import { getAllTopics, getTopicBySlugs } from '@/config/curriculum';

export function generateStaticParams() {
  return getAllTopics().map((topic) => ({
    week: topic.weekSlug,
    topic: topic.slug,
  }));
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
