import type { Metadata } from 'next';
import { MilestonesHubClient } from '@/features/engagement/components/MilestonesHubClient';

export const metadata: Metadata = {
  title: 'Mastery Milestones & Shareable Skill Snapshot',
  description:
    'Track your verified stage milestones, Live Bug Lab fixes, and download a shareable PNG skill snapshot.',
  robots: {
    index: false,
    follow: false,
  },
};

export default function MilestonesPage() {
  return <MilestonesHubClient />;
}
