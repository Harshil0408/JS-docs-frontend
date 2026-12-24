import Link from 'next/link';
import {
  ArrowRight,
  Award,
  BookOpen,
  Brain,
  Bug,
  ChevronDown,
  Cpu,
  FileBarChart2,
  Hammer,
  Layers,
  RefreshCw,
  Terminal,
  Zap,
} from 'lucide-react';
import type { Metadata } from 'next';
import { PublicFooter } from '@/components/marketing/PublicFooter';
import { PublicNavbar } from '@/components/marketing/PublicNavbar';
import { JsonLd } from '@/components/shared/JsonLd';
import { Badge } from '@/components/ui/badge';
import { ALL_CHALLENGES } from '@/config/challenges';
import { ALL_CONTENT_BUNDLES } from '@/content';
import { getAllBlogPosts } from '@/content/blog/posts';
import { DailyPuzzleCardClient } from '@/features/engagement/components/DailyPuzzleCardClient';
import { DAILY_JS_PUZZLES } from '@/features/engagement/data/daily-puzzles';
import { LIVE_BUG_SCENARIOS } from '@/features/engagement/data/live-bugs';
import { HeroExecutionPreviewClient } from '@/features/marketing/components/HeroExecutionPreviewClient';
import { LandingProductPreviewLazy } from '@/features/marketing/components/LandingProductPreviewLazy';
import {
  canonicalUrl,
  SITE_NAME,
  stripMarkdownPlainText,
} from '@/lib/seo/metadata';
import {
  buildFaqSchema,
  buildOrganizationSchema,
  buildSiteNavigationSchema,
  buildWebSiteSchema,
} from '@/lib/seo/schema';
import { getPublicSidebarNav } from '@/server/services/curriculum.service';

export const metadata: Metadata = {
  title: {
    absolute: `${SITE_NAME} — Stop Memorizing Frontend. Start Understanding It.`,
  },
  description:
    'Learn JavaScript from first principles. Read editable docs, run code in browser Web Workers, step through runtime visualizers, and retain concepts with spaced recall.',
  alternates: {
    canonical: '/',
  },
  openGraph: {
    type: 'website',
    title: `${SITE_NAME} — Stop Memorizing Frontend. Start Understanding It.`,
    description:
      '124 interactive JavaScript lessons, 30 runtime visualizers, 42 coding challenges, 11 real-world builds, and 929 practice questions.',
    url: canonicalUrl('/'),
  },
  twitter: {
    card: 'summary_large_image',
    title: `${SITE_NAME} — Interactive JavaScript Engineering Lab`,
    description:
      'Read editable JavaScript docs, step through execution visualizers, debug live widgets, and practice with 929 verified questions.',
  },
};

const PAIN_POINTS = [
  {
    code: '01',
    problem: 'Tutorial bingeing that fades in a week',
    detail:
      'Watching hours of videos feels productive until you open a blank editor and cannot write a function from scratch.',
    payoff: 'Every lesson pairs short prose with code you edit and run inline.',
  },
  {
    code: '02',
    problem: 'Stale closures and async race conditions',
    detail:
      'Guessing why a state value is outdated or why a Promise resolves out of order wastes hours in real apps.',
    payoff: 'Step through Call Stack frames, Lexical Environments, and Event Loop queues tick by tick.',
  },
  {
    code: '03',
    problem: 'Blanking out in technical interviews',
    detail:
      'Knowing syntax is not enough when asked to predict output, diagnose a subtle bug, or implement debounce.',
    payoff: 'Practice output prediction, bug diagnosis, and tested utility builds before interview day.',
  },
] as const;

const SESSION_STEPS = [
  {
    step: '01',
    title: 'Read at your depth',
    description:
      'Start in Essentials for clear intuition and syntax, or switch to Deep Dive for engine internals and edge cases.',
  },
  {
    step: '02',
    title: 'Run and edit inline',
    description:
      'Modify any example directly inside the page and execute it in an isolated browser Web Worker with a 2-second timeout.',
  },
  {
    step: '03',
    title: 'Watch the engine execute',
    description:
      'Open the step-through visualizer on execution-heavy topics to inspect stack frames, scopes, and heap references.',
  },
  {
    step: '04',
    title: 'Quiz five questions',
    description:
      'Answer five randomized questions with shuffled options. Anything you miss enters your Spaced Revision queue.',
  },
] as const;

