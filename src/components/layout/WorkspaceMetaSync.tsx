'use client';

import { useEffect } from 'react';
import type { ContextualTopicMeta } from '@/components/layout/ContextualPanel';
import { useLabSessionStore } from '@/stores/useLabSessionStore';

interface WorkspaceMetaSyncProps {
  breadcrumb: string;
  activeTopic?: ContextualTopicMeta | null;
}

export function WorkspaceMetaSync({
  breadcrumb,
  activeTopic = null,
}: WorkspaceMetaSyncProps) {
  const setWorkspaceMeta = useLabSessionStore((s) => s.setWorkspaceMeta);

  useEffect(() => {
    setWorkspaceMeta({ breadcrumb, activeTopic });
  }, [breadcrumb, activeTopic, setWorkspaceMeta]);

  return null;
}
