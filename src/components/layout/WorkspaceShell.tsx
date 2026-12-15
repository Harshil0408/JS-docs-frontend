import { Suspense, type ReactNode } from 'react';
import type { ContextualTopicMeta } from '@/components/layout/ContextualPanel';
import { ShellFrameClient } from '@/components/layout/ShellFrameClient';
import { ShellSessionStream } from '@/components/layout/ShellSessionStream';
import { getAllTopics } from '@/config/curriculum';

interface WorkspaceShellProps {
  activeTopic?: ContextualTopicMeta | null;
  /**
   * Set to `true` on public SSG routes so SSR never calls `cookies()` during
   * `next build`, preserving static prerendering (`●`).
   */
  staticShell?: boolean;
  children: ReactNode;
}

/**
 * Lightweight global workspace shell.
 * Passes ONLY compact topic IDs (never the full 124-topic sidebar metadata tree)
 * so Playground, Bug Lab, Quick Feed, Dashboard, Projects, and Settings stay fast.
 * The full 124-lesson LearningSidebar is mounted exclusively inside `/javascript/layout.tsx`.
 */
export function WorkspaceShell({
  activeTopic,
  staticShell = false,
  children,
}: WorkspaceShellProps) {
  const topicIds = getAllTopics()
    .filter((t) => t.publicationStatus !== 'planned')
    .map((t) => t.id);

  return (
    <ShellFrameClient
      topicIds={topicIds}
      activeTopic={activeTopic}
      sessionStreamSlot={
        staticShell ? null : (
          <Suspense fallback={null}>
            <ShellSessionStream />
          </Suspense>
        )
      }
    >
      {children}
    </ShellFrameClient>
  );
}
