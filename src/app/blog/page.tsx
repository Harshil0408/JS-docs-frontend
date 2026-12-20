import Link from 'next/link';
import { ArrowRight, BookOpen, Clock } from 'lucide-react';
import type { Metadata } from 'next';
import { PublicFooter } from '@/components/marketing/PublicFooter';
import { PublicNavbar } from '@/components/marketing/PublicNavbar';
import { JsonLd } from '@/components/shared/JsonLd';
import { Badge } from '@/components/ui/badge';
import { getAllBlogPosts } from '@/content/blog/posts';
import { buildPublicMetadata } from '@/lib/seo/metadata';
import {
  buildBreadcrumbSchema,
  buildCollectionPageSchema,
} from '@/lib/seo/schema';

export const metadata: Metadata = buildPublicMetadata({
  title: 'JavaScript Engineering Blog — Deep Guides, Internals & Interview Prep',
  description:
    'Practical JavaScript deep dives covering fundamentals, roadmaps, hoisting, TDZ, closures, the Event Loop, Promises vs async/await, shallow vs deep copy, debounce, and interview questions.',
  pathname: '/blog',
});

export default function BlogIndexPage() {
  const posts = getAllBlogPosts();
  const categories = Array.from(new Set(posts.map((p) => p.category)));

  const structuredData = [
    buildBreadcrumbSchema([
      { name: 'Home', pathname: '/' },
      { name: 'Blog', pathname: '/blog' },
    ]),
    buildCollectionPageSchema({
      name: 'JavaScript Engineering Blog — Mastery Lab',
      description:
        'Long-form JavaScript guides explaining language fundamentals, runtime internals, async patterns, and frontend engineering utilities.',
      pathname: '/blog',
      itemUrls: posts.map((post) => ({
        name: post.title,
        pathname: `/blog/${post.slug}`,
      })),
    }),
  ];

  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <JsonLd data={structuredData} />
      <PublicNavbar />

      <main id="main-content" className="flex-1">
        <section className="border-b border-border bg-surface">
          <div className="mx-auto w-full max-w-[1440px] space-y-4 px-5 py-12 sm:px-8 lg:px-12">
            <nav
              aria-label="Breadcrumb"
              className="flex items-center gap-1.5 font-mono text-[11px] text-muted-foreground"
            >
              <Link href="/" className="hover:text-foreground hover:underline">
                Home
              </Link>
              <span>/</span>
              <span className="text-foreground">Blog</span>
            </nav>

            <div className="max-w-3xl space-y-2.5">
              <p className="font-mono text-[11px] font-semibold uppercase tracking-wider text-accent">
                JavaScript Deep Dives
              </p>
              <h1 className="text-2xl font-semibold tracking-tight text-foreground sm:text-3xl lg:text-4xl">
                JavaScript Engineering Blog
              </h1>
              <p className="text-sm leading-relaxed text-muted-foreground">
                Clear, example-driven guides to the JavaScript concepts developers
                search and debug most often—from hoisting and closures to the Event
                Loop, Promises, and debounce.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2 pt-2">
              {categories.map((cat) => (
                <a
                  key={cat}
                  href={`#cat-${cat.toLowerCase().replace(/\s+/g, '-')}`}
                  className="rounded-md border border-border bg-background px-3 py-1 text-xs font-medium text-muted-foreground transition-colors hover:border-accent/60 hover:text-foreground"
                >
                  {cat}
                </a>
              ))}
            </div>
          </div>
        </section>

        <section className="mx-auto w-full max-w-[1440px] space-y-12 px-5 py-12 sm:px-8 lg:px-12">
          {categories.map((cat) => {
            const catPosts = posts.filter((p) => p.category === cat);
            return (
              <div
                key={cat}
                id={`cat-${cat.toLowerCase().replace(/\s+/g, '-')}`}
                className="space-y-4 scroll-mt-20"
              >
                <div className="flex items-center justify-between border-b border-border pb-2.5">
                  <h2 className="text-lg font-semibold tracking-tight text-foreground">
                    {cat}
                  </h2>
                  <span className="font-mono text-[11px] text-muted-foreground">
                    {catPosts.length} guide{catPosts.length === 1 ? '' : 's'}
                  </span>
                </div>
                <div className="grid gap-5 md:grid-cols-2">
                  {catPosts.map((post) => (
                    <article
                      key={post.slug}
                      className="flex flex-col justify-between gap-4 rounded-lg border border-border bg-surface p-6 transition-colors hover:border-accent/50"
                    >
                      <div className="space-y-3">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <Badge variant="outline" className="font-mono text-[10px]">
                            {post.category}
                          </Badge>
                          <span className="inline-flex items-center gap-1 font-mono text-[11px] text-muted-foreground">
                            <Clock className="h-3 w-3" />
                            {post.readingMinutes} min read · {post.updatedAt}
                          </span>
                        </div>

                        <h3 className="text-base font-semibold tracking-tight text-foreground sm:text-lg">
                          <Link
                            href={`/blog/${post.slug}`}
                            className="hover:text-accent hover:underline"
                          >
                            {post.title}
                          </Link>
                        </h3>

                        <p className="text-xs leading-relaxed text-muted-foreground sm:text-sm">
                          {post.directAnswer}
                        </p>
                      </div>

                      <div className="flex items-center justify-between border-t border-border/60 pt-3">
                        <span className="inline-flex items-center gap-1.5 font-mono text-[11px] text-muted-foreground">
                          <BookOpen className="h-3.5 w-3.5 text-accent" />
                          {post.faqs.length} FAQs · {post.relatedLessonSlugs.length} interactive lessons
                        </span>
                        <Link
                          href={`/blog/${post.slug}`}
                          className="inline-flex items-center gap-1.5 text-xs font-semibold text-accent hover:underline"
                        >
                          <span>Read guide</span>
                          <ArrowRight className="h-3.5 w-3.5" />
                        </Link>
                      </div>
                    </article>
                  ))}
                </div>
              </div>
            );
          })}
        </section>
      </main>

      <PublicFooter />
    </div>
  );
}
