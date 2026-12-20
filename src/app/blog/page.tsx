import Link from 'next/link';
import { ArrowRight, BookOpen, Clock } from 'lucide-react';
import type { Metadata } from 'next';
import { PublicFooter } from '@/components/marketing/PublicFooter';
import { PublicNavbar } from '@/components/marketing/PublicNavbar';
import { JsonLd } from '@/components/shared/JsonLd';
import { Badge } from '@/components/ui/badge';
import { getAllBlogPosts } from '@/content/blog/posts';
import { canonicalUrl, SITE_NAME } from '@/lib/seo/metadata';

export const metadata: Metadata = {
  title: 'JavaScript Engineering Blog — Deep Guides, Internals & Examples',
  description:
    'Practical JavaScript deep dives covering closures, hoisting, TDZ, the Event Loop, Promises vs async/await, shallow vs deep copy, debounce, and `this` binding.',
  keywords: [
    'javascript engineering blog',
    'javascript concepts explained',
    'javascript closures tutorial',
    'javascript event loop guide',
    'var let const hoisting',
    'javascript interview concepts',
  ],
  alternates: {
    canonical: '/blog',
  },
  openGraph: {
    type: 'website',
    title: `JavaScript Engineering Blog | ${SITE_NAME}`,
    description:
      'In-depth JavaScript guides with runnable examples, comparison tables, and FAQs.',
    url: canonicalUrl('/blog'),
  },
};

export default function BlogIndexPage() {
  const posts = getAllBlogPosts();

  const structuredData = [
    {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Home', item: canonicalUrl('/') },
        { '@type': 'ListItem', position: 2, name: 'Blog', item: canonicalUrl('/blog') },
      ],
    },
    {
      '@context': 'https://schema.org',
      '@type': 'CollectionPage',
      name: `JavaScript Engineering Blog — ${SITE_NAME}`,
      url: canonicalUrl('/blog'),
      description:
        'Long-form JavaScript guides explaining language fundamentals, runtime internals, async patterns, and frontend engineering utilities.',
    },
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
          </div>
        </section>

        <section className="mx-auto w-full max-w-[1440px] px-5 py-12 sm:px-8 lg:px-12">
          <div className="grid gap-5 md:grid-cols-2">
            {posts.map((post) => (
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

                  <h2 className="text-base font-semibold tracking-tight text-foreground sm:text-lg">
                    <Link
                      href={`/blog/${post.slug}`}
                      className="hover:text-accent hover:underline"
                    >
                      {post.title}
                    </Link>
                  </h2>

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
        </section>
      </main>

      <PublicFooter />
    </div>
  );
}
