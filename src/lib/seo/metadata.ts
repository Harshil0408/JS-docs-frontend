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

const BRAND_SUFFIX_LENGTH = ` | ${SITE_NAME}`.length; // 14 chars

/**
 * Fits a title cleanly within Google's 60-character display budget.
 * - Titles <= 46 chars use the root template (`%s | Mastery Lab`, total <= 60).
 * - Longer titles use `{ absolute }` and trim at a clean word boundary <= 60 chars
 *   so the brand suffix never pushes the rendered `<title>` past 60 chars.
 */
export function fitSeoTitle(
  input: string,
  maxLen = 60
): { text: string; useAbsolute: boolean } {
  const clean = stripMarkdownPlainText(input);
  if (clean.length <= maxLen - BRAND_SUFFIX_LENGTH) {
    return { text: clean, useAbsolute: false };
  }
  if (clean.length <= maxLen) {
    return { text: clean, useAbsolute: true };
  }
  const sliced = clean.slice(0, maxLen);
  const lastSpace = sliced.lastIndexOf(' ');
  const trimmed = (lastSpace > 24 ? sliced.slice(0, lastSpace) : sliced)
    .replace(/[:\-–—,&|\s]+$/, '')
    .trim();
  return { text: trimmed, useAbsolute: true };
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
 * Ensures rendered `<title>` stays <= 60 chars and `<meta name="description">` <= 158 chars.
 */
export function buildPublicMetadata(input: BuildPublicMetadataInput): Metadata {
  const fitted = fitSeoTitle(input.title, 60);
  const useAbsolute = Boolean(input.absoluteTitle) || fitted.useAbsolute;
  const cleanDescription = truncateSeoText(input.description, 158);
  const fullUrl = canonicalUrl(input.pathname);
  const ogTitle = useAbsolute ? fitted.text : `${fitted.text} | ${SITE_NAME}`;

  return {
    title: useAbsolute ? { absolute: fitted.text } : fitted.text,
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
