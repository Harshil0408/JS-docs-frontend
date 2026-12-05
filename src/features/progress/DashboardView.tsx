'use client';

import { useMemo } from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  Bookmark,
  CheckCircle2,
  Flame,
  Hammer,
  Layers,
  RefreshCw,
  Sparkles,
  Terminal,
  Trophy,
} from 'lucide-react';
import { AppShell } from '@/components/layout/AppShell';
import { Badge } from '@/components/ui/badge';
import { WEEK_1 } from '@/config/weeks/week-1';
import { getAllTopics, getTopicById, getTopicHref } from '@/config/curriculum';
import { WEEK_1_REAL_WORLD_PROJECTS } from '@/content/week-1/real-world-projects';
import { calculateLearningStreak } from '@/lib/utils/streak';
import {
  getChallengeDifficultyStats,
  getRevisionCandidates,
} from '@/features/revision/lib/revision-scheduler';
import { useLearningStore } from '@/stores/useLearningStore';
import { cn } from '@/lib/utils/cn';

export function DashboardView() {
  const topicProgress = useLearningStore((s) => s.topicProgress);
  const challengeAttempts = useLearningStore((s) => s.challengeAttempts);
  const practiceSessions = useLearningStore((s) => s.practiceSessions);
  const questionHistory = useLearningStore((s) => s.questionHistory);
  const revisionSchedule = useLearningStore((s) => s.revisionSchedule);
  const realWorldProgress = useLearningStore((s) => s.realWorldProgress);
  const activeDays = useLearningStore((s) => s.activeDays);
  const lastVisitedTopicId = useLearningStore((s) => s.lastVisitedTopicId);
  const hydrated = useLearningStore((s) => s.hydrated);

  const allTopics = useMemo(() => getAllTopics(), []);

  const metrics = useMemo(() => {
    let explored = 0;
    let understood = 0;
    let bookmarked = 0;
    let needsRevision = 0;

    for (const topic of allTopics) {
      const rec = topicProgress[topic.id];
      if (!rec) continue;
      if (rec.status === 'explored') explored += 1;
      if (rec.status === 'understood') {
        explored += 1;
        understood += 1;
      }
      if (rec.bookmarked) bookmarked += 1;
      if (rec.needsRevision) needsRevision += 1;
    }

    const solvedChallenges = Object.values(challengeAttempts).filter(
      (c) => c.solved
    ).length;
    const totalChallenges = Object.values(
      getChallengeDifficultyStats(challengeAttempts)
    ).reduce((sum, item) => sum + item.total, 0);
    const difficultyBreakdown = getChallengeDifficultyStats(challengeAttempts);

    const streak = calculateLearningStreak(activeDays);
    const totalPracticeSessions = practiceSessions.length;
    const avgPracticePct =
      totalPracticeSessions > 0
        ? Math.round(
            practiceSessions.reduce((acc, s) => acc + s.percentage, 0) /
              totalPracticeSessions
          )
        : null;
    const weakConcepts = Array.from(
      new Set(
        Object.values(questionHistory)
          .filter((q) => !q.lastCorrect)
          .map((q) => q.conceptTag)
      )
    );
    const solvedProjects = WEEK_1_REAL_WORLD_PROJECTS.filter(
      (p) => realWorldProgress[p.id]?.solved
    ).length;
    const dueRevisionCount = getRevisionCandidates({
      topics: allTopics,
      topicProgress,
      challengeAttempts,
      practiceSessions,
      questionHistory,
      revisionSchedule,
    }).filter((c) => c.reason !== 'mastered').length;

    return {
      totalTopics: allTopics.length,
      explored,
      understood,
      bookmarked,
      needsRevision,
      solvedChallenges,
      totalChallenges,
      difficultyBreakdown,
      streak,
      totalPracticeSessions,
      avgPracticePct,
      weakConcepts,
      solvedProjects,
      dueRevisionCount,
    };
  }, [
    activeDays,
    allTopics,
    challengeAttempts,
    practiceSessions,
    questionHistory,
    realWorldProgress,
    revisionSchedule,
    topicProgress,
  ]);

  const resumeTopic = useMemo(() => {
    if (lastVisitedTopicId) {
      return getTopicById(lastVisitedTopicId) ?? allTopics[0];
    }
    return allTopics[0];
  }, [allTopics, lastVisitedTopicId]);

  const bookmarkedTopics = useMemo(
    () => allTopics.filter((t) => topicProgress[t.id]?.bookmarked),
    [allTopics, topicProgress]
  );

  return (
    <AppShell breadcrumb="Dashboard · Week 1 Roadmap">
      <div className="space-y-6">
        {/* Header & Resume Action */}
        <section className="flex flex-col justify-between gap-4 border-b border-border pb-5 sm:flex-row sm:items-end">
          <div className="space-y-1.5">
            <div className="flex items-center gap-2">
              <Badge variant="accent">Personal Engineering Lab</Badge>
              <span className="font-mono text-[11px] text-muted-foreground">
                16-Week Extensible Platform
              </span>
            </div>
            <h1 className="text-xl font-semibold tracking-tight text-foreground sm:text-2xl">
              Frontend Mastery Lab
            </h1>
            <p className="max-w-2xl text-xs leading-relaxed text-muted-foreground">
              Experiment directly with JavaScript execution contexts, memory graphs, closures, and functional pipelines. Observe internal runtime state rather than memorizing notes.
            </p>
          </div>

          {resumeTopic ? (
            <Link
              href={getTopicHref(resumeTopic)}
              className="inline-flex h-9 shrink-0 items-center gap-2 rounded-md bg-accent px-3.5 text-xs font-medium text-accent-foreground hover:bg-accent/90"
            >
              <Terminal className="h-3.5 w-3.5" />
              <span>
                {lastVisitedTopicId ? 'Resume: ' : 'Start: '}
                {resumeTopic.title}
              </span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          ) : null}
        </section>

        {/* Real Progress Strip (zero fake metrics) */}
        <section aria-label="Progress summary" className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          <div className="rounded-md border border-border bg-surface p-3">
            <div className="flex items-center justify-between text-[11px] text-muted-foreground">
              <span>Understood</span>
              <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" />
            </div>
            <p className="mt-1.5 font-mono text-lg font-semibold text-foreground">
              {hydrated ? `${metrics.understood}/${metrics.totalTopics}` : '—'}
            </p>
            <p className="text-[11px] text-muted-foreground">
              {hydrated ? `${metrics.explored} explored` : 'Loading local DB…'}
            </p>
          </div>

          <div className="rounded-md border border-border bg-surface p-3">
            <div className="flex items-center justify-between text-[11px] text-muted-foreground">
              <span>Challenges Solved</span>
              <Trophy className="h-3.5 w-3.5 text-accent" />
            </div>
            <p className="mt-1.5 font-mono text-lg font-semibold text-foreground">
              {hydrated
                ? `${metrics.solvedChallenges}/${metrics.totalChallenges}`
                : '—'}
            </p>
            <p className="font-mono text-[10px] text-muted-foreground">
              {hydrated
                ? `B:${metrics.difficultyBreakdown.beginner.solved}/${metrics.difficultyBreakdown.beginner.total} · I:${metrics.difficultyBreakdown.intermediate.solved}/${metrics.difficultyBreakdown.intermediate.total} · A:${metrics.difficultyBreakdown.advanced.solved}/${metrics.difficultyBreakdown.advanced.total}`
                : 'Loading…'}
            </p>
          </div>

          <div className="rounded-md border border-border bg-surface p-3">
            <div className="flex items-center justify-between text-[11px] text-muted-foreground">
              <span>Learning Streak</span>
              <Flame className="h-3.5 w-3.5 text-amber-500" />
            </div>
            <p className="mt-1.5 font-mono text-lg font-semibold text-foreground">
              {hydrated
                ? `${metrics.streak.currentStreak} ${metrics.streak.currentStreak === 1 ? 'day' : 'days'}`
                : '—'}
            </p>
            <p className="text-[11px] text-muted-foreground">
              {hydrated
                ? `Best: ${metrics.streak.longestStreak}d`
                : 'Syncing activity…'}
            </p>
          </div>

          <div className="rounded-md border border-border bg-surface p-3">
            <div className="flex items-center justify-between text-[11px] text-muted-foreground">
              <span>Revision & Saved</span>
              <RefreshCw className="h-3.5 w-3.5 text-indigo-500" />
            </div>
            <p className="mt-1.5 font-mono text-lg font-semibold text-foreground">
              {hydrated ? metrics.needsRevision : '—'}
            </p>
            <p className="text-[11px] text-muted-foreground">
              {hydrated ? `${metrics.bookmarked} bookmarked` : 'Loading…'}
            </p>
          </div>
        </section>

        {/* Practice & Spaced-Repetition Snapshot */}
        {hydrated &&
        (metrics.totalPracticeSessions > 0 ||
          metrics.solvedProjects > 0 ||
          metrics.dueRevisionCount > 0) ? (
          <section
            aria-label="Practice & Revision Telemetry"
            className="grid gap-3 md:grid-cols-3"
          >
            <div className="rounded-md border border-border bg-surface p-3.5 space-y-1.5">
              <div className="flex items-center justify-between text-xs font-semibold text-foreground">
                <span className="flex items-center gap-1.5">
                  <Sparkles className="h-3.5 w-3.5 text-accent" />
                  <span>Practice Mastery</span>
                </span>
                <span className="font-mono text-xs text-accent">
                  {metrics.avgPracticePct !== null ? `${metrics.avgPracticePct}% avg` : '—'}
                </span>
              </div>
              <p className="text-[11px] text-muted-foreground">
                {metrics.totalPracticeSessions} randomized 5-question{' '}
                {metrics.totalPracticeSessions === 1 ? 'session' : 'sessions'} logged.
              </p>
              {metrics.weakConcepts.length > 0 ? (
                <p className="truncate font-mono text-[10px] text-amber-600 dark:text-amber-400">
                  Focus areas: {metrics.weakConcepts.slice(0, 3).join(', ')}
                </p>
              ) : null}
            </div>

            <Link
              href="/revision"
              className="rounded-md border border-border bg-surface p-3.5 space-y-1.5 transition-colors hover:border-accent/50"
            >
              <div className="flex items-center justify-between text-xs font-semibold text-foreground">
                <span className="flex items-center gap-1.5">
                  <RefreshCw className="h-3.5 w-3.5 text-amber-500" />
                  <span>Spaced-Repetition Due</span>
                </span>
                <Badge variant={metrics.dueRevisionCount > 0 ? 'warning' : 'success'}>
                  {metrics.dueRevisionCount} due
                </Badge>
              </div>
              <p className="text-[11px] text-muted-foreground">
                Active recall drills ordered by missed concepts and schedule (1d → 3d → 7d → 14d) →
              </p>
            </Link>

            <Link
              href="/projects"
              className="rounded-md border border-border bg-surface p-3.5 space-y-1.5 transition-colors hover:border-accent/50"
            >
              <div className="flex items-center justify-between text-xs font-semibold text-foreground">
                <span className="flex items-center gap-1.5">
                  <Hammer className="h-3.5 w-3.5 text-accent" />
                  <span>Build It in Real Life</span>
                </span>
                <span className="font-mono text-xs text-foreground">
                  {metrics.solvedProjects}/{WEEK_1_REAL_WORLD_PROJECTS.length}
                </span>
              </div>
              <p className="text-[11px] text-muted-foreground">
                Apply closures, clones, composition &amp; caches in 7 tested production builds →
              </p>
            </Link>
          </section>
        ) : null}

        {/* Week 1 Modules */}
        <section aria-label="Week 1 curriculum" className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Layers className="h-4 w-4 text-accent" />
              <h2 className="text-sm font-semibold tracking-tight text-foreground">
                {WEEK_1.title}
              </h2>
            </div>
            <span className="font-mono text-[11px] text-muted-foreground">
              {WEEK_1.modules.length} modules · {allTopics.length} labs
            </span>
          </div>

          <div className="space-y-4">
            {WEEK_1.modules.map((mod) => (
              <div
                key={mod.id}
                className="rounded-md border border-border bg-surface"
              >
                <div className="flex flex-col justify-between gap-1 border-b border-border bg-surface-subtle/40 px-4 py-3 sm:flex-row sm:items-center">
                  <div>
                    <span className="font-mono text-[11px] font-semibold text-accent">
                      {mod.code}
                    </span>
                    <h3 className="text-sm font-semibold text-foreground">
                      {mod.title}
                    </h3>
                  </div>
                  <p className="text-xs text-muted-foreground">
                    {mod.description}
                  </p>
                </div>

                <div className="divide-y divide-border">
                  {mod.topics.map((topic) => {
                    const rec = topicProgress[topic.id];
                    const isUnderstood = rec?.status === 'understood';
                    const isExplored = rec?.status === 'explored';

                    return (
                      <Link
                        key={topic.id}
                        href={getTopicHref(topic)}
                        className="flex items-center justify-between gap-4 px-4 py-2.5 transition-colors hover:bg-surface-subtle/50"
                      >
                        <div className="min-w-0 space-y-0.5">
                          <div className="flex items-center gap-2">
                            <span
                              className={cn(
                                'h-2 w-2 shrink-0 rounded-full',
                                isUnderstood
                                  ? 'bg-emerald-500'
                                  : isExplored
                                    ? 'bg-accent'
                                    : 'bg-border'
                              )}
                            />
                            <span className="truncate text-xs font-medium text-foreground">
                              {topic.title}
                            </span>
                          </div>
                          <p className="truncate pl-4 text-[11px] text-muted-foreground">
                            {topic.concepts.join(' · ')}
                          </p>
                        </div>

                        <div className="flex shrink-0 items-center gap-2">
                          {rec?.bookmarked ? (
                            <Bookmark className="h-3.5 w-3.5 fill-amber-500 text-amber-500" />
                          ) : null}
                          <span className="hidden font-mono text-[11px] text-muted-foreground sm:inline">
                            {topic.estimatedMinutes}m
                          </span>
                          <ArrowRight className="h-3.5 w-3.5 text-muted-foreground" />
                        </div>
                      </Link>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Bookmarked Concepts Quick Access */}
        {bookmarkedTopics.length > 0 ? (
          <section className="space-y-2.5 rounded-md border border-border bg-surface p-4">
            <div className="flex items-center gap-2">
              <Bookmark className="h-4 w-4 text-amber-500" />
              <h2 className="text-sm font-semibold text-foreground">
                Bookmarked Concepts
              </h2>
            </div>
            <div className="flex flex-wrap gap-2">
              {bookmarkedTopics.map((topic) => (
                <Link
                  key={topic.id}
                  href={getTopicHref(topic)}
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
    </AppShell>
  );
}
