import type { Metadata } from 'next';
import { WorkspaceMetaSync } from '@/components/layout/WorkspaceMetaSync';
import { PlaygroundWorkbenchClient } from '@/features/playground/components/PlaygroundWorkbenchClient';

export const metadata: Metadata = {
  title: 'JavaScript Playground',
  description:
    'Isolated Web Worker JavaScript sandbox with saved snippets and instant console output.',
  robots: {
    index: false,
    follow: false,
  },
};

export default async function PlaygroundPage({
  searchParams,
}: {
  searchParams: Promise<{ code?: string; title?: string; topic?: string }>;
}) {
  const params = await searchParams;

  return (
    <>
      <WorkspaceMetaSync breadcrumb="Workspace › JavaScript Playground" />
      <PlaygroundWorkbenchClient
        initialCode={params.code}
        initialTitle={params.title}
        initialTopicId={params.topic}
      />
    </>
  );
}
