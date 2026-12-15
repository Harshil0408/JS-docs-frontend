import Link from 'next/link';
import {
  ArrowRight,
  Brain,
  Code2,
  Cpu,
  GitBranch,
  Hammer,
  RefreshCw,
  ShieldCheck,
  Terminal,
} from 'lucide-react';
import type { Metadata } from 'next';
import { PublicFooter } from '@/components/marketing/PublicFooter';
import { PublicNavbar } from '@/components/marketing/PublicNavbar';
import { Badge } from '@/components/ui/badge';
import { ALL_CHALLENGES } from '@/config/challenges';
import { ALL_CONTENT_BUNDLES } from '@/content';
import { canonicalUrl, SITE_NAME } from '@/lib/seo/metadata';
import { getPublicSidebarNav } from '@/server/services/curriculum.service';

export const metadata: Metadata = {
  title: 'Features & Engineering Workspace',
  description:
    'Explore Frontend Mastery Lab tools: step-by-step execution visualizers, memory reference graphs, interactive async & closure labs, isolated Web Worker challenges, 5-question recall drills, and spaced revision.',
  alternates: {
    canonical: '/features',
  },
  openGraph: {
    type: 'website',
    title: `Features — ${SITE_NAME}`,
    description:
      'Interactive visualizers, Web Worker code challenges, randomized recall drills, and real-world JS utility builds.',
    url: canonicalUrl('/features'),
  },
};

export default function FeaturesPage() {
  const nav = getPublicSidebarNav();
  const totalQuestions = ALL_CONTENT_BUNDLES.reduce(
    (sum, bundle) => sum + bundle.questions.length,
    0
  );

  const features = [
    {
      icon: Cpu,
      status: 'Available',
      title: 'Step-by-Step Execution Context & Scope Visualizer',
      description:
        'Step forward and backward line-by-line through JavaScript code to inspect Creation vs Execution phases, Temporal Dead Zone states, the Call Stack, and lexical scope chain resolution.',
      href: '/javascript/execution-contexts',
      cta: 'Open Execution Lab',
    },
    {
      icon: GitBranch,
      status: 'Available',
      title: 'Memory Graph, References & Reachability Labs',
      description:
        'See variables bind to primitives or Heap references live, compare shallow vs deep copying, observe circular references, and simulate mark-and-sweep garbage collection.',
      href: '/javascript/object-references-mutation',
      cta: 'Open Memory Graph',
    },
    {
      icon: Terminal,
      status: 'Available',
      title: 'Event Loop, Promises, Prototypes & Async Simulators',
      description:
        'Trace microtask vs task queue drain timing, prototype chain lookups, `this` binding rules, `call/apply/bind`, combinators, retries with exponential backoff, and stale race protection.',
      href: '/javascript/event-loop-queues',
      cta: 'Explore Async & Objects Labs',
    },
    {
      icon: Brain,
      status: 'Available',
      title: 'Five-Question Active Recall Practice Sessions',
      description: `Every chapter draws 5 balanced questions from an underlying bank (${totalQuestions} verified questions across ${nav.totalTopics} topics), mixing conceptual MCQ, scenarios, output prediction, debugging, and live code fixes graded server-side.`,
      href: '/javascript/closures-lexical-env',
      cta: 'Try a Practice Session',
    },
    {
      icon: Code2,
      status: 'Available',
      title: 'Web Worker Coding Challenges',
      description: `${ALL_CHALLENGES.length} practical prediction and implementation challenges evaluated directly inside isolated browser Web Workers with structured per-assertion Expected vs Actual diagnostics.`,
      href: '/javascript/call-apply-bind',
      cta: 'Solve Coding Challenges',
    },
    {
      icon: Hammer,
      status: 'Available',
      title: 'Real-World Utility Builds',
      description: `${nav.totalProjects} production-inspired utilities — closure state store, cycle-safe clone, event bus, retry/backoff runner, bounded worker pool, and deduplicating search client — tested in Web Workers.`,
      href: '/projects',
      cta: 'Open All 11 Builds',
    },
    {
      icon: RefreshCw,
      status: 'Available',
      title: 'Spaced Revision & Weak-Concept Detection',
      description:
        'Topics flagged for revision, missed quiz concepts, unsolved challenges, and scheduled reviews surface automatically in one prioritized queue.',
      href: '/revision',
      cta: 'Open Revision Queue',
    },
    {
      icon: ShieldCheck,
      status: 'Available',
      title: 'Privacy-Minimal Persistence & Self-Service Rights',
      description:
        'Guest progress stays isolated behind signed HttpOnly cookies, optional accounts support Email + Password or Google/GitHub OAuth, and full data export, consent withdrawal, and permanent deletion work anytime.',
      href: '/privacy-rights',
      cta: 'Open Privacy Rights Portal',
    },
  ] as const;

  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <PublicNavbar />

      <main className="mx-auto w-full max-w-[1440px] flex-1 space-y-12 px-5 py-12 sm:px-8 lg:px-12">
        <header className="max-w-3xl space-y-3 border-b border-border pb-8">
          <Badge variant="accent">Workspace Capabilities</Badge>
          <h1 className="text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
            Built for Understanding How Frontend Code Runs
          </h1>
          <p className="text-sm leading-relaxed text-muted-foreground sm:text-base">
            Every feature inside Frontend Mastery Lab connects natural
            first-principles writing with interactive runtime tools—so you can
            inspect what happens, edit code, make predictions, and verify your
            mental model.
          </p>
        </header>

        <section
          aria-label="Available platform features"
          className="grid gap-4 md:grid-cols-2"
        >
          {features.map((feat) => {
            const Icon = feat.icon;
            return (
              <div
                key={feat.title}
                className="flex flex-col justify-between gap-4 rounded-md border border-border bg-surface p-5"
              >
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex h-8 w-8 items-center justify-center rounded-sm border border-accent/30 bg-accent/10 text-accent">
                      <Icon className="h-4 w-4" />
                    </div>
                    <Badge variant="success" className="text-[10px]">
                      {feat.status}
                    </Badge>
                  </div>
                  <h2 className="text-base font-semibold text-foreground">
                    {feat.title}
                  </h2>
                  <p className="text-xs leading-relaxed text-muted-foreground">
                    {feat.description}
                  </p>
                </div>

                <div>
                  <Link
                    href={feat.href}
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-accent hover:underline"
                  >
                    <span>{feat.cta}</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </div>
            );
          })}
        </section>

        <section className="rounded-md border border-border bg-surface-subtle/50 p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-base font-semibold text-foreground">
                Ready to jump into the interactive workspace?
              </h2>
              <p className="text-xs text-muted-foreground">
                Start right away in Guest session mode or register an account to
                save progress on the server.
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <Link
                href="/dashboard"
                className="inline-flex h-9 items-center gap-1.5 rounded-md bg-accent px-4 text-xs font-semibold text-accent-foreground hover:opacity-90"
              >
                <span>Open Dashboard</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
              <Link
                href="/register"
                className="inline-flex h-9 items-center rounded-md border border-border bg-surface px-4 text-xs font-medium text-foreground hover:bg-surface-subtle"
              >
                Create Account
              </Link>
            </div>
          </div>
        </section>
      </main>

      <PublicFooter />
    </div>
  );
}
