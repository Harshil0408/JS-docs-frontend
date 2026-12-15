import Link from 'next/link';
import {
  ArrowRight,
  Brain,
  Check,
  Code2,
  Cpu,
  Hammer,
  Layers,
  Terminal,
  X,
} from 'lucide-react';
import type { Metadata } from 'next';
import { PublicFooter } from '@/components/marketing/PublicFooter';
import { PublicNavbar } from '@/components/marketing/PublicNavbar';
import { JsonLd } from '@/components/shared/JsonLd';
import { Badge } from '@/components/ui/badge';
import { ALL_CHALLENGES } from '@/config/challenges';
import { ALL_CONTENT_BUNDLES } from '@/content';
import { HeroExecutionPreviewClient } from '@/features/marketing/components/HeroExecutionPreviewClient';
import { LandingAuthCtaClient } from '@/features/marketing/components/LandingAuthCtaClient';
import { DailyPuzzleCardClient } from '@/features/engagement/components/DailyPuzzleCardClient';
import { FrostedCorners, WinterSparkles } from '@/features/winter-effects';
import { LandingProductPreviewClient } from '@/features/marketing/components/LandingProductPreviewClient';
import { canonicalUrl, SITE_NAME } from '@/lib/seo/metadata';
import { getPublicSidebarNav } from '@/server/services/curriculum.service';

export const metadata: Metadata = {
  title: {
    absolute: `${SITE_NAME} — Stop Memorizing Frontend. Start Understanding It.`,
  },
  description:
    'Master JavaScript from first principles through live editable code documentation, step-by-step runtime visualizers, isolated Web Worker builds, and adaptive 5-question recall drills.',
  alternates: {
    canonical: '/',
  },
  openGraph: {
    type: 'website',
    title: `${SITE_NAME} — Stop Memorizing Frontend. Start Understanding It.`,
    description:
      'Live editable JavaScript docs, interactive execution visualizers, Web Worker code challenges, and spaced recall drills.',
    url: canonicalUrl('/'),
  },
  twitter: {
    card: 'summary_large_image',
    title: `${SITE_NAME} — Practical Frontend Engineering`,
    description:
      'Understand how JavaScript, browsers, React, and Next.js actually execute internally.',
  },
};

const ENGINE_PILLARS = [
  {
    code: '01',
    icon: Terminal,
    title: 'Live Editable Docs, Not Static Walls of Text',
    description:
      'Every JavaScript concept pairs clear engineering prose with runnable examples you can edit and execute inline inside an isolated browser Web Worker.',
    highlight: 'Instant output + beginner-friendly error explanations',
  },
  {
    code: '02',
    icon: Cpu,
    title: 'Step-by-Step Runtime Visualizers',
    description:
      'Watch how the JavaScript engine actually evaluates your code—Call Stack frames, Lexical Environments, Heap object references, and Event Loop queues.',
    highlight: 'Trace creation vs execution phases tick by tick',
  },
  {
    code: '03',
    icon: Brain,
    title: 'Adaptive 5-Question Recall Drills',
    description:
      'Every chapter includes randomized 5-question sessions combining output prediction, bug diagnosis, and real-world trade-offs—evaluated server-side.',
    highlight: 'Missed concepts automatically enter your Revision Queue',
  },
  {
    code: '04',
    icon: Hammer,
    title: 'Worker-Tested Engineering Builds',
    description:
      'Move beyond toy exercises by implementing production utilities like debounce, deepClone, EventEmitter, and Promise.all against automated assertion suites.',
    highlight: 'Expected vs Actual diffs run safely in browser workers',
  },
] as const;

const COMPARISON_ROWS = [
  {
    aspect: 'How concepts are explained',
    traditional: 'Short syntax definitions you forget after closing the tab',
    lab: 'First-principles prose with edge cases, internal behavior, and real bugs',
  },
  {
    aspect: 'Code experimentation',
    traditional: 'Read-only snippets or external sandboxes that break flow',
    lab: 'Inline editable Web Worker runner built directly into every lesson',
  },
  {
    aspect: 'Mental models',
    traditional: 'Hand-wavy metaphors for closures, hoisting, and async queues',
    lab: 'Interactive step-through visualizers for stack, heap, and event loop',
  },
  {
    aspect: 'Practice & retention',
    traditional: 'Passive video progress bars with zero recall feedback',
    lab: 'Randomized 5-question drills + automated spaced Revision Queue',
  },
  {
    aspect: 'Practical verification',
    traditional: 'Copy-along clones without automated correctness checks',
    lab: 'Real-world JS utilities verified by browser Web Worker test suites',
  },
] as const;

