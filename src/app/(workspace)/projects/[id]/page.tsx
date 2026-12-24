import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { ChevronDown } from 'lucide-react';
import { JsonLd } from '@/components/shared/JsonLd';
import { RealWorldProjectServerView } from '@/features/real-world/components/RealWorldProjectServerView';
import {
  buildPublicMetadata,
  stripMarkdownPlainText,
} from '@/lib/seo/metadata';
import {
  buildBreadcrumbSchema,
  buildFaqSchema,
  buildTechArticleSchema,
} from '@/lib/seo/schema';
import {
  getAllPublicProjectIds,
  getPublicProjectDetail,
} from '@/server/services/project.service';

export function generateStaticParams() {
  return getAllPublicProjectIds().map((id) => ({ id }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const detail = getPublicProjectDetail(id);
  if (!detail) return { title: 'Real-World Build' };

  const href = `/projects/${detail.project.id}`;
  return buildPublicMetadata({
    title: `${detail.project.title}: JavaScript Implementation & Tests`,
    description: detail.project.realWorldProblem,
    pathname: href,
    type: 'article',
  });
}

export default async function ProjectDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const detail = getPublicProjectDetail(id);
  if (!detail) notFound();

  const pathname = `/projects/${detail.project.id}`;
  const cleanTitle = stripMarkdownPlainText(detail.project.title);
  const cleanProblem = stripMarkdownPlainText(detail.project.realWorldProblem);
  const topicNames = detail.relatedTopicLinks.map((t) =>
    stripMarkdownPlainText(t.title)
  );
  const projectFaqs = [
    {
      question: `What real-world problem does ${cleanTitle} solve in JavaScript?`,
      answer: cleanProblem,
    },
    {
      question: `Which JavaScript concepts should I know before building ${cleanTitle}?`,
      answer:
        topicNames.length > 0
          ? `This ${detail.project.difficulty}-level build reinforces ${topicNames.join(', ')}. Review those linked lessons if you get stuck on edge cases.`
          : `This ${detail.project.difficulty}-level utility reinforces core JavaScript runtime mechanics, edge-case handling, and clean API design.`,
    },
    {
      question: `How is my ${cleanTitle} implementation tested?`,
      answer:
        'Your code runs directly inside an isolated browser Web Worker with a 2-second timeout against automated verification tests covering normal usage and tricky edge cases.',
    },
  ];
  const structuredData = [
    buildBreadcrumbSchema([
      { name: 'Home', pathname: '/' },
      { name: 'Real-World Builds', pathname: '/projects' },
      { name: cleanTitle, pathname },
    ]),
    buildTechArticleSchema({
      headline: cleanTitle,
      description: cleanProblem,
      pathname,
      dateModified: '2026-12-24',
    }),
    buildFaqSchema(projectFaqs),
  ];

  return (
    <>
      <JsonLd data={structuredData} />
      <div className="space-y-8">
        <RealWorldProjectServerView projectId={detail.project.id} />

        <section
          id="faq"
          aria-labelledby="project-faq-heading"
          className="space-y-3 border-t border-border pt-6"
        >
          <h2
            id="project-faq-heading"
            className="text-base font-semibold tracking-tight text-foreground"
          >
            Frequently Asked Questions about {cleanTitle}
          </h2>
          <div className="space-y-2">
            {projectFaqs.map((faq) => (
              <details
                key={faq.question}
                className="group rounded-md border border-border bg-surface p-3.5"
              >
                <summary className="flex cursor-pointer list-none items-center justify-between gap-3 text-xs font-semibold text-foreground select-none sm:text-sm">
                  <span>{faq.question}</span>
                  <ChevronDown className="h-4 w-4 shrink-0 text-muted-foreground transition-transform duration-150 group-open:rotate-180 motion-reduce:transition-none" />
                </summary>
                <p className="mt-2 border-t border-border/60 pt-2 text-xs leading-relaxed text-muted-foreground sm:text-[13px]">
                  {faq.answer}
                </p>
              </details>
            ))}
          </div>
        </section>
      </div>
    </>
  );
}
