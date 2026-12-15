import type { Metadata } from 'next';
import { QuickFireFeedClient } from '@/features/engagement/components/QuickFireFeedClient';
import { fileProgressRepository } from '@/server/repositories/file-progress.repository';
import { getReadOnlyServerSession } from '@/server/services/auth.service';
import { feedService } from '@/server/services/feed.service';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Quick-Fire Code Feed & 60s Blitz',
  description:
    'Bite-sized JavaScript output prediction and bug spotting cards built for 2-minute work breaks.',
};

export default async function QuickFireFeedPage() {
  const session = await getReadOnlyServerSession();
  const state = session.ownerId
    ? await fileProgressRepository.loadProgress(session.ownerId)
    : null;

  const initialCards = feedService.getDeck({
    filter: 'all',
    limit: 30,
    seed: 20261213,
    state,
  });
  const totalPoolSize = feedService.getTotalFeedPoolSize();

  return (
    <QuickFireFeedClient
      initialCards={initialCards}
      totalPoolSize={totalPoolSize}
    />
  );
}
