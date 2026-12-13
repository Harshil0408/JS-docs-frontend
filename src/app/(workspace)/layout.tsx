import type { ReactNode } from 'react';
import { WorkspaceShell } from '@/components/layout/WorkspaceShell';

/**
 * Persistent App Router layout shared by all workspace routes (`/dashboard`,
 * `/roadmap/[week]/[topic]`, `/projects`, `/projects/[id]`, `/revision`, `/settings`).
 *
 * Keeping `<WorkspaceShell>` inside this shared layout guarantees that `<LeftSidebar>`
 * never unmounts or resets its scroll position / expanded sections on topic navigation,
 * while `staticShell` preserves static prerendering (`SSG`) for all 124 public topic pages.
 */
export default function WorkspaceGroupLayout({
  children,
}: {
  children: ReactNode;
}) {
  return <WorkspaceShell staticShell>{children}</WorkspaceShell>;
}
