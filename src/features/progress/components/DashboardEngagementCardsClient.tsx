'use client';

import Link from 'next/link';
import { ArrowRight, Code2, NotebookPen, Trophy } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { useLearningStore } from '@/stores/useLearningStore';

export function DashboardEngagementCardsClient() {
  const savedSnippets = useLearningStore((s) => s.savedSnippets ?? []);
  const mistakesLog = useLearningStore((s) => s.mistakesLog ?? []);
  const questionReviewQueue = useLearningStore(
    (s) => s.questionReviewQueue ?? {}
  );
  const challengeAttempts = useLearningStore((s) => s.challengeAttempts);

  const openMistakes = mistakesLog.filter((m) => !m.resolvedAt);
  const queuedCount = Object.keys(questionReviewQueue).length;
  const solvedCapstones = Object.values(challengeAttempts).filter(
    (c) => c.challengeId.startsWith('capstone-stage-') && c.solved
  ).length;

  return (
    <section
      aria-label="Personal workspace highlights"
      className="grid gap-3 md:grid-cols-3"
    >
      <Link
        href="/revision"
        className="flex min-h-[116px] flex-col justify-between gap-2 rounded-md border border-border bg-surface p-4 transition-colors hover:border-accent/50"
      >
        <div className="flex items-center justify-between">
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-foreground">
            <NotebookPen className="h-3.5 w-3.5 text-accent" />
            <span>Mistakes &amp; Micro-Drill</span>
          </span>
          <Badge variant={openMistakes.length > 0 ? 'warning' : 'outline'}>
            {openMistakes.length} open
          </Badge>
        </div>
        <p className="text-xs text-muted-foreground">
          {queuedCount > 0
            ? `${queuedCount} missed question${queuedCount === 1 ? '' : 's'} queued for active recall.`
            : 'No open mistakes logged — take a 5-question quiz to calibrate.'}
        </p>
        <span className="inline-flex items-center gap-1 text-[11px] font-medium text-accent">
          <span>Review &amp; Fix Mistakes</span>
          <ArrowRight className="h-3 w-3" />
        </span>
      </Link>

      <Link
        href="/playground"
        className="flex min-h-[116px] flex-col justify-between gap-2 rounded-md border border-border bg-surface p-4 transition-colors hover:border-accent/50"
      >
        <div className="flex items-center justify-between">
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-foreground">
            <Code2 className="h-3.5 w-3.5 text-accent" />
            <span>Saved Code Snippets</span>
          </span>
          <Badge variant="outline">{savedSnippets.length} saved</Badge>
        </div>
        <p className="text-xs text-muted-foreground">
          {savedSnippets.length > 0
            ? `Latest: "${savedSnippets[0]!.title}" — open in JS Worker or DOM Sandbox.`
            : 'Save any lesson example to tinker with it in the Playground.'}
        </p>
        <span className="inline-flex items-center gap-1 text-[11px] font-medium text-accent">
          <span>Open Playground</span>
          <ArrowRight className="h-3 w-3" />
        </span>
      </Link>

      <Link
        href="/javascript"
        className="flex min-h-[116px] flex-col justify-between gap-2 rounded-md border border-border bg-surface p-4 transition-colors hover:border-accent/50"
      >
        <div className="flex items-center justify-between">
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-foreground">
            <Trophy className="h-3.5 w-3.5 text-amber-500" />
            <span>Stage Capstones</span>
          </span>
          <Badge variant="outline">{solvedCapstones}/9 passed</Badge>
        </div>
        <p className="text-xs text-muted-foreground">
          Each of the 9 JavaScript stages ends with a mixed engineering capstone
          tested in an isolated Web Worker.
        </p>
        <span className="inline-flex items-center gap-1 text-[11px] font-medium text-accent">
          <span>Explore All 9 Stages</span>
          <ArrowRight className="h-3 w-3" />
        </span>
      </Link>
    </section>
  );
}
