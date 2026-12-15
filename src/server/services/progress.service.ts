import 'server-only';

import { getAllTopics, getModuleForTopic, getTopicById, getTopicHref } from '@/config/curriculum';
import { ALL_REAL_WORLD_PROJECTS } from '@/content/projects';
import {
  getChallengeDifficultyStats,
  getRevisionCandidates,
  type RevisionCandidate,
} from '@/features/revision/lib/revision-scheduler';
import { calculateLearningStreak } from '@/lib/utils/streak';
import {
  createEmptyServerLearningState,
  fileProgressRepository,
} from '@/server/repositories/file-progress.repository';
import {
  getReadOnlyServerSession,
  listServerPublicProfiles,
  type ServerSessionContext,
} from '@/server/services/auth.service';
import type { LearningState, TopicProgressRecord } from '@/types/progress';

export interface ServerShellContextData {
  session: ServerSessionContext;
  profiles: Awaited<ReturnType<typeof listServerPublicProfiles>>;
  state: LearningState;
  dueRevisionCount: number;
}

export async function getServerLearningStateForRead(): Promise<{
  session: ServerSessionContext;
  state: LearningState;
}> {
  const session = await getReadOnlyServerSession();
  if (!session.ownerId) {
    return {
      session,
      state: createEmptyServerLearningState(),
    };
  }
  const state = await fileProgressRepository.loadProgress(session.ownerId);
  return { session, state };
}

export async function getServerShellContextData(): Promise<ServerShellContextData> {
  const [{ session, state }, profiles] = await Promise.all([
    getServerLearningStateForRead(),
    listServerPublicProfiles(),
  ]);

  const topics = getAllTopics();
  const candidates = getRevisionCandidates({
    topics,
    topicProgress: state.topicProgress,
    challengeAttempts: state.challengeAttempts,
    practiceSessions: state.practiceSessions,
    questionHistory: state.questionHistory,
    revisionSchedule: state.revisionSchedule,
  });

  return {
    session,
    profiles,
    state,
    dueRevisionCount: candidates.filter((c) => c.reason !== 'mastered').length,
  };
}

export interface DashboardServerSummary {
  totalTopics: number;
  explored: number;
  understood: number;
  bookmarked: number;
  needsRevision: number;
  solvedChallenges: number;
  totalChallenges: number;
  difficultyBreakdown: ReturnType<typeof getChallengeDifficultyStats>;
  currentStreak: number;
  longestStreak: number;
  totalPracticeSessions: number;
  avgPracticePct: number | null;
  weakConcepts: string[];
  solvedProjects: number;
  totalProjects: number;
  dueRevisionCount: number;
  resumeTopic: {
    id: string;
    title: string;
    href: string;
    isResuming: boolean;
  } | null;
  bookmarkedTopics: Array<{ id: string; title: string; href: string }>;
  topicStatuses: Record<string, TopicProgressRecord>;
  dailyPuzzleHistory: Record<
    string,
    {
      dateKey: string;
      puzzleId: string;
      selectedIndex: number;
      correct: boolean;
      solvedAt: string;
      timeSpentSec: number;
    }
  >;
}

export async function getDashboardSummaryForSession(): Promise<DashboardServerSummary> {
  const { state } = await getServerLearningStateForRead();
  const allTopics = getAllTopics();

  let explored = 0;
  let understood = 0;
  let bookmarked = 0;
  let needsRevision = 0;

  for (const topic of allTopics) {
    const rec = state.topicProgress[topic.id];
    if (!rec) continue;
    if (rec.status === 'explored') explored += 1;
    if (rec.status === 'understood') {
      explored += 1;
      understood += 1;
    }
    if (rec.bookmarked) bookmarked += 1;
    if (rec.needsRevision) needsRevision += 1;
  }

  const solvedChallenges = Object.values(state.challengeAttempts).filter(
    (c) => c.solved
  ).length;
  const difficultyBreakdown = getChallengeDifficultyStats(state.challengeAttempts);
  const totalChallenges = Object.values(difficultyBreakdown).reduce(
    (sum, item) => sum + item.total,
    0
  );
  const streak = calculateLearningStreak(state.activeDays);
  const totalPracticeSessions = state.practiceSessions.length;
  const avgPracticePct =
    totalPracticeSessions > 0
      ? Math.round(
          state.practiceSessions.reduce((acc, s) => acc + s.percentage, 0) /
            totalPracticeSessions
        )
      : null;

  const weakConcepts = Array.from(
    new Set(
      Object.values(state.questionHistory)
        .filter((q) => !q.lastCorrect)
        .map((q) => q.conceptTag)
    )
  );

  const solvedProjects = ALL_REAL_WORLD_PROJECTS.filter(
    (p) => state.realWorldProgress[p.id]?.solved
  ).length;

  const dueRevisionCount = getRevisionCandidates({
    topics: allTopics,
    topicProgress: state.topicProgress,
    challengeAttempts: state.challengeAttempts,
    practiceSessions: state.practiceSessions,
    questionHistory: state.questionHistory,
    revisionSchedule: state.revisionSchedule,
  }).filter((c) => c.reason !== 'mastered').length;

  const resumeCandidate = state.lastVisitedTopicId
    ? getTopicById(state.lastVisitedTopicId) ?? allTopics[0]
    : allTopics[0];

  const bookmarkedTopics = allTopics
    .filter((t) => state.topicProgress[t.id]?.bookmarked)
    .map((t) => ({ id: t.id, title: t.title, href: getTopicHref(t) }));

  return {
    totalTopics: allTopics.length,
    explored,
    understood,
    bookmarked,
    needsRevision,
    solvedChallenges,
    totalChallenges,
    difficultyBreakdown,
    currentStreak: streak.currentStreak,
    longestStreak: streak.longestStreak,
    totalPracticeSessions,
    avgPracticePct,
    weakConcepts,
    solvedProjects,
    totalProjects: ALL_REAL_WORLD_PROJECTS.length,
    dueRevisionCount,
    resumeTopic: resumeCandidate
      ? {
          id: resumeCandidate.id,
          title: resumeCandidate.title,
          href: getTopicHref(resumeCandidate),
          isResuming: Boolean(state.lastVisitedTopicId),
        }
      : null,
    bookmarkedTopics,
    topicStatuses: state.topicProgress,
    dailyPuzzleHistory: state.dailyPuzzleHistory ?? {},
  };
}

export async function getRevisionPageDataForSession(): Promise<{
  candidates: Array<
    RevisionCandidate & {
      moduleCode: string;
      topicHref: string;
    }
  >;
}> {
  const { state } = await getServerLearningStateForRead();
  const raw = getRevisionCandidates({
    topics: getAllTopics(),
    topicProgress: state.topicProgress,
    challengeAttempts: state.challengeAttempts,
    practiceSessions: state.practiceSessions,
    questionHistory: state.questionHistory,
    revisionSchedule: state.revisionSchedule,
  });

  return {
    candidates: raw.map((c) => ({
      ...c,
      moduleCode: getModuleForTopic(c.topic.id)?.code ?? '',
      topicHref: getTopicHref(c.topic),
    })),
  };
}
