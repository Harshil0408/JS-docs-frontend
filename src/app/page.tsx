import Link from 'next/link';
import {
  ArrowRight,
  BookOpen,
  Brain,
  CheckCircle2,
  Code2,
  Compass,
  Hammer,
  Layers,
  RefreshCw,
  Terminal,
} from 'lucide-react';
import type { Metadata } from 'next';
import { PublicFooter } from '@/components/marketing/PublicFooter';
import { PublicNavbar } from '@/components/marketing/PublicNavbar';
import { JsonLd } from '@/components/shared/JsonLd';
import { Badge } from '@/components/ui/badge';
import { ALL_CHALLENGES } from '@/config/challenges';
import { ALL_CONTENT_BUNDLES } from '@/content';
import { HeroExecutionPreviewClient } from '@/features/marketing/components/HeroExecutionPreviewClient';
import { LandingProductPreviewClient } from '@/features/marketing/components/LandingProductPreviewClient';
import { canonicalUrl, SITE_NAME } from '@/lib/seo/metadata';
import { getPublicSidebarNav } from '@/server/services/curriculum.service';

export const metadata: Metadata = {
  title: {
    absolute: `${SITE_NAME} — Stop Memorizing Frontend. Start Understanding It.`,
  },
  description:
    'Learn JavaScript, TypeScript, React, Next.js, browser internals, and frontend architecture through interactive runtime visualizers, Web Worker challenges, 5-question recall drills, and first-principles explanations.',
  alternates: {
    canonical: '/',
  },
  openGraph: {
    type: 'website',
    title: `${SITE_NAME} — Stop Memorizing Frontend. Start Understanding It.`,
    description:
      'Interactive execution visualizers, Web Worker code challenges, randomized recall drills, and natural engineering explanations.',
    url: canonicalUrl('/'),
  },
  twitter: {
    card: 'summary_large_image',
    title: `${SITE_NAME} — Practical Frontend Engineering`,
    description:
      'Understand how JavaScript, browsers, React, and Next.js actually execute internally.',
  },
};

const DEVELOPER_PROBLEMS = [
  'Memorizing interview definitions word-for-word without knowing how the engine actually runs the code.',
  'Watching hours of video tutorials only to freeze when starting a real feature in an empty editor.',
  'Writing syntax that compiles cleanly while failing silently on closure scope, shallow mutations, or stale async writes.',
  'Knowing what a snippet prints on happy paths without understanding why edge cases break.',
  'Forgetting core runtime behavior within weeks because there was no recall drill or debugging feedback.',
] as const;

const LEARNING_STEPS = [
  {
    step: '01',
    title: 'Understand a real engineering problem',
    detail:
      'Every chapter begins with a realistic UI or application failure rather than an abstract textbook definition.',
  },
  {
    step: '02',
    title: 'Learn the underlying concept',
    detail:
      'Read concise, plain-English explanations tailored to clarify purpose and context without academic filler.',
  },
  {
    step: '03',
    title: 'Explore how it works internally',
    detail:
      'Trace Creation vs Execution phases, Heap pointers, Prototype chains, and Event Loop queues accurately.',
  },
  {
    step: '04',
    title: 'Experiment with interactive examples',
    detail:
      'Step forward and backward through code visualizers and toggle inputs to test predictions before moving on.',
  },
  {
    step: '05',
    title: 'Apply the concept through practical code',
    detail:
      'Implement functions and real-world utilities directly against isolated browser Web Worker test suites.',
  },
  {
    step: '06',
    title: 'Test understanding through challenges',
    detail:
      'Complete randomized 5-question sessions mixing scenarios, output prediction, bug diagnosis, and code fixes.',
  },
  {
    step: '07',
    title: 'Revisit concepts that need improvement',
    detail:
      'Missed concepts and weak areas surface automatically inside your spaced Revision Queue.',
  },
] as const;

const PLANNED_TRACKS = [
  {
    name: 'TypeScript',
    summary:
      'Structural typing, narrowing, generics, variance, and practical API contract design.',
  },
  {
    name: 'React',
    summary:
      'Reconciliation, hooks rules internals, stale closures in effects, rendering stability, and state models.',
  },
  {
    name: 'Next.js',
    summary:
      'Server vs Client boundaries, streaming SSR, caching semantics, Server Actions, and metadata architecture.',
  },
  {
    name: 'Browser Internals',
    summary:
      'DOM/CSSOM construction, layout reflows, painting pipelines, compositing layers, and storage primitives.',
  },
  {
    name: 'Frontend Performance',
    summary:
      'Core Web Vitals (LCP, INP, CLS), bundle splitting, main-thread budgeting, and profiling bottlenecks.',
  },
  {
    name: 'Frontend Architecture',
    summary:
      'Feature isolation, state management tradeoffs, error boundaries, and resilient network layers.',
  },
] as const;

