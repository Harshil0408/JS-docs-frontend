import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight, ChevronDown } from 'lucide-react';
import { JsonLd } from '@/components/shared/JsonLd';
import { DailyPuzzleHubClient } from '@/features/engagement/components/DailyPuzzleHubClient';
import { buildPublicMetadata } from '@/lib/seo/metadata';
import { buildBreadcrumbSchema, buildFaqSchema } from '@/lib/seo/schema';

export const metadata: Metadata = buildPublicMetadata({
  title: 'Daily JavaScript Output Puzzle & 60-Second Brainteaser',
  description:
    'Practice one JavaScript output prediction puzzle every day with step-by-step explanations and an inline Web Worker sandbox.',
  pathname: '/daily',
});

const DAILY_FAQS = [
  {
    question: 'What is the Daily 60-Second JavaScript Brainteaser?',
    answer:
      'Every day features one focused JavaScript output-prediction puzzle covering hoisting, closures, type coercion, Promises, or Event Loop order, paired with a plain-English explanation.',
  },
  {
    question: 'Can I edit and run the daily JavaScript puzzle code?',
    answer:
      'Yes. After answering, open the inline Web Worker runner to modify the code and verify actual console output safely in your browser.',
  },
  {
    question: 'Is Daily JS free and available without signing up?',
    answer:
      'Yes. All 15 rotating daily puzzles and archive challenges are completely free and work immediately as a guest.',
  },
];

export default function DailyPuzzlePage() {
  const structuredData = [
    buildBreadcrumbSchema([
      { name: 'Home', pathname: '/' },
      { name: 'Daily JS Puzzle', pathname: '/daily' },
    ]),
    buildFaqSchema(DAILY_FAQS),
  ];

  return (
    <div className="space-y-8">
      <JsonLd data={structuredData} />
      <DailyPuzzleHubClient />

      <section
        id="faq"
        aria-labelledby="daily-seo-heading"
        className="space-y-4 border-t border-border pt-6"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2
            id="daily-seo-heading"
            className="text-base font-semibold tracking-tight text-foreground"
          >
            About Daily JavaScript Output Practice
          </h2>
          <div className="flex flex-wrap items-center gap-3 text-xs font-medium text-accent">
            <Link
              href="/blog/javascript-interview-questions-and-output-challenges"
              className="inline-flex items-center gap-1 hover:underline"
            >
              <span>Interview Output Guide</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
            <Link
              href="/javascript"
              className="inline-flex items-center gap-1 hover:underline"
            >
              <span>Browse 124 JS Lessons</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
        <div className="space-y-2">
          {DAILY_FAQS.map((faq) => (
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
