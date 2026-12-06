import { Suspense, type ReactNode } from 'react';
import type { ContextualTopicMeta } from '@/components/layout/ContextualPanel';
import { ShellFrameClient } from '@/components/layout/ShellFrameClient';
import { ShellSessionStream } from '@/components/layout/ShellSessionStream';
import { getPublicSidebarNav } from '@/server/services/curriculum.service';

interface WorkspaceShellProps {
  activeTopic?: ContextualTopicMeta | null;
  breadcrumb?: string;
  /**
   * Set to `true` on public SSG pages (`/roadmap/[week]/[topic]`, `/projects`, `/projects/[id]`)
   * so SSR never calls `cookies()` during `next build`, preserving static prerendering (`●`).
   * Personalized dynamic routes (`/`, `/revision`, `/settings`) keep `staticShell={false}`
   * to stream server progress immediately inside `<Suspense>`.
   */
  staticShell?: boolean;
  children: ReactNode;
}

export function WorkspaceShell({
  activeTopic,
  breadcrumb = 'Week 1 Roadmap',
  staticShell = false,
  children,
}: WorkspaceShellProps) {
  const nav = getPublicSidebarNav();

  return (
    <ShellFrameClient
      nav={nav}
      activeTopic={activeTopic}
      breadcrumb={breadcrumb}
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
