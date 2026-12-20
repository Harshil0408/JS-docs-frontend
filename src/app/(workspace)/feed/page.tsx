import type { Metadata } from 'next';
import { QuickFireFeedClient } from '@/features/engagement/components/QuickFireFeedClient';
import { buildPublicMetadata } from '@/lib/seo/metadata';
import { fileProgressRepository } from '@/server/repositories/file-progress.repository';
import { getReadOnlyServerSession } from '@/server/services/auth.service';
import { feedService } from '@/server/services/feed.service';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = buildPublicMetadata({
  title: 'JavaScript Quick-Fire Practice & 60-Second Blitz Quiz',
  description:
    'Sharpen JavaScript output prediction and bug-spotting reflexes with 732 bite-sized practice cards, keyboard shortcuts, and timed 60-second Blitz rounds.',
  pathname: '/feed',
});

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
