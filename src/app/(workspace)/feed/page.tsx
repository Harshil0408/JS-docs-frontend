import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight, ChevronDown } from 'lucide-react';
import { JsonLd } from '@/components/shared/JsonLd';
import { QuickFireFeedClient } from '@/features/engagement/components/QuickFireFeedClient';
import { buildPublicMetadata } from '@/lib/seo/metadata';
import { buildBreadcrumbSchema, buildFaqSchema } from '@/lib/seo/schema';
import { fileProgressRepository } from '@/server/repositories/file-progress.repository';
import { getReadOnlyServerSession } from '@/server/services/auth.service';
import { feedService } from '@/server/services/feed.service';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = buildPublicMetadata({
  title: 'JavaScript Quick-Fire Practice & 60-Second Blitz Quiz',
  description:
    'Sharpen JavaScript output prediction and bug-spotting reflexes with 732 bite-sized practice cards, keyboard shortcuts, and timed 60-second Blitz rounds.',
  pathname: '/feed',
});

export default async function QuickFireFeedPage() {
  const session = await getReadOnlyServerSession();
  const state = session.ownerId
    ? await fileProgressRepository.loadProgress(session.ownerId)
    : null;

  const initialCards = feedService.getDeck({
    filter: 'all',
    limit: 30,
    seed: 20261213,
    state,
  });
  const totalPoolSize = feedService.getTotalFeedPoolSize();

  const feedFaqs = [
    {
      question: 'What is Quick-Fire Code Feed and 60-Second Blitz?',
      answer:
        'Quick-Fire Code Feed lets you practice 732 bite-sized JavaScript output-prediction and bug-spotting cards with keyboard shortcuts (1-4 and Space). Switching to 60s Blitz Mode races a 60-second clock and saves a full post-Blitz performance report.',
    },
    {
      question: 'What happens to questions I miss during a Blitz round?',
      answer:
        'Every missed question automatically enters your Spaced Revision Queue and Mistakes Log, and your saved Blitz Report highlights weak concept tags with explanations and an inline Web Worker verifier.',
    },
    {
      question: 'Are answer options randomized so I cannot memorize option A?',
      answer:
        'Yes. Every card shuffles its multiple-choice options dynamically while preserving exact grading and distractor explanations.',
    },
  ];

  const structuredData = [
    buildBreadcrumbSchema([
      { name: 'Home', pathname: '/' },
      { name: 'Quick-Fire Code Feed & 60s Blitz', pathname: '/feed' },
    ]),
    buildFaqSchema(feedFaqs),
  ];

  return (
    <div className="space-y-8">
      <JsonLd data={structuredData} />
      <QuickFireFeedClient
        initialCards={initialCards}
        totalPoolSize={totalPoolSize}
      />

      <section
        id="faq"
        aria-labelledby="feed-seo-heading"
        className="space-y-4 border-t border-border pt-6"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2
            id="feed-seo-heading"
            className="text-base font-semibold tracking-tight text-foreground"
          >
            About JavaScript Quick-Fire Practice &amp; 60s Blitz
          </h2>
          <div className="flex flex-wrap items-center gap-3 text-xs font-medium text-accent">
            <Link
              href="/daily"
              className="inline-flex items-center gap-1 hover:underline"
            >
              <span>Daily JS Brainteaser</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
            <Link
              href="/javascript"
              className="inline-flex items-center gap-1 hover:underline"
            >
              <span>124 JS Lessons</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
        <div className="space-y-2">
          {feedFaqs.map((faq) => (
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
  );
}
