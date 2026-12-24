import Link from 'next/link';
import { notFound } from 'next/navigation';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  ChevronDown,
  Clock,
  Terminal,
} from 'lucide-react';
import type { Metadata } from 'next';
import { PublicFooter } from '@/components/marketing/PublicFooter';
import { PublicNavbar } from '@/components/marketing/PublicNavbar';
import { JsonLd } from '@/components/shared/JsonLd';
import { Badge } from '@/components/ui/badge';
import { getTopicBySlug, getTopicHref } from '@/config/curriculum';
import {
  getAllBlogPosts,
  getBlogPostBySlug,
} from '@/content/blog/posts';
import { buildPublicMetadata } from '@/lib/seo/metadata';
import {
  buildBlogPostingSchema,
  buildBreadcrumbSchema,
  buildFaqSchema,
} from '@/lib/seo/schema';

interface BlogArticlePageProps {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  return getAllBlogPosts().map((post) => ({ slug: post.slug }));
}

export async function generateMetadata({
  params,
}: BlogArticlePageProps): Promise<Metadata> {
  const { slug } = await params;
  const post = getBlogPostBySlug(slug);
  if (!post) {
    return { title: 'Article Not Found' };
  }

  const href = `/blog/${post.slug}`;

  return buildPublicMetadata({
    title: post.seoTitle,
    description: post.metaDescription,
    pathname: href,
    type: 'article',
    publishedTime: `${post.publishedAt}T00:00:00.000Z`,
    modifiedTime: `${post.updatedAt}T00:00:00.000Z`,
  });
}

