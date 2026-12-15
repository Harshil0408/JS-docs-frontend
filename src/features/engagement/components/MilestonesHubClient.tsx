'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import {
  Award,
  Check,
  CheckCircle2,
  Copy,
  Download,
  Lock,
  Sparkles,
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { computeMilestones } from '@/features/engagement/lib/milestones-calculator';
import { useLearningStore } from '@/stores/useLearningStore';
import type { LearningState } from '@/types/progress';
import { cn } from '@/lib/utils/cn';

function downloadSnapshotPng(params: {
  learnerName: string;
  understoodTopics: number;
  totalTopics: number;
  solvedChallenges: number;
  dailySolvedCount: number;
  bugsSolved: number;
  totalBugs: number;
  bestCombo: number;
  earnedCount: number;
}) {
  const canvas = document.createElement('canvas');
  canvas.width = 1200;
  canvas.height = 630;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  // Editorial midnight background
  ctx.fillStyle = '#090d16';
  ctx.fillRect(0, 0, 1200, 630);

  // Subtle top icy glow
  const grad = ctx.createRadialGradient(220, 80, 20, 220, 80, 520);
  grad.addColorStop(0, 'rgba(56, 189, 248, 0.16)');
  grad.addColorStop(1, 'rgba(9, 13, 22, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 1200, 630);

  // Border frame
  ctx.strokeStyle = '#1e293b';
  ctx.lineWidth = 2;
  ctx.strokeRect(36, 36, 1128, 558);

  // Brand header
  ctx.fillStyle = '#38bdf8';
  ctx.font = '600 18px ui-monospace, SFMono-Regular, monospace';
  ctx.fillText('FRONTEND MASTERY LAB · VERIFIED SKILL SNAPSHOT', 76, 102);

  // Learner name
  ctx.fillStyle = '#f8fafc';
  ctx.font = '700 44px ui-sans-serif, system-ui, sans-serif';
  ctx.fillText(params.learnerName, 76, 168);

  ctx.fillStyle = '#94a3b8';
  ctx.font = '400 20px ui-sans-serif, system-ui, sans-serif';
  ctx.fillText(
    'Real JavaScript engineering progress backed by live Web Worker tests & drills.',
    76,
    208
  );

  // 4 Stat boxes
  const stats = [
    {
      label: 'LESSONS UNDERSTOOD',
      value: `${params.understoodTopics} / ${params.totalTopics}`,
    },
    {
      label: 'LIVE BUGS FIXED',
      value: `${params.bugsSolved} / ${params.totalBugs}`,
    },
    {
      label: 'DAILY JS SOLVED',
      value: `${params.dailySolvedCount}`,
    },
    {
      label: 'BEST FEED COMBO',
      value: `${params.bestCombo}x`,
    },
  ];

  stats.forEach((stat, idx) => {
    const x = 76 + idx * 266;
    const y = 264;
    ctx.fillStyle = '#111827';
    ctx.fillRect(x, y, 244, 148);
    ctx.strokeStyle = '#1f2937';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(x, y, 244, 148);

    ctx.fillStyle = '#94a3b8';
    ctx.font = '600 13px ui-monospace, SFMono-Regular, monospace';
    ctx.fillText(stat.label, x + 22, y + 46);

    ctx.fillStyle = '#f8fafc';
    ctx.font = '700 38px ui-sans-serif, system-ui, sans-serif';
    ctx.fillText(stat.value, x + 22, y + 106);
  });

  // Footer
  ctx.fillStyle = '#38bdf8';
  ctx.font = '600 18px ui-sans-serif, system-ui, sans-serif';
  ctx.fillText(
    `${params.earnedCount} Verified Milestones Earned · ${params.solvedChallenges} Challenges Solved`,
    76,
    492
  );

  ctx.fillStyle = '#64748b';
  ctx.font = '400 15px ui-monospace, SFMono-Regular, monospace';
  ctx.fillText(
    `Generated ${new Date().toISOString().slice(0, 10)} · frontendmasterylab`,
    76,
    540
  );

  const link = document.createElement('a');
  link.download = `frontend-mastery-snapshot-${new Date().toISOString().slice(0, 10)}.png`;
  link.href = canvas.toDataURL('image/png');
  link.click();
}

export function MilestonesHubClient() {
  const store = useLearningStore();
  const [copied, setCopied] = useState(false);

  const learningSnapshot: LearningState = useMemo(
    () => ({
      version: 2,
      topicProgress: store.topicProgress,
      challengeAttempts: store.challengeAttempts,
      activeDays: store.activeDays,
      lastVisitedTopicId: store.lastVisitedTopicId,
      preferences: store.preferences,
      practiceSessions: store.practiceSessions,
      questionHistory: store.questionHistory,
      revisionSchedule: store.revisionSchedule,
      realWorldProgress: store.realWorldProgress,
      mistakesLog: store.mistakesLog ?? [],
      savedSnippets: store.savedSnippets ?? [],
      questionReviewQueue: store.questionReviewQueue ?? {},
      dailyPuzzleHistory: store.dailyPuzzleHistory ?? {},
      feedStats: store.feedStats ?? {
        totalAnswered: 0,
        totalCorrect: 0,
        bestCombo: 0,
        bestBlitzScore: 0,
        lastPlayedAt: null,
      },
      solvedBugIds: store.solvedBugIds ?? [],
    }),
    [store]
  );

  const metrics = useMemo(
    () => computeMilestones(learningSnapshot),
    [learningSnapshot]
  );

  const learnerName =
    store.serverProfile?.displayName ??
    (store.serverProfile?.username
      ? `@${store.serverProfile.username}`
      : 'Frontend Engineer');

  const handleCopyText = async () => {
    const text = [
      `Frontend Mastery Lab — Verified Skill Snapshot (${learnerName})`,
      `• Lessons Understood: ${metrics.understoodTopics}/${metrics.totalTopics}`,
      `• Live Frontend Bugs Squashed: ${metrics.bugsSolved}/${metrics.totalBugs}`,
      `• Daily 60s JS Solved: ${metrics.dailySolvedCount}`,
      `• Quick-Fire Best Combo: ${metrics.feedBestCombo}x (60s Blitz PB: ${metrics.feedBestBlitz})`,
      `• Verified Milestones Earned: ${metrics.earnedCount}`,
    ].join('\n');
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard unavailable
    }
  };

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-4 border-b border-border pb-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <Award className="h-4 w-4 text-accent" />
            <h1 className="text-xl font-semibold tracking-tight text-foreground">
              Mastery Milestones &amp; Shareable Snapshot
            </h1>
          </div>
          <p className="max-w-2xl text-xs text-muted-foreground">
            Every milestone here is earned strictly from verified lessons,
            automated Web Worker tests, Daily JS solves, and Live Bug Lab fixes.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button
            type="button"
            size="sm"
            variant="outline"
            onClick={() => void handleCopyText()}
            className="gap-1.5 text-xs"
          >
            {copied ? (
              <Check className="h-3.5 w-3.5 text-emerald-500" />
            ) : (
              <Copy className="h-3.5 w-3.5" />
            )}
            <span>{copied ? 'Summary Copied' : 'Copy Summary'}</span>
          </Button>
          <Button
            type="button"
            size="sm"
            onClick={() =>
              downloadSnapshotPng({
                learnerName,
                understoodTopics: metrics.understoodTopics,
                totalTopics: metrics.totalTopics,
                solvedChallenges: metrics.solvedChallenges,
                dailySolvedCount: metrics.dailySolvedCount,
                bugsSolved: metrics.bugsSolved,
                totalBugs: metrics.totalBugs,
                bestCombo: metrics.feedBestCombo,
                earnedCount: metrics.earnedCount,
              })
            }
            className="gap-1.5 text-xs"
          >
            <Download className="h-3.5 w-3.5" />
            <span>Download PNG Card</span>
          </Button>
        </div>
      </header>

      {/* Live Shareable Snapshot Card Preview */}
      <section className="rounded-md border border-border bg-surface p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <p className="font-mono text-[11px] uppercase tracking-wider text-accent">
              Live Skill Snapshot
            </p>
            <h2 className="text-lg font-semibold text-foreground">
              {learnerName}
            </h2>
          </div>
          <Badge variant="accent" className="gap-1 font-mono text-[11px]">
            <Sparkles className="h-3 w-3" />
            {metrics.earnedCount} Milestones Earned
          </Badge>
        </div>

        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-sm border border-border bg-surface-subtle/40 p-3">
            <p className="font-mono text-[10px] text-muted-foreground">
              LESSONS UNDERSTOOD
            </p>
            <p className="mt-1 text-xl font-semibold text-foreground">
              {metrics.understoodTopics}
              <span className="text-xs font-normal text-muted-foreground">
                /{metrics.totalTopics}
              </span>
            </p>
          </div>
          <div className="rounded-sm border border-border bg-surface-subtle/40 p-3">
            <p className="font-mono text-[10px] text-muted-foreground">
              LIVE BUGS SQUASHED
            </p>
            <p className="mt-1 text-xl font-semibold text-foreground">
              {metrics.bugsSolved}
              <span className="text-xs font-normal text-muted-foreground">
                /{metrics.totalBugs}
              </span>
            </p>
          </div>
          <div className="rounded-sm border border-border bg-surface-subtle/40 p-3">
            <p className="font-mono text-[10px] text-muted-foreground">
              DAILY JS SOLVED
            </p>
            <p className="mt-1 text-xl font-semibold text-foreground">
              {metrics.dailySolvedCount}
            </p>
          </div>
          <div className="rounded-sm border border-border bg-surface-subtle/40 p-3">
            <p className="font-mono text-[10px] text-muted-foreground">
              FEED COMBO / BLITZ PB
            </p>
            <p className="mt-1 text-xl font-semibold text-foreground">
              {metrics.feedBestCombo}×{' '}
              <span className="text-xs font-normal text-muted-foreground">
                · {metrics.feedBestBlitz} blitz
              </span>
            </p>
          </div>
        </div>
      </section>

      {/* Engineering Habit & Lab Badges */}
      <section className="space-y-3">
        <h2 className="text-sm font-semibold text-foreground">
          Practical Engineering Badges
        </h2>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {metrics.badges.map((badge) => (
            <Link
              key={badge.id}
              href={badge.href}
              className={cn(
                'flex flex-col justify-between gap-3 rounded-md border p-4 transition-colors',
                badge.earned
                  ? 'border-emerald-500/45 bg-emerald-500/5 hover:border-emerald-500/70'
                  : 'border-border bg-surface hover:border-accent/50'
              )}
            >
              <div className="space-y-1">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-foreground">
                    {badge.title}
                  </span>
                  {badge.earned ? (
                    <CheckCircle2 className="h-4 w-4 text-emerald-500" />
                  ) : (
                    <Lock className="h-3.5 w-3.5 text-muted-foreground" />
                  )}
                </div>
                <p className="text-xs leading-relaxed text-muted-foreground">
                  {badge.description}
                </p>
              </div>
              <span className="font-mono text-[11px] text-muted-foreground">
                {badge.progressLabel}
              </span>
            </Link>
          ))}
        </div>
      </section>

      {/* 9 Curriculum Stage Mastery Badges */}
      <section className="space-y-3">
        <h2 className="text-sm font-semibold text-foreground">
          Curriculum Stage Mastery (Stages 1–9)
        </h2>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {metrics.stages.map((stage) => (
            <Link
              key={stage.stageNumber}
              href={stage.href}
              className={cn(
                'space-y-2.5 rounded-md border p-4 transition-colors',
                stage.verified
                  ? 'border-emerald-500/45 bg-emerald-500/5 hover:border-emerald-500/70'
                  : 'border-border bg-surface hover:border-accent/50'
              )}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-[11px] text-accent">
                  Stage {stage.stageNumber}
                </span>
                <Badge variant={stage.verified ? 'success' : 'outline'} className="text-[10px]">
                  {stage.verified ? 'Verified' : `${stage.pct}%`}
                </Badge>
              </div>
              <p className="text-xs font-semibold text-foreground">
                {stage.title}
              </p>
              <div className="h-1.5 w-full overflow-hidden rounded-full bg-surface-subtle">
                <div
                  className="h-full bg-accent transition-all"
                  style={{ width: `${stage.pct}%` }}
                />
              </div>
              <div className="flex items-center justify-between font-mono text-[10px] text-muted-foreground">
                <span>
                  {stage.understoodCount}/{stage.totalCount} lessons
                </span>
                <span>
                  {stage.capstoneSolved ? 'Capstone Passed' : 'Capstone Pending'}
                </span>
              </div>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
