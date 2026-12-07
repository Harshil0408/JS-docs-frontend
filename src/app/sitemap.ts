import type { MetadataRoute } from 'next';
import { getAllTopics, getTopicHref } from '@/config/curriculum';
import { canonicalUrl } from '@/lib/seo/metadata';
import { getAllPublicProjectIds } from '@/server/services/project.service';

export default function sitemap(): MetadataRoute.Sitemap {
  const staticMarketingAndLegal: MetadataRoute.Sitemap = [
    { url: canonicalUrl('/'), changeFrequency: 'weekly', priority: 1 },
    { url: canonicalUrl('/features'), changeFrequency: 'weekly', priority: 0.9 },
    { url: canonicalUrl('/projects'), changeFrequency: 'weekly', priority: 0.85 },
    { url: canonicalUrl('/about'), changeFrequency: 'monthly', priority: 0.7 },
    { url: canonicalUrl('/contact'), changeFrequency: 'monthly', priority: 0.6 },
    { url: canonicalUrl('/privacy-policy'), changeFrequency: 'monthly', priority: 0.5 },
    { url: canonicalUrl('/terms'), changeFrequency: 'monthly', priority: 0.5 },
    { url: canonicalUrl('/cookie-policy'), changeFrequency: 'monthly', priority: 0.5 },
    { url: canonicalUrl('/privacy-rights'), changeFrequency: 'monthly', priority: 0.6 },
  ];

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

  return [...staticMarketingAndLegal, ...topicEntries, ...projectEntries];
}
