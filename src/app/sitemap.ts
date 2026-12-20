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

const SITE_LAST_UPDATED = '2026-12-20';
const LEGAL_LAST_UPDATED = '2026-12-07';

function latestDate(dates: string[], fallback: string): string {
  return dates.reduce(
    (max, current) => (current > max ? current : max),
    fallback
  );
}

export default function sitemap(): MetadataRoute.Sitemap {
  const allBlogPosts = getAllBlogPosts();
  const latestBlogDate = latestDate(
    allBlogPosts.map((p) => p.updatedAt),
    SITE_LAST_UPDATED
  );
  const allTopicDates = getAllTopics().map((t) => getTopicLastModified(t.id));
  const latestCurriculumDate = latestDate(allTopicDates, SITE_LAST_UPDATED);

  const staticMarketingAndLegal: MetadataRoute.Sitemap = [
    {
      url: canonicalUrl('/'),
      lastModified: SITE_LAST_UPDATED,
      changeFrequency: 'weekly',
      priority: 1,
    },
    {
      url: canonicalUrl('/javascript'),
      lastModified: latestCurriculumDate,
      changeFrequency: 'weekly',
      priority: 0.95,
    },
    {
      url: canonicalUrl('/blog'),
      lastModified: latestBlogDate,
      changeFrequency: 'weekly',
      priority: 0.9,
    },
    {
      url: canonicalUrl('/projects'),
      lastModified: LEGAL_LAST_UPDATED,
      changeFrequency: 'weekly',
      priority: 0.85,
    },
    {
      url: canonicalUrl('/daily'),
      lastModified: SITE_LAST_UPDATED,
      changeFrequency: 'daily',
      priority: 0.8,
    },
    {
      url: canonicalUrl('/feed'),
      lastModified: SITE_LAST_UPDATED,
      changeFrequency: 'weekly',
      priority: 0.8,
    },
    {
      url: canonicalUrl('/bug-lab'),
      lastModified: SITE_LAST_UPDATED,
      changeFrequency: 'weekly',
      priority: 0.8,
    },
    {
      url: canonicalUrl('/features'),
      lastModified: SITE_LAST_UPDATED,
      changeFrequency: 'weekly',
      priority: 0.75,
    },
    {
      url: canonicalUrl('/about'),
      lastModified: LEGAL_LAST_UPDATED,
      changeFrequency: 'monthly',
      priority: 0.65,
    },
    {
      url: canonicalUrl('/contact'),
      lastModified: LEGAL_LAST_UPDATED,
      changeFrequency: 'monthly',
      priority: 0.5,
    },
    {
      url: canonicalUrl('/privacy-policy'),
      lastModified: LEGAL_LAST_UPDATED,
      changeFrequency: 'monthly',
      priority: 0.4,
    },
    {
      url: canonicalUrl('/terms'),
      lastModified: LEGAL_LAST_UPDATED,
      changeFrequency: 'monthly',
      priority: 0.4,
    },
    {
      url: canonicalUrl('/cookie-policy'),
      lastModified: LEGAL_LAST_UPDATED,
      changeFrequency: 'monthly',
      priority: 0.4,
    },
    {
      url: canonicalUrl('/privacy-rights'),
      lastModified: LEGAL_LAST_UPDATED,
      changeFrequency: 'monthly',
      priority: 0.5,
    },
  ];

  const blogEntries: MetadataRoute.Sitemap = allBlogPosts.map((post) => ({
    url: canonicalUrl(`/blog/${post.slug}`),
    lastModified: post.updatedAt,
    changeFrequency: 'monthly',
    priority: 0.85,
  }));

  const stageHubEntries: MetadataRoute.Sitemap = WEEKS.map((stage) => {
    const stageDates = stage.modules.flatMap((m) =>
      m.topics.map((t) => getTopicLastModified(t.id))
    );
    return {
      url: canonicalUrl(getStageHref(stage.slug)),
      lastModified: latestDate(stageDates, latestCurriculumDate),
      changeFrequency: 'weekly',
      priority: 0.85,
    };
  });

  const groupHubEntries: MetadataRoute.Sitemap = WEEKS.flatMap((stage) =>
    stage.modules.map((group) => {
      const groupDates = group.topics.map((t) => getTopicLastModified(t.id));
      return {
        url: canonicalUrl(getGroupHref(group.id)),
        lastModified: latestDate(groupDates, latestCurriculumDate),
        changeFrequency: 'weekly' as const,
        priority: 0.85,
      };
    })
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
      lastModified: LEGAL_LAST_UPDATED,
      changeFrequency: 'weekly',
      priority: 0.75,
    })
  );

  return [
    ...staticMarketingAndLegal,
    ...blogEntries,
    ...stageHubEntries,
    ...groupHubEntries,
    ...topicEntries,
    ...projectEntries,
  ];
}
