import type { MetadataRoute } from 'next';
import { canonicalUrl } from '@/lib/seo/metadata';

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: '*',
        allow: [
          '/',
          '/javascript',
          '/javascript/',
          '/blog',
          '/blog/',
          '/daily',
          '/feed',
          '/bug-lab',
          '/features',
          '/about',
          '/contact',
          '/projects',
          '/projects/',
          '/privacy-policy',
          '/terms',
          '/cookie-policy',
          '/privacy-rights',
        ],
        disallow: [
          '/api/',
          '/dashboard',
          '/milestones',
          '/playground',
          '/revision',
          '/settings',
          '/login',
          '/register',
          '/forgot-password',
          '/reset-password',
          '/verify-email',
        ],
      },
    ],
    sitemap: canonicalUrl('/sitemap.xml'),
  };
}
