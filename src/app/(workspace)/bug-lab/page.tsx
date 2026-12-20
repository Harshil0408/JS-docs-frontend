import type { Metadata } from 'next';
import { LiveBugLabClient } from '@/features/engagement/components/LiveBugLabClient';
import { buildPublicMetadata } from '@/lib/seo/metadata';

export const metadata: Metadata = buildPublicMetadata({
  title: 'JavaScript Live Bug Lab: Debug Stale Closures & Async Widgets',
  description:
    'Reproduce real JavaScript frontend bugs inside live sandboxed widgets—stale closures, debounce floods, shared mutations, and async race conditions—then verify your fix.',
  pathname: '/bug-lab',
});

export default function LiveBugLabPage() {
  return <LiveBugLabClient />;
}
