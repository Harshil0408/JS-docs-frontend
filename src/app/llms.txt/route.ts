import {
  getAllTopics,
  getGroupHref,
  getStageHref,
  getTopicHref,
  WEEKS,
} from '@/config/curriculum';
import { getAllBlogPosts } from '@/content/blog/posts';
import { canonicalUrl, SITE_NAME } from '@/lib/seo/metadata';

export const dynamic = 'force-static';

export function GET() {
  const totalTopics = getAllTopics().length;

  const lines: string[] = [
    `# ${SITE_NAME}`,
    '',
    `> Interactive JavaScript engineering documentation (${WEEKS.length} stages, ${totalTopics} lessons) with live runnable code examples, runtime visualizers, and automated practice.`,
    '',
    '## Primary Hubs',
    `- [Home](${canonicalUrl('/')})`,
    `- [JavaScript Documentation Hub](${canonicalUrl('/javascript')}): Complete index of all ${WEEKS.length} stages and ${totalTopics} lessons.`,
    `- [JavaScript Engineering Blog](${canonicalUrl('/blog')}): Deep-dive guides, comparisons, and FAQs for top JavaScript concepts.`,
    `- [Real-World Utility Builds](${canonicalUrl('/projects')}): 11 worker-tested JavaScript engineering utilities.`,
    `- [Sitemap](${canonicalUrl('/sitemap.xml')})`,
    '',
    '## JavaScript Engineering Blog',
    ...getAllBlogPosts().map(
      (post) =>
        `- [${post.title}](${canonicalUrl(`/blog/${post.slug}`)}): ${post.directAnswer}`
    ),
    '',
    '## JavaScript Stages & Concept Groups',
  ];

  for (const stage of WEEKS) {
    lines.push(
      `### ${stage.stageLabel ?? `Stage ${stage.number}`}: [${stage.title}](${canonicalUrl(getStageHref(stage.slug))})`
    );
    for (const group of stage.modules) {
      lines.push(
        `- [${group.title}](${canonicalUrl(getGroupHref(group.id))}) (${group.topics.length} lessons)`
      );
      for (const topic of group.topics) {
        lines.push(
          `  - [${topic.title}](${canonicalUrl(getTopicHref(topic))}): ${topic.shortProblem}`
        );
      }
    }
    lines.push('');
  }

  return new Response(lines.join('\n'), {
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
      'Cache-Control': 'public, max-age=3600, s-maxage=86400',
    },
  });
}
