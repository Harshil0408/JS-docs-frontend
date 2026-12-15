import type { Metadata } from 'next';
import { LiveBugLabClient } from '@/features/engagement/components/LiveBugLabClient';

export const metadata: Metadata = {
  title: 'Interactive Live Bug Lab',
  description:
    'Reproduce real frontend bugs inside live interactive widgets, edit the JavaScript, and verify fixes against automated tests.',
};

export default function LiveBugLabPage() {
  return <LiveBugLabClient />;
}