const DIFFERENTIATORS = [
  {
    icon: Terminal,
    title: 'Inline Web Worker execution',
    description:
      'Every lesson embeds an editable runner with plain-English error hints, so you test ideas without leaving the page.',
    stat: '124 lessons with runnable examples',
  },
  {
    icon: Cpu,
    title: 'Acorn AST step-through engine',
    description:
      'An in-browser interpreter exposes Creation Phase, TDZ, Scope Chains, and Heap GC reachability rather than static diagrams.',
    stat: '30 interactive visualizer labs',
  },
  {
    icon: Bug,
    title: 'Live Break and Fix Bug Lab',
    description:
      'Click real broken frontend widgets in a sandboxed iframe, patch the JavaScript, and verify the fix against automated checks.',
    stat: `${LIVE_BUG_SCENARIOS.length} sandboxed UI bug scenarios`,
  },
  {
    icon: RefreshCw,
    title: 'Closed-loop spaced recall',
    description:
      'Missed questions from lesson quizzes and 60s Blitz rounds automatically feed your filterable Revision queue and Mistakes Log.',
    stat: '1d → 3d → 7d → 14d review intervals',
  },
] as const;

const AUDIENCE_ENTRIES = [
  {
    role: 'Absolute beginner',
    description:
      'Start from programming logic, variables, and control flow with plain-English explanations and zero assumed jargon.',
    ctaLabel: 'Start Lesson 1',
    href: '/javascript/what-is-programming',
    ariaLabel: 'Start Lesson 1 for absolute beginners',
  },
  {
    role: 'Working JS or React developer',
    description:
      'Close stubborn gaps in closures, this binding, prototypes, memory references, Promises, and the Event Loop.',
    ctaLabel: 'Open Closures Lab',
    href: '/javascript/closures-lexical-env',
    ariaLabel: 'Open the Closures and Lexical Environment lesson',
  },
  {
    role: 'Interview preparation',
    description:
      'Implement production utilities like debounce, deepClone, and EventEmitter against automated Web Worker test suites.',
    ctaLabel: 'Explore 11 Real-World Builds',
    href: '/projects',
    ariaLabel: 'Explore 11 real-world JavaScript utility builds',
  },
] as const;

const PLANNED_TRACKS = [
  {
    name: 'TypeScript',
    focus: 'Type narrowing, generics, utility types, and API contracts.',
  },
  {
    name: 'React',
    focus: 'Reconciliation, hooks internals, effects, and state modeling.',
  },
  {
    name: 'Next.js',
    focus: 'App Router, Server and Client boundaries, caching, and actions.',
  },
] as const;

const FAQ_ITEMS = [
  {
    question: 'Is Mastery Lab free?',
    answer:
      'Yes. All 124 JavaScript lessons, 30 interactive visualizers, 42 coding challenges, 11 real-world builds, 929 practice questions, Daily JS, Quick Feed, 60s Blitz, and Live Bug Lab are free and open.',
  },
  {
    question: 'Do I need an account to start learning?',
    answer:
      'No. You can read every lesson, run code, complete quizzes, and play 60s Blitz as a guest immediately. Creating a free account with email, Google, or GitHub lets you sync progress across devices.',
  },
  {
    question: 'How is my code run safely in the browser?',
    answer:
      'JavaScript examples and challenge suites execute inside isolated browser Web Workers with a 2-second timeout to stop infinite loops. DOM Playground and Live Bug Lab widgets run inside sandboxed iframes.',
  },
  {
    question: 'Is my data private and can I export it?',
    answer:
      'Yes. The platform uses zero third-party ad or analytics trackers. You can export your full progress as JSON, manage optional consent toggles, or delete your account anytime from Settings and the Privacy Rights portal.',
  },
  {
    question: 'What is covered today versus what is planned?',
    answer:
      'Today, the complete 9-stage JavaScript curriculum is live (21 concept groups, 124 lessons, 929 questions, 42 challenges, 11 builds, 15 daily puzzles, and 6 live bug labs). TypeScript, React, and Next.js tracks are planned.',
  },
  {
    question: 'Is this suitable for absolute beginners?',
    answer:
      'Yes. 67 of the 124 lessons are written at the beginner level, starting with What Is Programming, pseudocode, and basic syntax. Every lesson also offers an Essentials view so beginners are not overwhelmed.',
  },
] as const;

