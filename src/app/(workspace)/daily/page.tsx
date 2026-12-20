import type { Metadata } from 'next';
import { DailyPuzzleHubClient } from '@/features/engagement/components/DailyPuzzleHubClient';
import { buildPublicMetadata } from '@/lib/seo/metadata';

export const metadata: Metadata = buildPublicMetadata({
  title: 'Daily JavaScript Output Puzzle & 60-Second Brainteaser',
  description:
    'Practice one JavaScript output prediction puzzle every day with step-by-step explanations and an inline Web Worker sandbox.',
  pathname: '/daily',
});

export default function DailyPuzzlePage() {
  return <DailyPuzzleHubClient />;
}
