'use client';

import { useEffect, useState } from 'react';
import { Check, CloudOff, Loader2, AlertCircle } from 'lucide-react';
import {
  flushOfflineMutationQueue,
  subscribeToSyncState,
  type SaveSyncState,
} from '@/lib/api/backend-client';
import { AppTooltip } from '@/features/tooltips';

export function SaveStatusBadge() {
  const [syncState, setSyncState] = useState<SaveSyncState>('idle');
  const [pendingCount, setPendingCount] = useState(0);

  useEffect(() => {
    return subscribeToSyncState((next, count) => {
      setSyncState(next);
      setPendingCount(count);
    });
  }, []);

  if (syncState === 'idle' && pendingCount === 0) {
    return null;
  }

  if (syncState === 'saving') {
    return (
      <span className="inline-flex items-center gap-1 rounded-sm border border-border bg-surface-subtle/60 px-2 py-0.5 font-mono text-[10px] text-muted-foreground">
        <Loader2 className="h-3 w-3 animate-spin text-accent" />
        <span className="hidden sm:inline">Saving…</span>
      </span>
    );
  }

  if (syncState === 'offline-queued' || pendingCount > 0) {
    return (
      <AppTooltip
        content="Waiting to sync"
        description={`${pendingCount} change${pendingCount === 1 ? '' : 's'} saved locally. Click to retry syncing to the backend.`}
        placement="bottom"
      >
        <button
          type="button"
          onClick={() => void flushOfflineMutationQueue()}
          className="inline-flex cursor-pointer items-center gap-1 rounded-sm border border-amber-500/40 bg-amber-500/10 px-2 py-0.5 font-mono text-[10px] text-amber-700 dark:text-amber-300"
        >
          <CloudOff className="h-3 w-3" />
          <span className="hidden sm:inline">Queued ({pendingCount})</span>
        </button>
      </AppTooltip>
    );
  }

  if (syncState === 'error') {
    return (
      <span className="inline-flex items-center gap-1 rounded-sm border border-rose-500/40 bg-rose-500/10 px-2 py-0.5 font-mono text-[10px] text-rose-700 dark:text-rose-300">
        <AlertCircle className="h-3 w-3" />
        <span className="hidden sm:inline">Sync issue</span>
      </span>
    );
  }

  return (
    <span className="inline-flex items-center gap-1 rounded-sm border border-emerald-500/30 bg-emerald-500/10 px-2 py-0.5 font-mono text-[10px] text-emerald-700 dark:text-emerald-300">
      <Check className="h-3 w-3" />
      <span className="hidden sm:inline">Saved</span>
    </span>
  );
}