export default function LandingPage() {
  const nav = getPublicSidebarNav();
  const totalQuestions = ALL_CONTENT_BUNDLES.reduce(
    (sum, bundle) => sum + bundle.questions.length,
    0
  );
  const totalInteractiveLabs = nav.modules.reduce(
    (sum, mod) => sum + mod.topics.filter((t) => Boolean(t.labKind)).length,
    0
  );
  const featuredGuides = getAllBlogPosts().slice(0, 6);

  const pillars = [
    {
      icon: BookOpen,
      title: 'Live editable docs',
      benefit:
        'Read structured explanations and modify every example inline without switching tabs.',
      metric: `${nav.totalTopics} interactive lessons`,
      href: '/javascript',
      linkLabel: 'Open JavaScript docs',
    },
    {
      icon: Cpu,
      title: 'Step-through visualizers',
      benefit:
        'Inspect Call Stack frames, Lexical Environments, Heap references, and async queues step by step.',
      metric: `${totalInteractiveLabs} visualizer labs`,
      href: '/javascript/closures-lexical-env',
      linkLabel: 'Try the Closures visualizer',
    },
    {
      icon: Brain,
      title: 'Adaptive 5-question practice',
      benefit:
        'Build real recall with shuffled options, output prediction, bug spotting, and server-side grading.',
      metric: `${totalQuestions} verified questions`,
      href: '/feed',
      linkLabel: 'Open Quick-Fire Feed',
    },
    {
      icon: Hammer,
      title: 'Worker-tested builds',
      benefit:
        'Implement real JavaScript utilities and verify edge cases against automated browser test suites.',
      metric: `${ALL_CHALLENGES.length} challenges · ${nav.totalProjects} builds`,
      href: '/projects',
      linkLabel: 'Browse real-world builds',
    },
  ] as const;

  const structuredData = [
    buildOrganizationSchema(
      'Interactive JavaScript engineering learning platform with editable documentation, runtime visualizers, Web Worker challenges, and spaced recall.'
    ),
    buildWebSiteSchema(
      'Learn JavaScript from first principles through 124 interactive lessons, 30 runtime visualizers, 42 coding challenges, 11 real-world builds, and 929 practice questions.'
    ),
    buildSiteNavigationSchema([
      {
        name: 'JavaScript Docs',
        pathname: '/javascript',
        description: 'Complete 9-stage, 124-lesson interactive JavaScript curriculum.',
      },
      {
        name: 'Engineering Blog',
        pathname: '/blog',
        description: '18 deep-dive JavaScript guides, output challenges, and interview explanations.',
      },
      {
        name: 'Real-World Builds',
        pathname: '/projects',
        description: '11 JavaScript utility projects tested in isolated browser Web Workers.',
      },
      {
        name: 'Quick-Fire Feed & 60s Blitz',
        pathname: '/feed',
        description: '732 rapid-fire JavaScript quiz cards and timed 60-second Blitz rounds.',
      },
      {
        name: 'Live Bug Lab',
        pathname: '/bug-lab',
        description: 'Debug 6 broken frontend widgets live in sandboxed iframes.',
      },
      {
        name: 'Daily JS Puzzle',
        pathname: '/daily',
        description: 'One daily 60-second JavaScript output prediction brainteaser.',
      },
    ]),
    buildFaqSchema([...FAQ_ITEMS]),
  ];

  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <JsonLd data={structuredData} />
      <PublicNavbar />

      <main id="main-content" className="flex-1">
        {/* 1. Hero */}
        <section className="border-b border-border bg-surface">
          <div className="mx-auto grid w-full max-w-[1440px] gap-10 px-5 py-12 sm:px-8 lg:grid-cols-[1fr_1.1fr] lg:items-center lg:gap-12 lg:px-12 lg:py-20">
            <div className="space-y-6">
              <p className="font-mono text-[11px] font-semibold uppercase tracking-wider text-accent">
                JavaScript Engineering Lab
              </p>

              <h1 className="text-3xl font-semibold tracking-tight text-foreground sm:text-4xl lg:text-[42px] lg:leading-[1.12]">
                Stop Memorizing Frontend. Start Understanding It.
              </h1>

              <p className="max-w-xl text-sm leading-relaxed text-muted-foreground sm:text-base">
                Read clear JavaScript docs, run and edit code inline, visualize
                how the engine executes it, and retain every concept with spaced
                recall.
              </p>

              <div className="flex flex-wrap items-center gap-3">
                <Link
                  href="/javascript/what-is-programming"
                  aria-label="Start Lesson 1: What Is Programming"
                  className="inline-flex h-10 items-center gap-2 rounded-md bg-accent px-4 text-xs font-semibold text-accent-foreground transition-opacity hover:opacity-90"
                >
                  <span>Start Lesson 1</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
                <Link
                  href="/feed"
                  aria-label="Try a 60-second JavaScript Blitz quiz"
                  className="inline-flex h-10 items-center gap-2 rounded-md border border-border bg-background px-4 text-xs font-semibold text-foreground transition-colors hover:bg-surface-subtle"
                >
                  <Zap className="h-3.5 w-3.5 text-accent" />
                  <span>Try a 60s Blitz</span>
                </Link>
              </div>

              <p className="font-mono text-[11px] text-muted-foreground">
                {nav.totalTopics} lessons · {ALL_CHALLENGES.length} challenges ·{' '}
                {totalQuestions} questions · free, no account required
              </p>
            </div>

            <HeroExecutionPreviewClient />
          </div>
        </section>

        {/* 2. The Problem */}
        <section className="mx-auto w-full max-w-[1440px] space-y-8 px-5 py-16 sm:px-8 lg:px-12">
          <div className="max-w-2xl space-y-2">
            <p className="font-mono text-[11px] font-semibold uppercase tracking-wider text-accent">
              Why Concepts Fade
            </p>
            <h2 className="text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
              Syntax is easy to look up. Runtime behavior is not.
            </h2>
          </div>

          <div className="grid gap-4 md:grid-cols-3">
            {PAIN_POINTS.map((item) => (
              <div
                key={item.code}
                className="flex flex-col justify-between gap-4 rounded-lg border border-border bg-surface p-5"
              >
                <div className="space-y-2">
                  <span className="font-mono text-[11px] font-semibold text-muted-foreground">
                    {item.code}
                  </span>
                  <h3 className="text-sm font-semibold text-foreground">
                    {item.problem}
                  </h3>
                  <p className="text-xs leading-relaxed text-muted-foreground">
                    {item.detail}
                  </p>
                </div>
                <p className="border-t border-border/70 pt-3 text-xs font-medium text-foreground">
                  {item.payoff}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* 3. How a 10-Minute Session Works */}
        <section
          id="how-it-works"
          className="border-y border-border bg-surface-subtle/35"
        >
          <div className="mx-auto w-full max-w-[1440px] space-y-8 px-5 py-16 sm:px-8 lg:px-12">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div className="max-w-2xl space-y-2">
                <p className="font-mono text-[11px] font-semibold uppercase tracking-wider text-accent">
                  The Learning Loop
                </p>
                <h2 className="text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
                  How a 10-minute session works
                </h2>
              </div>
              <Link
                href="/javascript/closures-lexical-env"
                aria-label="Open a sample JavaScript lesson"
                className="inline-flex items-center gap-1.5 text-xs font-medium text-accent hover:underline"
              >
                <span>See a full lesson</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>

            <ol className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {SESSION_STEPS.map((item) => (
                <li
                  key={item.step}
                  className="rounded-lg border border-border bg-surface p-5 space-y-2.5"
                >
                  <span className="inline-flex h-6 items-center rounded-sm border border-accent/30 bg-accent/10 px-2 font-mono text-[11px] font-semibold text-accent">
                    Step {item.step}
                  </span>
                  <h3 className="text-sm font-semibold text-foreground">
                    {item.title}
                  </h3>
                  <p className="text-xs leading-relaxed text-muted-foreground">
                    {item.description}
                  </p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* 4. Four Pillars */}
        <section className="mx-auto w-full max-w-[1440px] space-y-8 px-5 py-16 sm:px-8 lg:px-12">
          <div className="max-w-2xl space-y-2">
            <p className="font-mono text-[11px] font-semibold uppercase tracking-wider text-accent">
              Four Core Tools
            </p>
            <h2 className="text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
              Everything connected in one workspace
            </h2>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            {pillars.map((pillar) => {
              const Icon = pillar.icon;
              return (
                <div
                  key={pillar.title}
                  className="flex flex-col justify-between gap-4 rounded-lg border border-border bg-surface p-6"
                >
                  <div className="space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex h-8 w-8 items-center justify-center rounded-md border border-border bg-surface-subtle text-accent">
                        <Icon className="h-4 w-4" />
                      </div>
                      <span className="font-mono text-[11px] text-muted-foreground">
                        {pillar.metric}
                      </span>
                    </div>
                    <h3 className="text-base font-semibold tracking-tight text-foreground">
                      {pillar.title}
                    </h3>
                    <p className="text-xs leading-relaxed text-muted-foreground sm:text-sm">
                      {pillar.benefit}
                    </p>
                  </div>

                  <div className="border-t border-border/60 pt-3">
                    <Link
                      href={pillar.href}
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-accent hover:underline"
                    >
                      <span>{pillar.linkLabel}</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* 5. Interactive Product Preview (Lazy-Loaded Below the Fold) */}
        <section
          id="preview"
          className="border-y border-border bg-surface-subtle/35"
        >
          <div className="mx-auto w-full max-w-[1440px] space-y-6 px-5 py-16 sm:px-8 lg:px-12">
            <div className="max-w-2xl space-y-2">
              <p className="font-mono text-[11px] font-semibold uppercase tracking-wider text-accent">
                Live Preview
              </p>
              <h2 className="text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
                Try the workspace before opening a chapter
              </h2>
              <p className="text-xs leading-relaxed text-muted-foreground sm:text-sm">
                Switch between the runtime stepper, a sample recall check, and
                the browser worker runner below.
              </p>
            </div>

            <LandingProductPreviewLazy
              totalTopics={nav.totalTopics}
              totalQuestions={totalQuestions}
              totalProjects={nav.totalProjects}
            />
          </div>
        </section>

        {/* 6. Differentiators + Bug Lab & Blitz Report Callout */}
        <section className="mx-auto w-full max-w-[1440px] space-y-8 px-5 py-16 sm:px-8 lg:px-12">
          <div className="max-w-2xl space-y-2">
            <p className="font-mono text-[11px] font-semibold uppercase tracking-wider text-accent">
              What Makes It Different
            </p>
            <h2 className="text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
              Built for active debugging, not passive reading
            </h2>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {DIFFERENTIATORS.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="flex flex-col justify-between gap-4 rounded-lg border border-border bg-surface p-5"
                >
                  <div className="space-y-2.5">
                    <Icon className="h-4 w-4 text-accent" />
                    <h3 className="text-sm font-semibold text-foreground">
                      {item.title}
                    </h3>
                    <p className="text-xs leading-relaxed text-muted-foreground">
                      {item.description}
                    </p>
                  </div>
                  <p className="border-t border-border/60 pt-2.5 font-mono text-[11px] text-accent">
                    {item.stat}
                  </p>
                </div>
              );
            })}
          </div>

          {/* Dedicated Visual Callout: Live Bug Lab & 60s Blitz Reports */}
          <div className="grid gap-4 md:grid-cols-2">
            <div className="flex flex-col justify-between gap-4 rounded-lg border border-border bg-surface p-6">
              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <Bug className="h-4 w-4 text-accent" />
                  <Badge variant="outline" className="font-mono text-[10px]">
                    {LIVE_BUG_SCENARIOS.length} Live Widgets
                  </Badge>
                </div>
                <h3 className="text-base font-semibold text-foreground">
                  Break and Fix Live Bug Lab
                </h3>
                <p className="text-xs leading-relaxed text-muted-foreground">
                  Reproduce real frontend bugs in a live iframe—stale closure
                  counters, un-debounced search floods, shared cart mutations,
                  and async race conditions—then patch the code and run
                  automated verification.
                </p>
              </div>
              <Link
                href="/bug-lab"
                aria-label="Open the Live Bug Lab"
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-accent hover:underline"
              >
                <span>Open Live Bug Lab</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>

            <div className="flex flex-col justify-between gap-4 rounded-lg border border-border bg-surface p-6">
              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <FileBarChart2 className="h-4 w-4 text-accent" />
                  <Badge variant="outline" className="font-mono text-[10px]">
                    60-Second Blitz
                  </Badge>
                </div>
                <h3 className="text-base font-semibold text-foreground">
                  Detailed Post-Blitz Reports
                </h3>
                <p className="text-xs leading-relaxed text-muted-foreground">
                  Every 60-second Blitz round saves a full breakdown: accuracy
                  by difficulty, pace per card, missed concept tags, distractor
                  explanations, and an inline Worker runner to verify outputs.
                </p>
              </div>
              <Link
                href="/feed"
                aria-label="Try 60-Second Blitz Mode and Reports"
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-accent hover:underline"
              >
                <span>Start a 60s Blitz</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>
        </section>

        {/* 7. Who It's For */}
        <section className="border-y border-border bg-surface-subtle/35">
          <div className="mx-auto w-full max-w-[1440px] space-y-8 px-5 py-16 sm:px-8 lg:px-12">
            <div className="max-w-2xl space-y-2">
              <p className="font-mono text-[11px] font-semibold uppercase tracking-wider text-accent">
                Choose Your Starting Point
              </p>
              <h2 className="text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
                Pick the entry that matches your level
              </h2>
            </div>

            <div className="grid gap-4 md:grid-cols-3">
              {AUDIENCE_ENTRIES.map((entry) => (
                <div
                  key={entry.role}
                  className="flex flex-col justify-between gap-5 rounded-lg border border-border bg-surface p-6"
                >
                  <div className="space-y-2">
                    <h3 className="text-base font-semibold text-foreground">
                      {entry.role}
                    </h3>
                    <p className="text-xs leading-relaxed text-muted-foreground sm:text-sm">
                      {entry.description}
                    </p>
                  </div>
                  <Link
                    href={entry.href}
                    aria-label={entry.ariaLabel}
                    className="inline-flex h-9 w-fit items-center gap-1.5 rounded-md border border-border bg-background px-3.5 text-xs font-semibold text-foreground transition-colors hover:border-accent/60 hover:text-accent"
                  >
                    <span>{entry.ctaLabel}</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* 8. Curriculum Overview (9 Live Stages + Planned Tracks) */}
        <section
          id="journey"
          className="mx-auto w-full max-w-[1440px] space-y-8 px-5 py-16 sm:px-8 lg:px-12"
        >
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div className="max-w-2xl space-y-2">
              <p className="font-mono text-[11px] font-semibold uppercase tracking-wider text-accent">
                JavaScript Curriculum
              </p>
              <h2 className="text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
                Nine stages from basics to browser engineering
              </h2>
              <p className="text-xs leading-relaxed text-muted-foreground sm:text-sm">
                {nav.totalTopics} lessons across {nav.modules.length} concept
                groups (67 beginner, 51 intermediate, 6 advanced).
              </p>
            </div>
            <Link
              href="/javascript"
              aria-label="View the complete JavaScript curriculum"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-accent hover:underline"
            >
              <span>View full JavaScript curriculum</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <ol className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {nav.weeks.map((stage) => {
              const lessonCount = stage.modules.reduce(
                (sum, m) => sum + m.topics.length,
                0
              );
              return (
                <li key={stage.id}>
                  <Link
                    href={`/javascript/stages/${stage.slug}`}
                    className="flex h-full flex-col justify-between gap-3 rounded-lg border border-border bg-surface p-4 transition-colors hover:border-accent/50"
                  >
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between gap-2 font-mono text-[11px]">
                        <span className="font-semibold text-accent">
                          Stage {stage.number}
                        </span>
                        <span className="text-muted-foreground">
                          {stage.modules.length} groups · {lessonCount} lessons
                        </span>
                      </div>
                      <h3 className="text-sm font-semibold text-foreground">
                        {stage.title}
                      </h3>
                      <p className="line-clamp-2 text-xs leading-relaxed text-muted-foreground">
                        {stripMarkdownPlainText(stage.subtitle)}
                      </p>
                    </div>
                  </Link>
                </li>
              );
            })}
          </ol>

          <div className="rounded-lg border border-dashed border-border bg-surface-subtle/30 p-5">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-4">
              <div className="flex items-center gap-2">
                <Layers className="h-4 w-4 text-accent" />
                <h3 className="font-mono text-xs font-semibold uppercase tracking-wider text-foreground">
                  Planned: TypeScript, React, Next.js
                </h3>
              </div>
              <Badge variant="outline" className="text-[10px]">
                Planned
              </Badge>
            </div>
            <div className="grid gap-3 sm:grid-cols-3">
              {PLANNED_TRACKS.map((track) => (
                <div
                  key={track.name}
                  className="rounded-md border border-border/70 bg-surface/70 p-3.5 space-y-1"
                >
                  <p className="text-xs font-semibold text-foreground">
                    {track.name}
                  </p>
                  <p className="text-[11px] leading-relaxed text-muted-foreground">
                    {track.focus}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* Featured Deep-Dive Guides (Direct Internal Equity to High-Intent Blog Guides) */}
          <div className="space-y-4 pt-4">
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div className="space-y-1">
                <p className="font-mono text-[11px] font-semibold uppercase tracking-wider text-accent">
                  Deep-Dive Guides
                </p>
                <h3 className="text-lg font-semibold tracking-tight text-foreground">
                  Popular JavaScript explanations and output challenges
                </h3>
              </div>
              <Link
                href="/blog"
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-accent hover:underline"
              >
                <span>Read all {getAllBlogPosts().length} guides</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {featuredGuides.map((post) => (
                <Link
                  key={post.slug}
                  href={`/blog/${post.slug}`}
                  className="flex flex-col justify-between gap-2.5 rounded-lg border border-border bg-surface p-4 transition-colors hover:border-accent/50"
                >
                  <div className="space-y-1.5">
                    <span className="font-mono text-[10px] text-accent">
                      {post.category} · {post.readingMinutes} min read
                    </span>
                    <p className="text-xs font-semibold leading-snug text-foreground">
                      {post.title}
                    </p>
                  </div>
                  <span className="inline-flex items-center gap-1 text-[11px] font-medium text-muted-foreground">
                    <span>Read guide</span>
                    <ArrowRight className="h-3 w-3 text-accent" />
                  </span>
                </Link>
              ))}
            </div>
          </div>
        </section>

        {/* 9. Daily JS + Work-Break Row (Below the Fold, Lucide Icons Only) */}
        <section className="border-y border-border bg-surface-subtle/35">
          <div className="mx-auto w-full max-w-[1440px] space-y-6 px-5 py-16 sm:px-8 lg:px-12">
            <div className="max-w-2xl space-y-2">
              <p className="font-mono text-[11px] font-semibold uppercase tracking-wider text-accent">
                Short Daily Practice
              </p>
              <h2 className="text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
                Keep your reflexes sharp between tasks
              </h2>
            </div>

            <div className="grid gap-6 lg:grid-cols-[1.2fr_0.8fr] lg:items-start">
              <DailyPuzzleCardClient variant="embedded" />

              <div className="space-y-4 rounded-lg border border-border bg-surface p-5">
                <div className="space-y-1">
                  <p className="font-mono text-[11px] uppercase tracking-wider text-accent">
                    {DAILY_JS_PUZZLES.length} Daily Puzzles · Quick Drills
                  </p>
                  <h3 className="text-base font-semibold text-foreground">
                    Practice in two minutes
                  </h3>
                  <p className="text-xs leading-relaxed text-muted-foreground">
                    Jump into timed output drills, fix a live widget bug, or
                    download your verified skill card without committing an
                    hour.
                  </p>
                </div>

                <div className="grid gap-2.5">
                  <Link
                    href="/feed"
                    aria-label="Open Quick-Fire Code Feed and 60s Blitz"
                    className="flex items-center justify-between gap-2 rounded-md border border-border bg-background px-3.5 py-2.5 text-xs font-medium text-foreground transition-colors hover:border-accent/60"
                  >
                    <span className="inline-flex items-center gap-2">
                      <Zap className="h-3.5 w-3.5 text-accent" />
                      <span>Quick-Fire Code Feed and 60s Blitz</span>
                    </span>
                    <ArrowRight className="h-3.5 w-3.5 text-accent" />
                  </Link>
                  <Link
                    href="/bug-lab"
                    aria-label="Open Live Bug Lab"
                    className="flex items-center justify-between gap-2 rounded-md border border-border bg-background px-3.5 py-2.5 text-xs font-medium text-foreground transition-colors hover:border-accent/60"
                  >
                    <span className="inline-flex items-center gap-2">
                      <Bug className="h-3.5 w-3.5 text-accent" />
                      <span>Live Bug Lab ({LIVE_BUG_SCENARIOS.length} widgets)</span>
                    </span>
                    <ArrowRight className="h-3.5 w-3.5 text-accent" />
                  </Link>
                  <Link
                    href="/milestones"
                    aria-label="Open Mastery Milestones and PNG Skill Card"
                    className="flex items-center justify-between gap-2 rounded-md border border-border bg-background px-3.5 py-2.5 text-xs font-medium text-foreground transition-colors hover:border-accent/60"
                  >
                    <span className="inline-flex items-center gap-2">
                      <Award className="h-3.5 w-3.5 text-accent" />
                      <span>Mastery Milestones and PNG Skill Card</span>
                    </span>
                    <ArrowRight className="h-3.5 w-3.5 text-accent" />
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 10. FAQ Accordion (Accessible Native Details + FAQPage JSON-LD) */}
        <section
          id="faq"
          aria-labelledby="faq-heading"
          className="mx-auto w-full max-w-[1440px] space-y-8 px-5 py-16 sm:px-8 lg:px-12"
        >
          <div className="max-w-2xl space-y-2">
            <p className="font-mono text-[11px] font-semibold uppercase tracking-wider text-accent">
              Frequently Asked Questions
            </p>
            <h2
              id="faq-heading"
              className="text-2xl font-semibold tracking-tight text-foreground sm:text-3xl"
            >
              Common questions answered plainly
            </h2>
          </div>

          <div className="grid gap-3 md:grid-cols-2">
            {FAQ_ITEMS.map((item) => (
              <details
                key={item.question}
                className="group rounded-lg border border-border bg-surface p-4"
              >
                <summary className="flex cursor-pointer list-none items-center justify-between gap-3 text-sm font-semibold text-foreground select-none">
                  <span>{item.question}</span>
                  <ChevronDown className="h-4 w-4 shrink-0 text-muted-foreground transition-transform duration-150 group-open:rotate-180 motion-reduce:transition-none" />
                </summary>
                <p className="mt-2.5 border-t border-border/60 pt-2.5 text-xs leading-relaxed text-muted-foreground sm:text-[13px]">
                  {item.answer}
                </p>
              </details>
            ))}
          </div>
        </section>

        {/* 11. Final CTA */}
        <section className="border-t border-border bg-surface">
          <div className="mx-auto flex w-full max-w-[1440px] flex-col items-center space-y-5 px-5 py-16 text-center sm:px-8 lg:px-12">
            <h2 className="text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
              Start reading, running, and understanding JavaScript today.
            </h2>
            <p className="max-w-lg text-xs leading-relaxed text-muted-foreground sm:text-sm">
              No signup wall, no trackers, and no passive video playlists. Open
              Lesson 1 or test your reflexes in a 60-second Blitz.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-3">
              <Link
                href="/javascript/what-is-programming"
                aria-label="Start Lesson 1 now"
                className="inline-flex h-10 items-center gap-2 rounded-md bg-accent px-5 text-xs font-semibold text-accent-foreground transition-opacity hover:opacity-90"
              >
                <span>Start Lesson 1</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
              <Link
                href="/feed"
                aria-label="Try a 60-second Blitz now"
                className="inline-flex h-10 items-center gap-2 rounded-md border border-border bg-background px-5 text-xs font-semibold text-foreground transition-colors hover:bg-surface-subtle"
              >
                <Zap className="h-3.5 w-3.5 text-accent" />
                <span>Try a 60s Blitz</span>
              </Link>
            </div>
          </div>
        </section>
      </main>

      {/* 12. Public Footer */}
      <PublicFooter />
    </div>
  );
}
