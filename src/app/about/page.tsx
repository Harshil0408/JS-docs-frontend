import Link from 'next/link';
import { ArrowRight, BookOpen, Code2, ShieldCheck } from 'lucide-react';
import type { Metadata } from 'next';
import { PublicFooter } from '@/components/marketing/PublicFooter';
import { PublicNavbar } from '@/components/marketing/PublicNavbar';
import { Badge } from '@/components/ui/badge';
import { canonicalUrl, SITE_NAME } from '@/lib/seo/metadata';
import { getPublicSidebarNav } from '@/server/services/curriculum.service';

export const metadata: Metadata = {
  title: 'About',
  description:
    'Learn why Frontend Mastery Lab focuses on internal execution mechanics, interactive experiments, honest curriculum progress, and privacy-respecting design.',
  alternates: {
    canonical: '/about',
  },
  openGraph: {
    type: 'website',
    title: `About — ${SITE_NAME}`,
    description:
      'Teaching frontend fundamentals from first principles with interactive runtime labs and human-readable documentation.',
    url: canonicalUrl('/about'),
  },
};

export default function AboutPage() {
  const nav = getPublicSidebarNav();

  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <PublicNavbar />

      <main className="mx-auto w-full max-w-[1440px] flex-1 space-y-10 px-5 py-12 sm:px-8 lg:px-12">
        <header className="space-y-3 border-b border-border pb-7">
          <Badge variant="outline">Product Philosophy</Badge>
          <h1 className="text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
            Why Frontend Mastery Lab Exists
          </h1>
          <p className="text-sm leading-relaxed text-muted-foreground sm:text-base">
            Most developers have watched hours of videos and still get stuck
            when closures capture stale variables, shallow spreads mutate shared
            objects, `this` breaks in callbacks, or out-of-order network replies
            corrupt UI state. Those bugs rarely come from forgetting syntax—they
            come from missing mental models of how the runtime behaves.
          </p>
        </header>

        <section className="grid gap-4 sm:grid-cols-3">
          <div className="rounded-md border border-border bg-surface p-4 space-y-2">
            <BookOpen className="h-4 w-4 text-accent" />
            <h2 className="text-sm font-semibold text-foreground">
              Plain-English Explanations
            </h2>
            <p className="text-xs leading-relaxed text-muted-foreground">
              Every guide introduces a realistic problem first, walks through
              how JavaScript executes internally, and compares when an approach
              helps versus when to avoid it.
            </p>
          </div>
          <div className="rounded-md border border-border bg-surface p-4 space-y-2">
            <Code2 className="h-4 w-4 text-accent" />
            <h2 className="text-sm font-semibold text-foreground">
              Interactive Over Passive
            </h2>
            <p className="text-xs leading-relaxed text-muted-foreground">
              Currently {nav.totalTopics} JavaScript chapters and{' '}
              {nav.totalProjects} real-world utility builds run directly in your
              browser via isolated AST steppers and Web Workers.
            </p>
          </div>
          <div className="rounded-md border border-border bg-surface p-4 space-y-2">
            <ShieldCheck className="h-4 w-4 text-accent" />
            <h2 className="text-sm font-semibold text-foreground">
              Privacy by Design
            </h2>
            <p className="text-xs leading-relaxed text-muted-foreground">
              No third-party ad networks, no invasive tracking pixels, and
              data-minimized accounts designed around clear control, export, and
              erasure workflows.
            </p>
          </div>
        </section>

        <section className="space-y-3 rounded-md border border-border bg-surface p-6">
          <h2 className="text-base font-semibold text-foreground">
            Honest Curriculum Status
          </h2>
          <p className="text-xs leading-relaxed text-muted-foreground">
            Right now, the complete <strong className="text-foreground">9-Stage JavaScript Engineering Path</strong>{' '}
            ({nav.totalTopics} dedicated interactive lessons across 21 concept
            groups—from Programming Foundations, Variables, Data Types, Loops,
            and Functions through Closures, Prototypes, Async/Event Loop, DOM
            APIs, and Engine Internals) plus {nav.totalProjects} worker-tested
            real-world utility builds are live. Additional tracks for
            TypeScript, React internals, Next.js rendering, Browser Internals,
            Performance, and Frontend Architecture are clearly labeled as in
            development until ready.
          </p>
          <p className="text-xs leading-relaxed text-muted-foreground">
            Frontend Mastery Lab is educational software. Practicing concepts
            builds understanding, but we never promise specific job titles,
            salary outcomes, or hiring guarantees.
          </p>
          <div className="flex flex-wrap gap-2 pt-2">
            <Link
              href="/dashboard"
              className="inline-flex h-8 items-center gap-1.5 rounded-md bg-accent px-3.5 text-xs font-semibold text-accent-foreground hover:opacity-90"
            >
              <span>Open Curriculum Dashboard</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
            <Link
              href="/contact"
              className="inline-flex h-8 items-center rounded-md border border-border bg-surface-subtle px-3.5 text-xs font-medium text-foreground hover:bg-surface"
            >
              Contact &amp; Feedback
            </Link>
          </div>
        </section>
      </main>

      <PublicFooter />
    </div>
  );
}
