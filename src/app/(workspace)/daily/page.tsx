import type { Metadata } from 'next';
import { DailyPuzzleHubClient } from '@/features/engagement/components/DailyPuzzleHubClient';

export const metadata: Metadata = {
  title: 'Daily 60-Second JS Brainteaser',
  description:
    'Solve one surprising JavaScript runtime puzzle every day with instant explanation and an inline Web Worker sandbox.',
};

export default function DailyPuzzlePage() {
  return <DailyPuzzleHubClient />;
}
