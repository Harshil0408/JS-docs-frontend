import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight, ChevronDown } from 'lucide-react';
import { JsonLd } from '@/components/shared/JsonLd';
import { LiveBugLabClient } from '@/features/engagement/components/LiveBugLabClient';
import { buildPublicMetadata } from '@/lib/seo/metadata';
import { buildBreadcrumbSchema, buildFaqSchema } from '@/lib/seo/schema';

export const metadata: Metadata = buildPublicMetadata({
  title: 'JavaScript Live Bug Lab: Debug Stale Closures & Async Widgets',
  description:
    'Reproduce real JavaScript frontend bugs inside live sandboxed widgets—stale closures, debounce floods, shared mutations, and async race conditions—then verify your fix.',
  pathname: '/bug-lab',
});

const BUG_LAB_FAQS = [
  {
    question: 'What is the Interactive Live Bug Lab?',
    answer:
      'Live Bug Lab gives you 6 broken frontend widgets running in sandboxed iframes so you can reproduce real bugs—such as stale closure counters, un-debounced search inputs, shared cart mutations, and async race conditions—patch the JavaScript, and verify the fix with automated checks.',
  },
  {
    question: 'How is my debugging code executed safely?',
    answer:
      'Each interactive widget runs inside a sandboxed browser iframe so your edits execute in isolation without affecting the main application.',
  },
  {
    question: 'Is Live Bug Lab free to use without an account?',
    answer:
      'Yes. All 6 debugging scenarios are free and playable immediately as a guest.',
  },
];

export default function LiveBugLabPage() {
  const structuredData = [
    buildBreadcrumbSchema([
      { name: 'Home', pathname: '/' },
      { name: 'Live Bug Lab', pathname: '/bug-lab' },
    ]),
    buildFaqSchema(BUG_LAB_FAQS),
  ];

  return (
    <div className="space-y-8">
      <JsonLd data={structuredData} />
      <LiveBugLabClient />

      <section
        id="faq"
        aria-labelledby="bug-lab-seo-heading"
        className="space-y-4 border-t border-border pt-6"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2
            id="bug-lab-seo-heading"
            className="text-base font-semibold tracking-tight text-foreground"
          >
            About Interactive JavaScript Debugging Practice
          </h2>
          <div className="flex flex-wrap items-center gap-3 text-xs font-medium text-accent">
            <Link
              href="/blog/javascript-closures-explained-stale-state-examples"
              className="inline-flex items-center gap-1 hover:underline"
            >
              <span>Stale Closures Guide</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
            <Link
              href="/blog/javascript-async-race-conditions-abortcontroller-fix"
              className="inline-flex items-center gap-1 hover:underline"
            >
              <span>Async Race Conditions Guide</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
        <div className="space-y-2">
          {BUG_LAB_FAQS.map((faq) => (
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
