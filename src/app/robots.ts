import type { MetadataRoute } from 'next';
import { canonicalUrl } from '@/lib/seo/metadata';

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: '*',
        allow: ['/', '/roadmap/', '/projects/'],
        disallow: ['/api/', '/revision', '/settings'],
      },
    ],
    sitemap: canonicalUrl('/sitemap.xml'),
  };
}
