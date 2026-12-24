import type { Metadata } from 'next';

export const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/+$/, '') ||
  'https://masterlab-two.vercel.app';

export const SITE_NAME = 'Mastery Lab';
export const EDITORIAL_AUTHOR = `${SITE_NAME} Editorial`;

export function canonicalUrl(pathname: string): string {
  const normalized = pathname.startsWith('/') ? pathname : `/${pathname}`;
  return `${SITE_URL}${normalized}`;
}

export function stripMarkdownPlainText(input: string): string {
  return input
    .replace(/```[\s\S]*?```/g, '')
    .replace(/\*\*/g, '')
    .replace(/`/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

export function truncateSeoText(input: string, maxLen: number): string {
  const clean = stripMarkdownPlainText(input);
  if (clean.length <= maxLen) return clean;
  const sliced = clean.slice(0, maxLen - 1);
  const lastSpace = sliced.lastIndexOf(' ');
  return `${(lastSpace > 40 ? sliced.slice(0, lastSpace) : sliced).trim()}…`;
}

export interface BuildPublicMetadataInput {
  title: string;
  description: string;
  pathname: string;
  keywords?: string[];
  type?: 'website' | 'article';
  publishedTime?: string;
  modifiedTime?: string;
  authors?: string[];
  absoluteTitle?: boolean;
}

/**
 * Reusable Next.js Metadata builder for public, indexable pages.
 * Ensures consistent canonical URLs, Open Graph, Twitter cards, and robots directives.
 */
export function buildPublicMetadata(input: BuildPublicMetadataInput): Metadata {
  const cleanTitle = stripMarkdownPlainText(input.title);
  const cleanDescription = truncateSeoText(input.description, 160);
  const fullUrl = canonicalUrl(input.pathname);
  const ogTitle = input.absoluteTitle
    ? cleanTitle
    : `${cleanTitle} | ${SITE_NAME}`;

  return {
    title: input.absoluteTitle ? { absolute: cleanTitle } : cleanTitle,
    description: cleanDescription,
    ...(input.keywords && input.keywords.length > 0
      ? { keywords: input.keywords }
      : {}),
    alternates: {
      canonical: input.pathname,
    },
    robots: {
      index: true,
      follow: true,
    },
    openGraph: {
      type: input.type ?? 'website',
      siteName: SITE_NAME,
      title: ogTitle,
      description: cleanDescription,
      url: fullUrl,
      ...(input.type === 'article'
        ? {
            publishedTime: input.publishedTime,
            modifiedTime: input.modifiedTime,
            authors: input.authors ?? [EDITORIAL_AUTHOR],
            tags: input.keywords,
          }
        : {}),
    },
    twitter: {
      card: 'summary_large_image',
      title: ogTitle,
      description: cleanDescription,
    },
  };
}
