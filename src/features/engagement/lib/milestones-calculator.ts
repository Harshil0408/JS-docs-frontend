import { WEEKS } from '@/config/curriculum';
import { LIVE_BUG_SCENARIOS } from '@/features/engagement/data/live-bugs';
import type { LearningState } from '@/types/progress';

export interface StageMilestone {
  stageNumber: number;
  title: string;
  understoodCount: number;
  totalCount: number;
  pct: number;
  capstoneSolved: boolean;
  verified: boolean;
  href: string;
}

export interface AchievementBadge {
  id: string;
  title: string;
  description: string;
  earned: boolean;
  progressLabel: string;
  href: string;
}

export interface MilestonesSnapshot {
  totalTopics: number;
  understoodTopics: number;
  solvedChallenges: number;
  dailySolvedCount: number;
  feedAnswered: number;
  feedBestCombo: number;
  feedBestBlitz: number;
  bugsSolved: number;
  totalBugs: number;
  stages: StageMilestone[];
  badges: AchievementBadge[];
  earnedCount: number;
}

export function computeMilestones(state: LearningState): MilestonesSnapshot {
  const topicProgress = state.topicProgress ?? {};
  const challengeAttempts = state.challengeAttempts ?? {};
  const dailyHistory = state.dailyPuzzleHistory ?? {};
  const feedStats = state.feedStats ?? {
    totalAnswered: 0,
    totalCorrect: 0,
    bestCombo: 0,
    bestBlitzScore: 0,
    lastPlayedAt: null,
  };
  const solvedBugIds = state.solvedBugIds ?? [];

  let totalTopics = 0;
  let understoodTopics = 0;

  const stages: StageMilestone[] = WEEKS.map((week) => {
    const topicIds = week.modules.flatMap((m) => m.topics.map((t) => t.id));
    const count = topicIds.length;
    const understood = topicIds.filter(
      (id) => topicProgress[id]?.status === 'understood'
    ).length;
    totalTopics += count;
    understoodTopics += understood;

    const capstoneId = `capstone-stage-${week.number}`;
    const capstoneSolved = Boolean(challengeAttempts[capstoneId]?.solved);
    const pct = count > 0 ? Math.round((understood / count) * 100) : 0;

    return {
      stageNumber: week.number,
      title: week.title,
      understoodCount: understood,
      totalCount: count,
      pct,
      capstoneSolved,
      verified: capstoneSolved || (count > 0 && understood === count),
      href: `/javascript/stages/stage-${week.number}`,
    };
  });

  const solvedChallenges = Object.values(challengeAttempts).filter(
    (c) => c.solved
  ).length;
  const dailySolvedCount = Object.values(dailyHistory).filter(
    (d) => d.correct
  ).length;
  const bugsSolved = solvedBugIds.length;
  const totalBugs = LIVE_BUG_SCENARIOS.length;

  const badges: AchievementBadge[] = [
    {
      id: 'daily-first',
      title: 'Daily Reflex',
      description: 'Predict and solve your first Daily 60-Second JS Brainteaser.',
      earned: dailySolvedCount >= 1,
      progressLabel: `${Math.min(dailySolvedCount, 1)}/1 solved`,
      href: '/daily',
    },
    {
      id: 'daily-five',
      title: 'Sharp Runtime Instinct',
      description: 'Solve 5 Daily JS Brainteasers from Today or the 7-day archive.',
      earned: dailySolvedCount >= 5,
      progressLabel: `${Math.min(dailySolvedCount, 5)}/5 solved`,
      href: '/daily',
    },
    {
      id: 'feed-combo-5',
      title: 'Quick-Fire 5× Combo',
      description: 'Answer 5 consecutive cards accurately in Quick-Fire Feed.',
      earned: feedStats.bestCombo >= 5,
      progressLabel: `Best combo: ${feedStats.bestCombo}/5`,
      href: '/feed',
    },
    {
      id: 'feed-blitz-5',
      title: '60-Second Blitz Runner',
      description: 'Score at least 5 correct answers in a single 60-Second Blitz round.',
      earned: feedStats.bestBlitzScore >= 5,
      progressLabel: `Blitz PB: ${feedStats.bestBlitzScore}/5`,
      href: '/feed',
    },
    {
      id: 'bug-lab-3',
      title: 'Live Bug Hunter',
      description: 'Reproduce and fix 3 real broken frontend widgets in the Live Bug Lab.',
      earned: bugsSolved >= 3,
      progressLabel: `${Math.min(bugsSolved, 3)}/3 bugs fixed`,
      href: '/bug-lab',
    },
    {
      id: 'bug-lab-all',
      title: 'Bug Lab Master',
      description: `Fix all ${totalBugs} real-world interactive frontend bugs.`,
      earned: bugsSolved >= totalBugs,
      progressLabel: `${bugsSolved}/${totalBugs} bugs fixed`,
      href: '/bug-lab',
    },
  ];

  const earnedCount =
    stages.filter((s) => s.verified).length +
    badges.filter((b) => b.earned).length;

  return {
    totalTopics,
    understoodTopics,
    solvedChallenges,
    dailySolvedCount,
    feedAnswered: feedStats.totalAnswered,
    feedBestCombo: feedStats.bestCombo,
    feedBestBlitz: feedStats.bestBlitzScore,
    bugsSolved,
    totalBugs,
    stages,
    badges,
    earnedCount,
  };
}
