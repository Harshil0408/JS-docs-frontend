import { canonicalUrl, EDITORIAL_AUTHOR, SITE_NAME } from '@/lib/seo/metadata';

export interface BreadcrumbInput {
  name: string;
  pathname: string;
}

export function buildBreadcrumbSchema(items: BreadcrumbInput[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, idx) => ({
      '@type': 'ListItem',
      position: idx + 1,
      name: item.name,
      item: canonicalUrl(item.pathname),
    })),
  };
}

export function buildOrganizationSchema(description: string) {
  return {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: SITE_NAME,
    url: canonicalUrl('/'),
    logo: canonicalUrl('/icon-192.png'),
    description,
  };
}

export function buildWebSiteSchema(description: string) {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: SITE_NAME,
    alternateName: ['Mastery Lab', 'MasteryLab'],
    url: canonicalUrl('/'),
    description,
  };
}

export function buildCollectionPageSchema(params: {
  name: string;
  description: string;
  pathname: string;
  itemUrls?: Array<{ name: string; pathname: string }>;
}) {
  return {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    name: params.name,
    description: params.description,
    url: canonicalUrl(params.pathname),
    ...(params.itemUrls && params.itemUrls.length > 0
      ? {
          mainEntity: {
            '@type': 'ItemList',
            numberOfItems: params.itemUrls.length,
            itemListElement: params.itemUrls.map((entry, index) => ({
              '@type': 'ListItem',
              position: index + 1,
              name: entry.name,
              url: canonicalUrl(entry.pathname),
            })),
          },
        }
      : {}),
  };
}

export function buildBlogPostingSchema(params: {
  headline: string;
  description: string;
  pathname: string;
  datePublished: string;
  dateModified: string;
  keywords: string[];
}) {
  const url = canonicalUrl(params.pathname);
  return {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    headline: params.headline,
    description: params.description,
    url,
    mainEntityOfPage: {
      '@type': 'WebPage',
      '@id': url,
    },
    datePublished: params.datePublished,
    dateModified: params.dateModified,
    inLanguage: 'en',
    keywords: params.keywords.join(', '),
    author: {
      '@type': 'Organization',
      name: EDITORIAL_AUTHOR,
      url: canonicalUrl('/about'),
    },
    publisher: {
      '@type': 'Organization',
      name: SITE_NAME,
      url: canonicalUrl('/'),
      logo: {
        '@type': 'ImageObject',
        url: canonicalUrl('/icon-192.png'),
      },
    },
  };
}

export function buildTechArticleSchema(params: {
  headline: string;
  description: string;
  pathname: string;
  datePublished?: string;
  dateModified: string;
  estimatedMinutes?: number;
  about?: string[];
  keywords?: string[];
}) {
  const url = canonicalUrl(params.pathname);
  return {
    '@context': 'https://schema.org',
    '@type': 'TechArticle',
    headline: params.headline,
    description: params.description,
    url,
    mainEntityOfPage: {
      '@type': 'WebPage',
      '@id': url,
    },
    author: {
      '@type': 'Organization',
      name: EDITORIAL_AUTHOR,
      url: canonicalUrl('/about'),
    },
    publisher: {
      '@type': 'Organization',
      name: SITE_NAME,
      url: canonicalUrl('/'),
      logo: {
        '@type': 'ImageObject',
        url: canonicalUrl('/icon-192.png'),
      },
    },
    datePublished: params.datePublished ?? '2026-12-07',
    dateModified: params.dateModified,
    inLanguage: 'en',
    ...(params.estimatedMinutes
      ? { timeRequired: `PT${params.estimatedMinutes}M` }
      : {}),
    ...(params.about && params.about.length > 0 ? { about: params.about } : {}),
    ...(params.keywords && params.keywords.length > 0
      ? { keywords: params.keywords.join(', ') }
      : {}),
  };
}

export function buildFaqSchema(
  faqs: Array<{ question: string; answer: string }>
) {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faqs.map((faq) => ({
      '@type': 'Question',
      name: faq.question,
      acceptedAnswer: {
        '@type': 'Answer',
        text: faq.answer,
      },
    })),
  };
}

export function buildSiteNavigationSchema(
  items: Array<{ name: string; pathname: string; description?: string }>
) {
  return {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name: `${SITE_NAME} Primary Navigation`,
    itemListElement: items.map((item, idx) => ({
      '@type': 'SiteNavigationElement',
      position: idx + 1,
      name: item.name,
      url: canonicalUrl(item.pathname),
      ...(item.description ? { description: item.description } : {}),
    })),
  };
}