export default async function BlogArticlePage({ params }: BlogArticlePageProps) {
  const { slug } = await params;
  const post = getBlogPostBySlug(slug);
  if (!post) {
    notFound();
  }

  const pathname = `/blog/${post.slug}`;
  const relatedLessons = post.relatedLessonSlugs
    .map((lessonSlug) => getTopicBySlug(lessonSlug))
    .filter((t): t is NonNullable<typeof t> => Boolean(t));

  const otherPosts = getAllBlogPosts()
    .filter((p) => p.slug !== post.slug)
    .slice(0, 3);

  const structuredData = [
    buildBreadcrumbSchema([
      { name: 'Home', pathname: '/' },
      { name: 'Blog', pathname: '/blog' },
      { name: post.title, pathname },
    ]),
    buildBlogPostingSchema({
      headline: post.title,
      description: post.metaDescription,
      pathname,
      datePublished: post.publishedAt,
      dateModified: post.updatedAt,
      keywords: post.keywords,
    }),
    ...(post.faqs.length > 0 ? [buildFaqSchema(post.faqs)] : []),
  ];

  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <JsonLd data={structuredData} />
      <PublicNavbar />

      <main id="main-content" className="flex-1">
        <article className="mx-auto w-full max-w-4xl space-y-8 px-5 py-10 sm:px-8 lg:py-14">
          <header className="space-y-4 border-b border-border pb-6">
            <nav
              aria-label="Breadcrumb"
              className="flex flex-wrap items-center gap-1.5 font-mono text-[11px] text-muted-foreground"
            >
              <Link href="/" className="hover:text-foreground hover:underline">
                Home
              </Link>
              <span>/</span>
              <Link href="/blog" className="hover:text-foreground hover:underline">
                Blog
              </Link>
              <span>/</span>
              <span className="text-foreground">{post.category}</span>
            </nav>

            <div className="flex flex-wrap items-center gap-2.5">
              <Badge variant="accent" className="font-mono text-[10px]">
                {post.category}
              </Badge>
              <span className="inline-flex items-center gap-1 font-mono text-[11px] text-muted-foreground">
                <Clock className="h-3 w-3" />
                {post.readingMinutes} min read · Updated {post.updatedAt}
              </span>
            </div>

            <h1 className="text-2xl font-semibold tracking-tight text-foreground sm:text-3xl lg:text-[34px] lg:leading-tight">
              {post.title}
            </h1>

            <div className="rounded-lg border border-accent/30 bg-accent/5 p-4">
              <p className="font-mono text-[10px] font-semibold uppercase tracking-wider text-accent">
                Direct Answer
              </p>
              <p className="mt-1.5 text-sm leading-relaxed text-foreground">
                {post.directAnswer}
              </p>
            </div>

            {/* On-Page Table of Contents */}
            <nav
              aria-label="Table of contents"
              className="rounded-md border border-border bg-surface p-4 space-y-2"
            >
              <p className="font-mono text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                On This Page
              </p>
              <ol className="grid gap-1.5 text-xs sm:grid-cols-2">
                {post.sections.map((section, idx) => (
                  <li key={section.id}>
                    <a
                      href={`#${section.id}`}
                      className="text-muted-foreground transition-colors hover:text-accent hover:underline"
                    >
                      {idx + 1}. {section.heading}
                    </a>
                  </li>
                ))}
                {post.faqs.length > 0 ? (
                  <li>
                    <a
                      href="#faq"
                      className="text-muted-foreground transition-colors hover:text-accent hover:underline"
                    >
                      {post.sections.length + 1}. Frequently Asked Questions
                    </a>
                  </li>
                ) : null}
              </ol>
            </nav>
          </header>

          {/* Article Sections */}
          <div className="space-y-10">
            {post.sections.map((section) => (
              <section
                key={section.id}
                id={section.id}
                className="space-y-4 scroll-mt-20"
              >
                <h2 className="text-xl font-semibold tracking-tight text-foreground">
                  {section.heading}
                </h2>

                {section.paragraphs.map((para, idx) => (
                  <p
                    key={idx}
                    className="text-sm leading-relaxed text-muted-foreground sm:text-[15px]"
                  >
                    {para}
                  </p>
                ))}

                {section.comparisonTable ? (
                  <div className="overflow-x-auto rounded-lg border border-border bg-surface">
                    <table className="w-full border-collapse text-left text-xs sm:text-sm">
                      <thead>
                        <tr className="border-b border-border bg-surface-subtle/60">
                          {section.comparisonTable.headers.map((header) => (
                            <th
                              key={header}
                              className="px-4 py-2.5 font-semibold text-foreground"
                            >
                              {header}
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-border/70">
                        {section.comparisonTable.rows.map((row, rowIdx) => (
                          <tr key={rowIdx}>
                            {row.map((cell, cellIdx) => (
                              <td
                                key={cellIdx}
                                className={
                                  cellIdx === 0
                                    ? 'px-4 py-2.5 font-medium text-foreground'
                                    : 'px-4 py-2.5 text-muted-foreground'
                                }
                              >
                                {cell}
                              </td>
                            ))}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                ) : null}

                {section.codeExample ? (
                  <div className="overflow-hidden rounded-lg border border-border bg-surface">
                    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border bg-surface-subtle/50 px-4 py-2">
                      <span className="inline-flex items-center gap-1.5 font-mono text-[11px] font-medium text-foreground">
                        <Terminal className="h-3.5 w-3.5 text-accent" />
                        {section.codeExample.title}
                      </span>
                      <Link
                        href={`/playground?code=${encodeURIComponent(section.codeExample.code)}&title=${encodeURIComponent(section.codeExample.title)}`}
                        className="inline-flex items-center gap-1 font-mono text-[11px] font-medium text-accent hover:underline"
                      >
                        <span>Run &amp; Edit Live</span>
                        <ArrowRight className="h-3 w-3" />
                      </Link>
                    </div>
                    <pre className="overflow-x-auto p-4 font-mono text-xs leading-relaxed text-foreground">
                      <code>{section.codeExample.code}</code>
                    </pre>
                    <div className="border-t border-border bg-surface-subtle/30 px-4 py-3 space-y-1.5">
                      <p className="font-mono text-[10px] font-semibold uppercase tracking-wider text-accent">
                        Console Output
                      </p>
                      <pre className="font-mono text-xs text-foreground">
                        {section.codeExample.output}
                      </pre>
                      <p className="pt-1 text-xs leading-relaxed text-muted-foreground">
                        {section.codeExample.explanation}
                      </p>
                    </div>
                  </div>
                ) : null}
              </section>
            ))}
          </div>

          {/* Interactive Practice & Lessons Callout */}
          {relatedLessons.length > 0 ? (
            <section className="rounded-lg border border-border bg-surface p-5 space-y-4">
              <div className="space-y-1">
                <p className="font-mono text-[11px] font-semibold uppercase tracking-wider text-accent">
                  Practice Interactively
                </p>
                <h2 className="text-base font-semibold text-foreground">
                  Run code and step through visualizers for this topic
                </h2>
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                {relatedLessons.map((lesson) => (
                  <Link
                    key={lesson.id}
                    href={getTopicHref(lesson)}
                    className="flex items-center justify-between gap-2 rounded-md border border-border bg-background px-4 py-3 text-xs font-medium text-foreground transition-colors hover:border-accent/60"
                  >
                    <span className="inline-flex items-center gap-2">
                      <BookOpen className="h-3.5 w-3.5 shrink-0 text-accent" />
                      <span>{lesson.title}</span>
                    </span>
                    <ArrowRight className="h-3.5 w-3.5 shrink-0 text-accent" />
                  </Link>
                ))}
              </div>
            </section>
          ) : null}

          {/* FAQs Section */}
          {post.faqs.length > 0 ? (
            <section
              id="faq"
              aria-labelledby="blog-faq-heading"
              className="space-y-4 border-t border-border pt-8"
            >
              <h2
                id="blog-faq-heading"
                className="text-xl font-semibold tracking-tight text-foreground"
              >
                Frequently Asked Questions
              </h2>
              <div className="space-y-2.5">
                {post.faqs.map((faq) => (
                  <details
                    key={faq.question}
                    open
                    className="group rounded-lg border border-border bg-surface p-4"
                  >
                    <summary className="flex cursor-pointer list-none items-center justify-between gap-3 text-sm font-semibold text-foreground select-none">
                      <span>{faq.question}</span>
                      <ChevronDown className="h-4 w-4 shrink-0 text-muted-foreground transition-transform duration-150 group-open:rotate-180 motion-reduce:transition-none" />
                    </summary>
                    <p className="mt-2.5 border-t border-border/60 pt-2.5 text-xs leading-relaxed text-muted-foreground sm:text-sm">
                      {faq.answer}
                    </p>
                  </details>
                ))}
              </div>
            </section>
          ) : null}

          {/* Related Blog Articles */}
          <section className="space-y-4 border-t border-border pt-8">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-semibold text-foreground">
                More JavaScript Engineering Guides
              </h2>
              <Link
                href="/blog"
                className="inline-flex items-center gap-1 text-xs font-medium text-accent hover:underline"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                <span>All articles</span>
              </Link>
            </div>
            <div className="grid gap-3 sm:grid-cols-3">
              {otherPosts.map((other) => (
                <Link
                  key={other.slug}
                  href={`/blog/${other.slug}`}
                  className="flex flex-col justify-between gap-2 rounded-md border border-border bg-surface p-4 transition-colors hover:border-accent/50"
                >
                  <span className="font-mono text-[10px] text-accent">
                    {other.category}
                  </span>
                  <span className="text-xs font-semibold leading-snug text-foreground">
                    {other.title}
                  </span>
                </Link>
              ))}
            </div>
          </section>
        </article>
      </main>

      <PublicFooter />
    </div>
  );
}
