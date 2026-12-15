import Link from 'next/link';
import {
  ArrowRight,
  Award,
  Bookmark,
  Bug,
  CheckCircle2,
  Code2,
  Compass,
  Hammer,
  Play,
  RefreshCw,
  Sparkles,
  Zap,
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { DailyPuzzleCardClient } from '@/features/engagement/components/DailyPuzzleCardClient';
import { getTodayDateKey } from '@/features/engagement/data/daily-puzzles';
import { DashboardEngagementCardsClient } from '@/features/progress/components/DashboardEngagementCardsClient';
import { AppTooltip, TruncatedText } from '@/features/tooltips';
import { FrostedCorners, WinterSparkles } from '@/features/winter-effects';
import { getDashboardSummaryForSession } from '@/server/services/progress.service';

export async function DashboardUserProgressStream() {
  const summary = await getDashboardSummaryForSession();
  const todayKey = getTodayDateKey();
  const initialDailyRecord = summary.dailyPuzzleHistory[todayKey];
  const initialDailySolvedCount = Object.values(
    summary.dailyPuzzleHistory
  ).filter((r) => r.correct).length;
  const completionPct =
    summary.totalTopics > 0
      ? Math.round((summary.understood / summary.totalTopics) * 100)
      : 0;

  return (
    <div className="space-y-6">
      {/* Compact Welcome Hero */}
      <section className="relative flex flex-col justify-between gap-4 overflow-hidden rounded-md border border-border bg-surface p-5 sm:flex-row sm:items-center">
        <FrostedCorners />
        <WinterSparkles count={4} />
        <div className="relative space-y-1.5">
          <div className="flex items-center gap-2">
            <Badge variant="accent">Curriculum Roadmap</Badge>
            <span className="text-[11px] font-mono text-muted-foreground">
              Execution · Objects &amp; Prototypes · Async JS
            </span>
          </div>
          <h1 className="text-lg font-semibold tracking-tight text-foreground sm:text-xl">
            Personal Engineering Lab
          </h1>
          <p className="max-w-xl text-xs leading-relaxed text-muted-foreground">
            Learn how JavaScript works behind the scenes—from call stacks, closures, and prototypes to Promises, the Event Loop, and safe async code.
          </p>
        </div>

        {summary.resumeTopic ? (
          <Link
            href={summary.resumeTopic.href}
            className="inline-flex h-9 shrink-0 items-center justify-center gap-2 rounded-md bg-accent px-4 text-xs font-semibold text-accent-foreground transition-opacity hover:opacity-90"
          >
            <Play className="h-3.5 w-3.5" />
            <span>
              {summary.resumeTopic.isResuming
                ? `Continue: ${summary.resumeTopic.title}`
                : 'Start First Chapter'}
            </span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        ) : null}
      </section>

      {/* Work-Break Engagement Hub: Daily JS + Quick-Launch Engines */}
      <section className="grid gap-4 lg:grid-cols-[1.35fr_1fr]">
        <DailyPuzzleCardClient
          variant="embedded"
          dateKey={todayKey}
          initialSavedRecord={initialDailyRecord}
          initialSolvedCount={initialDailySolvedCount}
        />

        <div className="grid gap-3">
          <Link
            href="/feed"
            className="group flex items-start justify-between gap-3 rounded-md border border-border bg-surface p-4 transition-colors hover:border-accent/60"
          >
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <Zap className="h-4 w-4 text-accent" />
                <span className="text-xs font-semibold text-foreground">
                  Quick-Fire Feed &amp; 60s Blitz
                </span>
              </div>
              <p className="text-xs leading-relaxed text-muted-foreground">
                Swipe through 30-second output predictions and bug spots with
                keyboard shortcuts and a live 60-second Blitz timer.
              </p>
            </div>
            <ArrowRight className="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:text-accent" />
          </Link>

          <Link
            href="/bug-lab"
            className="group flex items-start justify-between gap-3 rounded-md border border-border bg-surface p-4 transition-colors hover:border-accent/60"
          >
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <Bug className="h-4 w-4 text-accent" />
                <span className="text-xs font-semibold text-foreground">
                  Interactive Live Bug Lab
                </span>
              </div>
              <p className="text-xs leading-relaxed text-muted-foreground">
                Click real broken frontend widgets (stale closures, race
                conditions, debounce floods), patch the JS, and verify live.
              </p>
            </div>
            <ArrowRight className="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:text-accent" />
          </Link>

          <Link
            href="/milestones"
            className="group flex items-start justify-between gap-3 rounded-md border border-border bg-surface p-4 transition-colors hover:border-accent/60"
          >
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <Award className="h-4 w-4 text-accent" />
                <span className="text-xs font-semibold text-foreground">
                  Mastery Milestones &amp; PNG Card
                </span>
              </div>
              <p className="text-xs leading-relaxed text-muted-foreground">
                Track verified Stage 1–9 badges and download your shareable
                engineering skill snapshot card.
              </p>
            </div>
            <ArrowRight className="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:text-accent" />
          </Link>
        </div>
      </section>

      {/* 4 Telemetry Stat Cards */}
      <section
        aria-label="Learning progress telemetry"
        className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4"
      >
        <div className="rounded-md border border-border bg-surface p-3.5 space-y-1">
          <div className="flex items-center justify-between text-xs text-muted-foreground">
            <AppTooltip
              content="Topics Understood"
              description="Lessons where you passed the 5Q quiz (80%+) or solved a coding challenge."
              placement="top-start"
            >
              <span tabIndex={0} className="cursor-help">
                Topics Understood
              </span>
            </AppTooltip>
            <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" />
          </div>
          <p className="text-xl font-semibold text-foreground">
            {summary.understood}
            <span className="text-xs font-normal text-muted-foreground">
              /{summary.totalTopics}
            </span>
          </p>
          <div className="flex items-center justify-between text-[11px] text-muted-foreground">
            <span>{summary.explored} explored</span>
            <span className="font-mono">{completionPct}%</span>
          </div>
        </div>

        <div className="rounded-md border border-border bg-surface p-3.5 space-y-1">
          <div className="flex items-center justify-between text-xs text-muted-foreground">
            <span>Challenges Solved</span>
            <Compass className="h-3.5 w-3.5 text-accent" />
          </div>
          <p className="text-xl font-semibold text-foreground">
            {summary.solvedChallenges}
            <span className="text-xs font-normal text-muted-foreground">
              /{summary.totalChallenges}
            </span>
          </p>
          <AppTooltip
            content="Difficulty breakdown"
            description="B = Beginner, I = Intermediate, A = Advanced coding challenges solved."
            placement="bottom-start"
          >
            <p
              tabIndex={0}
              className="w-fit cursor-help font-mono text-[11px] text-muted-foreground"
            >
              B:{summary.difficultyBreakdown.beginner.solved}/
              {summary.difficultyBreakdown.beginner.total} · I:
              {summary.difficultyBreakdown.intermediate.solved}/
              {summary.difficultyBreakdown.intermediate.total} · A:
              {summary.difficultyBreakdown.advanced.solved}/
              {summary.difficultyBreakdown.advanced.total}
            </p>
          </AppTooltip>
        </div>

        <Link
          href="/playground"
          className="rounded-md border border-border bg-surface p-3.5 space-y-1 transition-colors hover:border-accent/50"
        >
          <div className="flex items-center justify-between text-xs text-muted-foreground">
            <span>JS Playground</span>
            <Code2 className="h-3.5 w-3.5 text-accent" />
          </div>
          <p className="text-base font-semibold text-foreground">
            Sandbox &amp; Snippets
          </p>
          <p className="text-[11px] text-muted-foreground">
            Open isolated worker sandbox &amp; saved code
          </p>
        </Link>

        <div className="rounded-md border border-border bg-surface p-3.5 space-y-1">
          <div className="flex items-center justify-between text-xs text-muted-foreground">
            <AppTooltip
              content="Practice Retention"
              description="Average score across all completed 5-question practice sessions."
              placement="top-start"
            >
              <span tabIndex={0} className="cursor-help">
                Practice Retention
              </span>
            </AppTooltip>
            <Sparkles className="h-3.5 w-3.5 text-accent" />
          </div>
          <p className="text-xl font-semibold text-foreground">
            {summary.avgPracticePct !== null
              ? `${summary.avgPracticePct}%`
              : '—'}
          </p>
          <TruncatedText
            text={
              summary.totalPracticeSessions > 0
                ? `${summary.totalPracticeSessions} session${summary.totalPracticeSessions === 1 ? '' : 's'} · ${summary.weakConcepts.length} weak tag${summary.weakConcepts.length === 1 ? '' : 's'}`
                : 'Complete a 5Q quiz to calibrate recall'
            }
            as="p"
            lines={1}
            placement="bottom-start"
            focusableWhenTruncated
            className="text-[11px] text-muted-foreground"
          />
        </div>
      </section>

      {/* Personal Engagement Highlights: Mistakes, Saved Snippets & Stage Capstones */}
      <DashboardEngagementCardsClient />

      {/* Spotlight Cards: Revision & Real-World Builds */}
      <section className="grid gap-3 md:grid-cols-2">
        <Link
          href="/revision"
          className="flex items-center justify-between gap-3 rounded-md border border-border bg-surface p-4 transition-colors hover:border-accent/50 hover:bg-surface-subtle/40"
        >
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-xs font-semibold text-foreground">
              <RefreshCw className="h-3.5 w-3.5 text-amber-500" />
              <span>Spaced Revision Queue</span>
            </div>
            <p className="text-xs text-muted-foreground">
              {summary.dueRevisionCount > 0
                ? `${summary.dueRevisionCount} topic${summary.dueRevisionCount === 1 ? '' : 's'} due for active recall & challenge reinforcement`
                : 'Queue clear — practice topics below or inspect scheduled reviews'}
            </p>
          </div>
          <Badge variant={summary.dueRevisionCount > 0 ? 'warning' : 'outline'}>
            {summary.dueRevisionCount} due
          </Badge>
        </Link>

        <Link
          href="/projects"
          className="flex items-center justify-between gap-3 rounded-md border border-border bg-surface p-4 transition-colors hover:border-accent/50 hover:bg-surface-subtle/40"
        >
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-xs font-semibold text-foreground">
              <Hammer className="h-3.5 w-3.5 text-accent" />
              <span>Build It in Real Life</span>
            </div>
            <p className="text-xs text-muted-foreground">
              Apply closures, prototypes, promises, and cancellation helpers in tested real-world builds →
            </p>
          </div>
          <Badge variant="outline">
            {summary.solvedProjects}/{summary.totalProjects} builds
          </Badge>
        </Link>
      </section>

      {/* Bookmarked Concepts Quick Access */}
      {summary.bookmarkedTopics.length > 0 ? (
        <section className="space-y-2.5 rounded-md border border-border bg-surface p-4">
          <div className="flex items-center gap-2">
            <Bookmark className="h-4 w-4 text-amber-500" />
            <h2 className="text-sm font-semibold text-foreground">
              Bookmarked Concepts
            </h2>
          </div>
          <div className="flex flex-wrap gap-2">
            {summary.bookmarkedTopics.map((topic) => (
              <Link
                key={topic.id}
                href={topic.href}
                className="inline-flex items-center gap-1.5 rounded-sm border border-border bg-surface-subtle px-2.5 py-1 text-xs font-medium text-foreground hover:border-accent/50"
              >
                <span>{topic.title}</span>
                <ArrowRight className="h-3 w-3 text-muted-foreground" />
              </Link>
            ))}
          </div>
        </section>
      ) : null}
    </div>
  );
}
