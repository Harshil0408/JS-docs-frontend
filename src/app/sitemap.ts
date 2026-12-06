import type { MetadataRoute } from 'next';
import { getAllTopics, getTopicHref } from '@/config/curriculum';
import { canonicalUrl } from '@/lib/seo/metadata';
import { getAllPublicProjectIds } from '@/server/services/project.service';

export default function sitemap(): MetadataRoute.Sitemap {
  const topicEntries: MetadataRoute.Sitemap = getAllTopics().map((topic) => ({
    url: canonicalUrl(getTopicHref(topic)),
    changeFrequency: 'weekly',
    priority: 0.8,
  }));

  const projectEntries: MetadataRoute.Sitemap = getAllPublicProjectIds().map(
    (id) => ({
      url: canonicalUrl(`/projects/${id}`),
      changeFrequency: 'weekly',
      priority: 0.75,
    })
  );

  return [
    {
      url: canonicalUrl('/'),
      changeFrequency: 'weekly',
      priority: 1,
    },
    {
      url: canonicalUrl('/projects'),
      changeFrequency: 'weekly',
      priority: 0.85,
    },
    ...topicEntries,
    ...projectEntries,
  ];
}
