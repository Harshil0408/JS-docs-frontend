import type { ReactNode } from 'react';
import { LearningWorkspaceFrame } from '@/components/layout/LearningWorkspaceFrame';
import { getPublicSidebarNav } from '@/server/services/curriculum.service';

/**
 * Dedicated Learning Layout for `/javascript`, `/javascript/stages/[stage]`,
 * `/javascript/groups/[group]`, and `/javascript/[slug]`.
 *
 * Isolates the 124-lesson documentation sidebar strictly to learning routes
 * so Playground, Bug Lab, Quick Feed, Dashboard, Projects, and Settings never
 * serialize or render the full curriculum tree.
 */
export default function JavaScriptLearningLayout({
  children,
}: {
  children: ReactNode;
}) {
  const nav = getPublicSidebarNav();
  return <LearningWorkspaceFrame nav={nav}>{children}</LearningWorkspaceFrame>;
}