const AUDIENCE_PROFILES = [
  {
    title: 'Developers building rock-solid JavaScript fundamentals',
    detail:
      'Ideal if you can build components today but still hesitate on closures, prototypes, `this`, or the Event Loop.',
  },
  {
    title: 'React developers seeking deeper runtime intuition',
    detail:
      'Learn the JS reference and closure mechanics behind stale hooks, re-renders, and immutable state updates.',
  },
  {
    title: 'Next.js builders tightening architecture & data safety',
    detail:
      'Connect async ordering, race prevention, and client/server code discipline directly to production reliability.',
  },
  {
    title: 'Developers preparing for hands-on technical interviews',
    detail:
      'Practice predicting execution output, spotting subtle async bugs, and coding utilities without passive guesswork.',
  },
  {
    title: 'Frontend engineers strengthening core principles',
    detail:
      'Structured active recall and Web-Worker builds reinforce concepts instead of letting them fade over time.',
  },
] as const;

export default function LandingPage() {
  const nav = getPublicSidebarNav();
  const totalQuestions = ALL_CONTENT_BUNDLES.reduce(
    (sum, bundle) => sum + bundle.questions.length,
    0
  );

  const structuredData = [
    {
      '@context': 'https://schema.org',
      '@type': 'WebSite',
      name: SITE_NAME,
      url: canonicalUrl('/'),
      description:
        'Practical frontend engineering learning platform focused on JavaScript runtime internals, interactive visualizers, and tested challenges.',
    },
    {
      '@context': 'https://schema.org',
      '@type': 'Course',
      name: 'Frontend Mastery Lab — JavaScript Core & Async Engineering',
      description: `Interactive curriculum covering ${nav.totalTopics} JavaScript chapters across ${nav.modules.length} modules with ${totalQuestions} recall questions and ${nav.totalProjects} tested real-world builds.`,
      provider: {
        '@type': 'Organization',
        name: SITE_NAME,
        url: canonicalUrl('/'),
      },
      hasCourseInstance: {
        '@type': 'CourseInstance',
        courseMode: 'online',
      },
    },
  ];

  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <JsonLd data={structuredData} />
      <PublicNavbar />

      <main className="flex-1">
        {/* Hero */}
        <section className="border-b border-border bg-surface">
          <div className="mx-auto grid w-full max-w-[1760px] gap-10 px-5 py-14 sm:px-8 lg:grid-cols-[1fr_1.15fr] lg:items-center lg:gap-14 lg:px-12 xl:px-16 lg:py-20">
            <div className="space-y-6">
              <div className="inline-flex items-center gap-2 rounded-full border border-border bg-surface-subtle/60 px-3 py-1 font-mono text-[11px] text-muted-foreground">
                <span className="h-1.5 w-1.5 rounded-full bg-accent" />
                <span>
                  {nav.totalTopics} Interactive JS Chapters · {nav.totalProjects}{' '}
                  Worker-Tested Builds
                </span>
              </div>

              <h1 className="text-3xl font-semibold tracking-tight text-foreground sm:text-4xl lg:text-[42px] lg:leading-[1.14]">
                Stop Memorizing Frontend. Start Understanding It.
              </h1>

              <p className="max-w-xl text-sm leading-relaxed text-muted-foreground sm:text-base">
                Learn JavaScript, React, and Next.js through interactive
                experiments, real-world challenges, and explanations that help
                you understand how things actually work.
              </p>

              <div className="flex flex-wrap items-center gap-3">
                <Link
                  href="/register"
                  className="inline-flex h-10 items-center gap-2 rounded-md bg-accent px-5 text-xs font-semibold text-accent-foreground transition-opacity hover:opacity-90"
                >
                  <span>Start Learning</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
                <Link
                  href="#roadmap"
                  className="inline-flex h-10 items-center gap-2 rounded-md border border-border bg-surface px-5 text-xs font-medium text-foreground transition-colors hover:bg-surface-subtle"
                >
                  <Compass className="h-3.5 w-3.5 text-accent" />
                  <span>Explore the Roadmap</span>
                </Link>
              </div>

              <p className="text-xs text-muted-foreground">
                Prefer to look inside first?{' '}
                <Link
                  href="/dashboard"
                  className="font-medium text-foreground underline underline-offset-2 hover:text-accent"
                >
                  Enter the workspace immediately as Guest
                </Link>{' '}
                without creating an account.
              </p>
            </div>

            <HeroExecutionPreviewClient />
          </div>
        </section>

        {/* The Problem */}
        <section className="mx-auto w-full max-w-[1760px] px-5 py-14 sm:px-8 lg:px-12 xl:px-16">
          <div className="grid gap-10 lg:grid-cols-[0.82fr_1.18fr] lg:items-start">
            <div className="space-y-3">
              <Badge variant="outline">Why Concepts Fail to Stick</Badge>
              <h2 className="text-2xl font-semibold tracking-tight text-foreground">
                Syntax is easy to look up. Runtime behavior is not.
              </h2>
              <p className="text-xs leading-relaxed text-muted-foreground sm:text-sm">
                Developers rarely run out of tutorials. They get stuck when code
                behaves differently in production than it appeared in slides.
              </p>
            </div>

            <ul className="divide-y divide-border rounded-md border border-border bg-surface">
              {DEVELOPER_PROBLEMS.map((problem, index) => (
                <li
                  key={problem}
                  className="flex items-start gap-3 px-4 py-3 text-xs leading-relaxed text-foreground sm:text-sm"
                >
                  <span className="mt-0.5 font-mono text-[11px] font-semibold text-accent">
                    0{index + 1}
                  </span>
                  <span>{problem}</span>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* The Learning Approach */}
        <section
          id="how-it-works"
          className="border-y border-border bg-surface-subtle/40"
        >
          <div className="mx-auto w-full max-w-[1760px] space-y-8 px-5 py-14 sm:px-8 lg:px-12 xl:px-16">
            <div className="max-w-2xl space-y-2">
              <Badge variant="accent">How Frontend Mastery Lab Works</Badge>
              <h2 className="text-2xl font-semibold tracking-tight text-foreground">
                A Connected 7-Step Understanding Loop
              </h2>
              <p className="text-xs leading-relaxed text-muted-foreground sm:text-sm">
                Every chapter follows a deliberate sequence from real-world
                problem to mental model, hands-on verification, and spaced
                revision.
              </p>
            </div>

            <div className="grid gap-px overflow-hidden rounded-md border border-border bg-border sm:grid-cols-2 lg:grid-cols-4">
              {LEARNING_STEPS.map((item) => (
                <div
                  key={item.step}
                  className="flex flex-col justify-between gap-2 bg-surface p-4"
                >
                  <div className="space-y-2">
                    <span className="inline-block font-mono text-[11px] font-semibold text-accent">
                      Step {item.step}
                    </span>
                    <h3 className="text-xs font-semibold leading-snug text-foreground sm:text-sm">
                      {item.title}
                    </h3>
                  </div>
                  <p className="text-xs leading-relaxed text-muted-foreground">
                    {item.detail}
                  </p>
                </div>
              ))}
              <div className="flex flex-col justify-between gap-3 bg-surface-subtle/70 p-4">
                <div className="space-y-1.5">
                  <span className="font-mono text-[11px] font-semibold text-accent">
                    Loop Continuously
                  </span>
                  <h3 className="text-xs font-semibold text-foreground sm:text-sm">
                    Turn weak areas into strengths
                  </h3>
                  <p className="text-xs leading-relaxed text-muted-foreground">
                    Practice drills prioritize missed concepts rather than
                    repeating questions you already know.
                  </p>
                </div>
                <Link
                  href="/revision"
                  className="inline-flex items-center gap-1 text-xs font-medium text-accent hover:underline"
                >
                  <span>Inspect Revision Queue</span>
                  <ArrowRight className="h-3 w-3" />
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* Interactive Product Preview */}
        <section
          id="features"
          className="mx-auto w-full max-w-[1760px] space-y-6 px-5 py-14 sm:px-8 lg:px-12 xl:px-16"
        >
          <div className="max-w-2xl space-y-2">
            <Badge variant="outline">Interactive Workspace Preview</Badge>
            <h2 className="text-2xl font-semibold tracking-tight text-foreground">
              Explore the Tools Before Opening a Chapter
            </h2>
            <p className="text-xs leading-relaxed text-muted-foreground sm:text-sm">
              Switch through live previews of our runtime labs, practice
              drills, and lazy-loaded code playground below.
            </p>
          </div>

          <LandingProductPreviewClient
            totalTopics={nav.totalTopics}
            totalQuestions={totalQuestions}
            totalProjects={nav.totalProjects}
          />
        </section>

        {/* Learning Roadmap (Driven from Live Curriculum Registry) */}
        <section
          id="roadmap"
          className="border-y border-border bg-surface"
        >
          <div className="mx-auto w-full max-w-[1760px] space-y-8 px-5 py-14 sm:px-8 lg:px-12 xl:px-16">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div className="max-w-2xl space-y-2">
                <Badge variant="accent">Curriculum Roadmap</Badge>
                <h2 className="text-2xl font-semibold tracking-tight text-foreground">
                  Structured Tracks From JS Internals to Full Architecture
                </h2>
                <p className="text-xs leading-relaxed text-muted-foreground sm:text-sm">
                  Published JavaScript chapters link directly to live
                  interactive pages. Upcoming tracks are labeled transparently
                  with zero fabricated metrics.
                </p>
              </div>

              <Link
                href="/dashboard"
                className="inline-flex items-center gap-1.5 text-xs font-medium text-accent hover:underline"
              >
                <span>Open Interactive Dashboard</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>

            {/* Live Available Weeks & Modules */}
            <div className="space-y-6">
              {nav.weeks.map((week) => (
                <div key={week.id} className="space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <Layers className="h-4 w-4 text-accent" />
                      <h3 className="text-sm font-semibold text-foreground sm:text-base">
                        JavaScript Core · {week.title}
                      </h3>
                      <Badge variant="success" className="text-[10px]">
                        Available Now
                      </Badge>
                    </div>
                    <span className="font-mono text-[11px] text-muted-foreground">
                      {week.modules.length} modules ·{' '}
                      {week.modules.reduce((acc, m) => acc + m.topics.length, 0)}{' '}
                      chapters
                    </span>
                  </div>

                  <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
                    {week.modules.map((mod) => (
                      <div
                        key={mod.id}
                        className="rounded-md border border-border bg-background p-4 space-y-2.5"
                      >
                        <div className="flex items-center justify-between">
                          <span className="font-mono text-[11px] font-semibold text-accent">
                            {mod.code}
                          </span>
                          <span className="font-mono text-[11px] text-muted-foreground">
                            {mod.topics.length} topics
                          </span>
                        </div>
                        <h4 className="text-xs font-semibold text-foreground sm:text-sm">
                          {mod.title}
                        </h4>
                        <ul className="space-y-1">
                          {mod.topics.map((topic) => (
                            <li key={topic.id}>
                              <Link
                                href={topic.href}
                                className="flex items-center justify-between gap-2 rounded-xs px-1.5 py-1 text-xs text-muted-foreground transition-colors hover:bg-surface-subtle hover:text-foreground"
                              >
                                <span className="truncate">{topic.title}</span>
                                <ArrowRight className="h-3 w-3 shrink-0 opacity-60" />
                              </Link>
                            </li>
                          ))}
                        </ul>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>

            {/* Upcoming Scheduled Tracks (Honest Status) */}
            <div className="space-y-3 pt-2">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Upcoming Engineering Tracks (In Development)
              </h3>
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {PLANNED_TRACKS.map((track) => (
                  <div
                    key={track.name}
                    className="rounded-md border border-dashed border-border bg-surface-subtle/35 p-4 space-y-1.5"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <h4 className="text-xs font-semibold text-foreground">
                        {track.name}
                      </h4>
                      <Badge variant="outline" className="text-[10px]">
                        In Development
                      </Badge>
                    </div>
                    <p className="text-xs leading-relaxed text-muted-foreground">
                      {track.summary}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Practical Learning Features Summary */}
        <section className="mx-auto w-full max-w-[1760px] space-y-6 px-5 py-14 sm:px-8 lg:px-12 xl:px-16">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div className="max-w-2xl space-y-2">
              <Badge variant="outline">What You Practice With</Badge>
              <h2 className="text-2xl font-semibold tracking-tight text-foreground">
                Real Tools Over Static Flashcards
              </h2>
            </div>
            <Link
              href="/features"
              className="inline-flex items-center gap-1.5 text-xs font-medium text-accent hover:underline"
            >
              <span>Inspect All Features</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {[
              {
                icon: BookOpen,
                title: 'Interactive visual learning',
                copy: `Visual scope chains, prototype links, Event Loop queues, and heap reachability graphs across ${nav.totalTopics} chapters.`,
              },
              {
                icon: Code2,
                title: 'Real-world coding challenges',
                copy: `${ALL_CHALLENGES.length} browser-executed coding & prediction challenges plus ${nav.totalProjects} multi-test utility builds.`,
              },
              {
                icon: Brain,
                title: 'Randomized 5-question practice sessions',
                copy: `Balanced 5-question drills drawn server-side from ${totalQuestions} questions with answer keys isolated from client bundles.`,
              },
              {
                icon: Terminal,
                title: 'Debugging & output prediction',
                copy: 'Diagnose TDZ bugs, stale `this` bindings, shallow mutations, and out-of-order async updates directly in code.',
              },
              {
                icon: Hammer,
                title: 'Isolated Web Worker code runner',
                copy: 'Run custom JavaScript snippets safely in a dedicated browser Web Worker with Expected vs Actual assertion diffs.',
              },
              {
                icon: RefreshCw,
                title: 'Spaced revision & weak concepts',
                copy: 'Automatically queues missed quiz concepts, incomplete challenges, and scheduled review dates on `/revision`.',
              },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="rounded-md border border-border bg-surface p-4 space-y-2"
                >
                  <div className="flex items-center gap-2 text-foreground">
                    <Icon className="h-4 w-4 text-accent" />
                    <h3 className="text-xs font-semibold sm:text-sm">
                      {item.title}
                    </h3>
                  </div>
                  <p className="text-xs leading-relaxed text-muted-foreground">
                    {item.copy}
                  </p>
                </div>
              );
            })}
          </div>
        </section>

        {/* Who Is It For? */}
        <section className="border-t border-border bg-surface-subtle/40">
          <div className="mx-auto w-full max-w-[1760px] space-y-6 px-5 py-14 sm:px-8 lg:px-12 xl:px-16">
            <div className="max-w-2xl space-y-2">
              <Badge variant="outline">Built For Working &amp; Aspiring Engineers</Badge>
              <h2 className="text-2xl font-semibold tracking-tight text-foreground">
                Who Frontend Mastery Lab Helps Most
              </h2>
              <p className="text-xs leading-relaxed text-muted-foreground sm:text-sm">
                Our material assumes basic JavaScript familiarity and focuses on
                helping developers turn syntax knowledge into genuine debugging
                and architectural skill.
              </p>
            </div>

            <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
              {AUDIENCE_PROFILES.map((item) => (
                <div
                  key={item.title}
                  className="rounded-md border border-border bg-surface p-4 space-y-1.5"
                >
                  <div className="flex items-start gap-2">
                    <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-500" />
                    <h3 className="text-xs font-semibold text-foreground sm:text-sm">
                      {item.title}
                    </h3>
                  </div>
                  <p className="pl-5 text-xs leading-relaxed text-muted-foreground">
                    {item.detail}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Final CTA */}
        <section className="border-t border-border bg-surface">
          <div className="mx-auto flex w-full max-w-[1760px] flex-col items-center space-y-4 px-5 py-16 text-center sm:px-8 lg:px-12 xl:px-16">
            <h2 className="text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
              Build Understanding. Write Better Frontend Code.
            </h2>
            <p className="max-w-xl text-xs leading-relaxed text-muted-foreground sm:text-sm">
              Start exploring concepts, experiment with code, and develop the
              engineering skills needed to build better applications.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
              <Link
                href="/register"
                className="inline-flex h-10 items-center gap-2 rounded-md bg-accent px-6 text-xs font-semibold text-accent-foreground transition-opacity hover:opacity-90"
              >
                <span>Start Learning</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
              <Link
                href="/login"
                className="inline-flex h-10 items-center rounded-md border border-border bg-surface-subtle px-5 text-xs font-medium text-foreground hover:bg-surface"
              >
                Sign In to Existing Account
              </Link>
            </div>
          </div>
        </section>
      </main>

      <PublicFooter />
    </div>
  );
}