const UPCOMING_TRACKS = [
  {
    name: 'TypeScript',
    focus: 'Type narrowing, generics, variance & API contracts',
  },
  {
    name: 'React',
    focus: 'Reconciliation, hooks internals, effects & state modeling',
  },
  {
    name: 'Next.js',
    focus: 'Server/Client boundaries, caching, streaming & Server Actions',
  },
  {
    name: 'Browser & Performance',
    focus: 'Rendering pipeline, Core Web Vitals & frontend architecture',
  },
] as const;

export default function LandingPage() {
  const nav = getPublicSidebarNav();
  const totalQuestions = ALL_CONTENT_BUNDLES.reduce(
    (sum, bundle) => sum + bundle.questions.length,
    0
  );

  // Aggregate the 9 live curriculum stages into 4 clean, scannable engineering milestones
  const milestoneSpecs = [
    {
      index: '01',
      title: 'Foundations, Syntax & Control Flow',
      summary:
        'Build a rock-solid mental model of programming logic, values, operators, branching, and every JavaScript loop pattern.',
      weekRange: [1, 3] as const,
      highlights: ['Variables & Types', 'Type Coercion', 'Conditionals & Loops'],
    },
    {
      index: '02',
      title: 'Functions, Objects & Collections',
      summary:
        'Master closures, lexical scope, `this` binding, prototypes, classes, array transformations, and Map/Set data structures.',
      weekRange: [4, 5] as const,
      highlights: ['Closures & `this`', 'Prototypes & Classes', 'Arrays, Map & Set'],
    },
    {
      index: '03',
      title: 'Runtime Internals & Async JavaScript',
      summary:
        'Trace Execution Contexts, Call Stack, Hoisting, TDZ, Memory references, Promises, async/await, and the Event Loop.',
      weekRange: [6, 7] as const,
      highlights: ['Execution Context & Stack', 'Memory & GC', 'Promises & Event Loop'],
    },
    {
      index: '04',
      title: 'Browser DOM, Web APIs & Engineering',
      summary:
        'Connect JavaScript to real browsers: DOM events, Fetch & HTTP, Storage, ES Modules, debugging, testing, and performance.',
      weekRange: [8, 9] as const,
      highlights: ['DOM & Event Delegation', 'Fetch & Storage APIs', 'Modules & Testing'],
    },
  ];

  const milestones = milestoneSpecs.map((spec) => {
    const matchingWeeks = nav.weeks.filter(
      (w) => w.number >= spec.weekRange[0] && w.number <= spec.weekRange[1]
    );
    const groupCount = matchingWeeks.reduce(
      (sum, w) => sum + w.modules.length,
      0
    );
    const lessonCount = matchingWeeks.reduce(
      (sum, w) =>
        sum + w.modules.reduce((acc, m) => acc + m.topics.length, 0),
      0
    );
    const firstTopicHref =
      matchingWeeks[0]?.modules[0]?.topics[0]?.href ?? '/dashboard';

    return {
      ...spec,
      groupCount,
      lessonCount,
      firstTopicHref,
    };
  });

  const structuredData = [
    {
      '@context': 'https://schema.org',
      '@type': 'Organization',
      name: SITE_NAME,
      url: canonicalUrl('/'),
      description:
        'Practical frontend engineering education platform focused on JavaScript runtime internals, live runnable documentation, and verified coding practice.',
    },
    {
      '@context': 'https://schema.org',
      '@type': 'WebSite',
      name: SITE_NAME,
      url: canonicalUrl('/'),
      description:
        'Practical frontend engineering learning platform focused on JavaScript runtime internals, live editable docs, interactive visualizers, and tested challenges.',
    },
  ];

  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <JsonLd data={structuredData} />
      <PublicNavbar />

      <main className="flex-1">
        {/* 1. Editorial Hero + Live Interactive Preview */}
        <section className="relative overflow-hidden border-b border-border bg-surface">
          <FrostedCorners />
          <WinterSparkles count={4} />
          <div className="relative mx-auto grid w-full max-w-[1760px] gap-10 px-5 py-14 sm:px-8 lg:grid-cols-[1fr_1.15fr] lg:items-center lg:gap-14 lg:px-12 lg:py-20 xl:px-16">
            <div className="space-y-6">
              <div className="inline-flex items-center gap-2 rounded-full border border-border bg-surface-subtle/70 px-3 py-1 font-mono text-[11px] text-muted-foreground">
                <span className="h-1.5 w-1.5 rounded-full bg-accent" />
                <span>
                  {nav.totalTopics} Interactive JS Lessons ·{' '}
                  {ALL_CHALLENGES.length} Challenges · {nav.totalProjects}{' '}
                  Tested Builds
                </span>
              </div>

              <h1 className="text-3xl font-semibold tracking-tight text-foreground sm:text-4xl lg:text-[44px] lg:leading-[1.12]">
                Stop Memorizing Frontend. Start Understanding It.
              </h1>

              <p className="max-w-xl text-sm leading-relaxed text-muted-foreground sm:text-base">
                Master JavaScript from first principles through live editable
                code docs, step-by-step runtime visualizers, and isolated Web
                Worker test suites built for real engineering intuition.
              </p>

              <LandingAuthCtaClient variant="hero" />
            </div>

            <HeroExecutionPreviewClient />
          </div>
        </section>

        {/* 1B. Instant 60-Second JS Brainteaser + Quick-Break Engines */}
        <section className="border-b border-border bg-background">
          <div className="mx-auto w-full max-w-[1760px] px-5 py-12 sm:px-8 lg:px-12 xl:px-16">
            <div className="grid gap-8 lg:grid-cols-[1.2fr_0.8fr] lg:items-start">
              <DailyPuzzleCardClient variant="embedded" />

              <div className="space-y-4 rounded-md border border-border bg-surface p-5">
                <div className="space-y-1">
                  <p className="font-mono text-[11px] uppercase tracking-wider text-accent">
                    Built for 2-Minute Work Breaks
                  </p>
                  <h2 className="text-lg font-semibold tracking-tight text-foreground">
                    Practice Without Committing an Hour
                  </h2>
                  <p className="text-xs leading-relaxed text-muted-foreground">
                    Jump straight into bite-sized drills, break real UI widgets,
                    or challenge yourself in a 60-second Blitz — no login wall.
                  </p>
                </div>

                <div className="grid gap-2.5">
                  <Link
                    href="/feed"
                    className="flex items-center justify-between rounded-md border border-border bg-background px-3.5 py-2.5 text-xs font-medium text-foreground transition-colors hover:border-accent/60"
                  >
                    <span>⚡ Quick-Fire Code Feed &amp; 60s Blitz Mode</span>
                    <ArrowRight className="h-3.5 w-3.5 text-accent" />
                  </Link>
                  <Link
                    href="/bug-lab"
                    className="flex items-center justify-between rounded-md border border-border bg-background px-3.5 py-2.5 text-xs font-medium text-foreground transition-colors hover:border-accent/60"
                  >
                    <span>🐛 Interactive &ldquo;Break &amp; Fix&rdquo; Live Bug Lab</span>
                    <ArrowRight className="h-3.5 w-3.5 text-accent" />
                  </Link>
                  <Link
                    href="/milestones"
                    className="flex items-center justify-between rounded-md border border-border bg-background px-3.5 py-2.5 text-xs font-medium text-foreground transition-colors hover:border-accent/60"
                  >
                    <span>🏆 Verified Milestones &amp; Shareable PNG Card</span>
                    <ArrowRight className="h-3.5 w-3.5 text-accent" />
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 2. Four-Pillar Learning Engine */}
        <section
          id="how-it-works"
          className="mx-auto w-full max-w-[1760px] space-y-8 px-5 py-16 sm:px-8 lg:px-12 xl:px-16"
        >
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div className="max-w-2xl space-y-2">
              <Badge variant="accent">The Learning Engine</Badge>
              <h2 className="text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
                Four Tools Working Together on Every Concept
              </h2>
              <p className="text-xs leading-relaxed text-muted-foreground sm:text-sm">
                Instead of scattering theory, sandboxes, and practice across
                five tabs, every topic connects deep explanation directly to
                live execution and recall.
              </p>
            </div>
            <Link
              href="/features"
              className="inline-flex items-center gap-1.5 text-xs font-medium text-accent hover:underline"
            >
              <span>Inspect Full Platform Capabilities</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="grid gap-px overflow-hidden rounded-lg border border-border bg-border md:grid-cols-2">
            {ENGINE_PILLARS.map((pillar) => {
              const Icon = pillar.icon;
              return (
                <div
                  key={pillar.code}
                  className="flex flex-col justify-between gap-5 bg-surface p-6"
                >
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <div className="flex h-8 w-8 items-center justify-center rounded-md border border-border bg-surface-subtle text-accent">
                        <Icon className="h-4 w-4" />
                      </div>
                      <span className="font-mono text-xs font-semibold text-muted-foreground">
                        {pillar.code}
                      </span>
                    </div>
                    <h3 className="text-base font-semibold tracking-tight text-foreground">
                      {pillar.title}
                    </h3>
                    <p className="text-xs leading-relaxed text-muted-foreground sm:text-sm">
                      {pillar.description}
                    </p>
                  </div>
                  <div className="border-t border-border/60 pt-3 font-mono text-[11px] text-accent">
                    → {pillar.highlight}
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* 3. Interactive Product Workbench */}
        <section
          id="playground"
          className="border-y border-border bg-surface-subtle/35"
        >
          <div className="mx-auto w-full max-w-[1760px] space-y-6 px-5 py-16 sm:px-8 lg:px-12 xl:px-16">
            <div className="max-w-2xl space-y-2">
              <Badge variant="outline">Interactive Product Preview</Badge>
              <h2 className="text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
                Test the Actual Workspace Right Here
              </h2>
              <p className="text-xs leading-relaxed text-muted-foreground sm:text-sm">
                Switch between real runtime visualizers, recall questions, and
                the isolated browser code playground before opening a single
                chapter.
              </p>
            </div>

            <LandingProductPreviewClient
              totalTopics={nav.totalTopics}
              totalQuestions={totalQuestions}
              totalProjects={nav.totalProjects}
            />
          </div>
        </section>

        {/* 4. Clean 4-Milestone Curriculum Architecture (Zero Topic-Dump Accordions) */}
        <section
          id="journey"
          className="mx-auto w-full max-w-[1760px] space-y-10 px-5 py-16 sm:px-8 lg:px-12 xl:px-16"
        >
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div className="max-w-2xl space-y-2">
              <Badge variant="accent">JavaScript Engineering Path</Badge>
              <h2 className="text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
                Four Structured Milestones From Zero to Engine Internals
              </h2>
              <p className="text-xs leading-relaxed text-muted-foreground sm:text-sm">
                {nav.totalTopics} dedicated concept pages organized into{' '}
                {nav.modules.length} logical documentation groups inside the
                workspace—each progressing smoothly from fundamentals to
                production edge cases.
              </p>
            </div>

            <Link
              href="/dashboard"
              className="inline-flex items-center gap-1.5 text-xs font-medium text-accent hover:underline"
            >
              <span>Browse Full Workspace Sidebar</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            {milestones.map((m) => (
              <div
                key={m.index}
                className="flex flex-col justify-between gap-5 rounded-lg border border-border bg-surface p-6 transition-colors hover:border-accent/40"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-xs font-semibold text-accent">
                        Milestone {m.index}
                      </span>
                      <Badge variant="success" className="text-[10px]">
                        Available Now
                      </Badge>
                    </div>
                    <span className="font-mono text-[11px] text-muted-foreground">
                      {m.groupCount} groups · {m.lessonCount} lessons
                    </span>
                  </div>

                  <h3 className="text-base font-semibold tracking-tight text-foreground">
                    {m.title}
                  </h3>

                  <p className="text-xs leading-relaxed text-muted-foreground sm:text-sm">
                    {m.summary}
                  </p>

                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {m.highlights.map((tag) => (
                      <span
                        key={tag}
                        className="rounded-sm border border-border bg-surface-subtle/70 px-2 py-0.5 font-mono text-[11px] text-foreground"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="border-t border-border/60 pt-3">
                  <Link
                    href={m.firstTopicHref}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-accent hover:underline"
                  >
                    <span>Start Milestone {m.index}</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </div>
            ))}
          </div>

          {/* Compact Honest Upcoming Tracks Strip */}
          <div className="rounded-lg border border-dashed border-border bg-surface-subtle/30 p-5">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-4">
              <div className="flex items-center gap-2">
                <Layers className="h-4 w-4 text-accent" />
                <h3 className="text-xs font-semibold uppercase tracking-wider text-foreground">
                  Upcoming Tracks on the Roadmap
                </h3>
              </div>
              <Badge variant="outline" className="text-[10px]">
                In Development
              </Badge>
            </div>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {UPCOMING_TRACKS.map((track) => (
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
        </section>

        {/* 5. Engineering Comparison Table */}
        <section className="border-t border-border bg-surface-subtle/35">
          <div className="mx-auto w-full max-w-[1760px] space-y-6 px-5 py-16 sm:px-8 lg:px-12 xl:px-16">
            <div className="max-w-2xl space-y-2">
              <Badge variant="outline">Why It Sticks</Badge>
              <h2 className="text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
                Built for Engineering Depth, Not Passive Bingeing
              </h2>
            </div>

            <div className="overflow-x-auto rounded-lg border border-border bg-surface">
              <table className="w-full min-w-[640px] border-collapse text-left text-xs sm:text-sm">
                <thead>
                  <tr className="border-b border-border bg-surface-subtle/60">
                    <th className="px-4 py-3 font-mono text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                      Dimension
                    </th>
                    <th className="px-4 py-3 font-mono text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                      Typical Tutorial Sites
                    </th>
                    <th className="px-4 py-3 font-mono text-[11px] font-semibold uppercase tracking-wider text-accent">
                      Frontend Mastery Lab
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {COMPARISON_ROWS.map((row) => (
                    <tr key={row.aspect}>
                      <td className="px-4 py-3.5 font-medium text-foreground">
                        {row.aspect}
                      </td>
                      <td className="px-4 py-3.5 text-muted-foreground">
                        <span className="inline-flex items-start gap-2">
                          <X className="mt-0.5 h-3.5 w-3.5 shrink-0 text-rose-500/80" />
                          <span>{row.traditional}</span>
                        </span>
                      </td>
                      <td className="px-4 py-3.5 text-foreground">
                        <span className="inline-flex items-start gap-2">
                          <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-500" />
                          <span>{row.lab}</span>
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 rounded-md border border-border bg-surface px-4 py-3 text-xs text-muted-foreground">
              <div className="flex items-center gap-2">
                <Code2 className="h-4 w-4 text-accent shrink-0" />
                <span>
                  Want to jump straight into building real utilities? Try all{' '}
                  <strong className="text-foreground">
                    {nav.totalProjects} Worker-Tested Projects
                  </strong>{' '}
                  in the workspace.
                </span>
              </div>
              <Link
                href="/projects"
                className="font-semibold text-accent hover:underline"
              >
                Open Real-World Builds →
              </Link>
            </div>
          </div>
        </section>

        {/* 6. Auth-Aware Final CTA */}
        <section className="border-t border-border bg-surface">
          <div className="mx-auto flex w-full max-w-[1760px] flex-col items-center space-y-4 px-5 py-16 text-center sm:px-8 lg:px-12 xl:px-16">
            <h2 className="text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
              Build Understanding. Write Better Frontend Code.
            </h2>
            <p className="max-w-xl text-xs leading-relaxed text-muted-foreground sm:text-sm">
              Start exploring concepts, run live code experiments, and build
              lasting runtime intuition with server-backed progress tracking.
            </p>
            <LandingAuthCtaClient variant="footer" />
          </div>
        </section>
      </main>

      <PublicFooter />
    </div>
  );
}
