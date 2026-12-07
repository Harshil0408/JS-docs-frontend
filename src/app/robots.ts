import type { MetadataRoute } from 'next';
import { canonicalUrl } from '@/lib/seo/metadata';

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: '*',
        allow: [
          '/',
          '/features',
          '/about',
          '/contact',
          '/roadmap/',
          '/projects/',
          '/privacy-policy',
          '/terms',
          '/cookie-policy',
          '/privacy-rights',
        ],
        disallow: [
          '/api/',
          '/dashboard',
          '/revision',
          '/settings',
          '/login',
          '/register',
        ],
      },
    ],
    sitemap: canonicalUrl('/sitemap.xml'),
  };
}
