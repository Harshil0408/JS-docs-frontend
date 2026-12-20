import type { MetadataRoute } from 'next';
import {
  getAllTopics,
  getGroupHref,
  getStageHref,
  getTopicHref,
  WEEKS,
} from '@/config/curriculum';
import { getAllBlogPosts } from '@/content/blog/posts';
import { canonicalUrl } from '@/lib/seo/metadata';
import { getTopicLastModified } from '@/server/services/curriculum.service';
import { getAllPublicProjectIds } from '@/server/services/project.service';

const SITE_LAST_UPDATED = '2026-12-13';
const CURRICULUM_LAST_UPDATED = '2026-12-13';

export default function sitemap(): MetadataRoute.Sitemap {
  const staticMarketingAndLegal: MetadataRoute.Sitemap = [
    {
      url: canonicalUrl('/'),
      lastModified: SITE_LAST_UPDATED,
      changeFrequency: 'weekly',
      priority: 1,
    },
    {
      url: canonicalUrl('/javascript'),
      lastModified: CURRICULUM_LAST_UPDATED,
      changeFrequency: 'weekly',
      priority: 0.95,
    },
    {
      url: canonicalUrl('/blog'),
      lastModified: '2026-12-20',
      changeFrequency: 'weekly',
      priority: 0.9,
    },
    {
      url: canonicalUrl('/features'),
      lastModified: SITE_LAST_UPDATED,
      changeFrequency: 'weekly',
      priority: 0.85,
    },
    {
      url: canonicalUrl('/projects'),
      lastModified: '2026-12-07',
      changeFrequency: 'weekly',
      priority: 0.85,
    },
    {
      url: canonicalUrl('/about'),
      lastModified: '2026-12-07',
      changeFrequency: 'monthly',
      priority: 0.7,
    },
    {
      url: canonicalUrl('/contact'),
      lastModified: '2026-12-07',
      changeFrequency: 'monthly',
      priority: 0.5,
    },
    {
      url: canonicalUrl('/privacy-policy'),
      lastModified: '2026-12-07',
      changeFrequency: 'monthly',
      priority: 0.4,
    },
    {
      url: canonicalUrl('/terms'),
      lastModified: '2026-12-07',
      changeFrequency: 'monthly',
      priority: 0.4,
    },
    {
      url: canonicalUrl('/cookie-policy'),
      lastModified: '2026-12-07',
      changeFrequency: 'monthly',
      priority: 0.4,
    },
    {
      url: canonicalUrl('/privacy-rights'),
      lastModified: '2026-12-07',
      changeFrequency: 'monthly',
      priority: 0.5,
    },
  ];

  const stageHubEntries: MetadataRoute.Sitemap = WEEKS.map((stage) => ({
    url: canonicalUrl(getStageHref(stage.slug)),
    lastModified: CURRICULUM_LAST_UPDATED,
    changeFrequency: 'weekly',
    priority: 0.85,
  }));

  const groupHubEntries: MetadataRoute.Sitemap = WEEKS.flatMap((stage) =>
    stage.modules.map((group) => ({
      url: canonicalUrl(getGroupHref(group.id)),
      lastModified: CURRICULUM_LAST_UPDATED,
      changeFrequency: 'weekly' as const,
      priority: 0.85,
    }))
  );

  const topicEntries: MetadataRoute.Sitemap = getAllTopics().map((topic) => ({
    url: canonicalUrl(getTopicHref(topic)),
    lastModified: getTopicLastModified(topic.id),
    changeFrequency: 'weekly',
    priority: 0.8,
  }));

  const projectEntries: MetadataRoute.Sitemap = getAllPublicProjectIds().map(
    (id) => ({
      url: canonicalUrl(`/projects/${id}`),
      lastModified: '2026-12-07',
      changeFrequency: 'weekly',
      priority: 0.75,
    })
  );

  const blogEntries: MetadataRoute.Sitemap = getAllBlogPosts().map((post) => ({
    url: canonicalUrl(`/blog/${post.slug}`),
    lastModified: post.updatedAt,
    changeFrequency: 'monthly',
    priority: 0.85,
  }));

  return [
    ...staticMarketingAndLegal,
    ...blogEntries,
    ...stageHubEntries,
    ...groupHubEntries,
    ...topicEntries,
    ...projectEntries,
  ];
}
