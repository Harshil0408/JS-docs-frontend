import { describe, expect, it } from 'vitest';
import sitemap from '@/app/sitemap';
import { buildGlobalKeywordMap } from '@/lib/seo/keyword-strategy';
import { fitSeoTitle, SITE_NAME, SITE_URL } from '@/lib/seo/metadata';

describe('Global SEO Keyword Mapping & Anti-Cannibalization QA', () => {
  const map = buildGlobalKeywordMap();
  const sitemapUrls = sitemap().map((entry) =>
    entry.url.replace(SITE_URL, '') || '/'
  );

  it('covers 100% of sitemap indexable URLs with zero omissions', () => {
    const mappedUrlSet = new Set(map.map((e) => e.url));
    const missing = sitemapUrls.filter((u) => !mappedUrlSet.has(u));
    expect(missing).toEqual([]);
    expect(map.length).toBe(sitemapUrls.length);
  });

  it('enforces unique primary keywords across every indexable page (zero cannibalization)', () => {
    const seen = new Map<string, string>();
    const duplicates: string[] = [];
    for (const entry of map) {
      const key = entry.primaryKeyword.trim().toLowerCase();
      if (seen.has(key)) {
        duplicates.push(`"${key}" shared by ${seen.get(key)} and ${entry.url}`);
      } else {
        seen.set(key, entry.url);
      }
    }
    expect(duplicates).toEqual([]);
  });

  it('enforces unique page titles, zero raw markdown backticks, and <=60 char rendered titles', () => {
    const seenTitles = new Map<string, string>();
    const duplicateTitles: string[] = [];
    const backtickTitles: string[] = [];
    const overlongTitles: string[] = [];

    for (const entry of map) {
      const key = entry.pageTitle.trim().toLowerCase();
      if (seenTitles.has(key)) {
        duplicateTitles.push(
          `"${entry.pageTitle}" shared by ${seenTitles.get(key)} and ${entry.url}`
        );
      } else {
        seenTitles.set(key, entry.url);
      }
      if (entry.pageTitle.includes('`')) {
        backtickTitles.push(`${entry.url}: ${entry.pageTitle}`);
      }
      const fitted = fitSeoTitle(entry.pageTitle, 60);
      const rendered = fitted.useAbsolute
        ? fitted.text
        : `${fitted.text} | ${SITE_NAME}`;
      if (rendered.length > 60) {
        overlongTitles.push(`${entry.url} (${rendered.length}): ${rendered}`);
      }
    }

    expect(duplicateTitles).toEqual([]);
    expect(backtickTitles).toEqual([]);
    expect(overlongTitles).toEqual([]);
  });
});
