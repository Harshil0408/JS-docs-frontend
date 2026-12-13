import { NextResponse } from 'next/server';
import { getServerLearningStateForRead } from '@/server/services/progress.service';

export const dynamic = 'force-dynamic';

export async function GET() {
  const { session, state } = await getServerLearningStateForRead();
  const understoodCount = Object.values(state.topicProgress).filter(
    (p) => p.status === 'understood'
  ).length;
  const bookmarkedCount = Object.values(state.topicProgress).filter(
    (p) => p.bookmarked
  ).length;
  const revisionCount = Object.values(state.topicProgress).filter(
    (p) => p.needsRevision
  ).length;

  return NextResponse.json(
    {
      isAuthenticated: session.isAuthenticated,
      profile: session.profile,
      summary: {
        understoodCount,
        bookmarkedCount,
        revisionCount,
        practiceSessionsCount: state.practiceSessions.length,
        activeDaysCount: state.activeDays.length,
        lastVisitedTopicId: state.lastVisitedTopicId,
      },
      state,
    },
    {
      headers: {
        'Cache-Control': 'private, no-store',
      },
    }
  );
}
