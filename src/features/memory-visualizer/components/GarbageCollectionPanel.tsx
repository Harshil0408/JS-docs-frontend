'use client';

import { Info, Recycle, ShieldAlert } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Switch } from '@/components/ui/switch';
import type { ExecutionStepSnapshot } from '@/types/interpreter';

interface GarbageCollectionPanelProps {
  snapshot: ExecutionStepSnapshot;
  highlightMarkSweep: boolean;
  onToggleMarkSweep: (next: boolean) => void;
}

export function GarbageCollectionPanel({
  snapshot,
  highlightMarkSweep,
  onToggleMarkSweep,
}: GarbageCollectionPanelProps) {
  const dataHeap = snapshot.heap.filter((h) => h.kind !== 'function');
  const reachable = dataHeap.filter((h) => h.reachable);
  const unreachable = dataHeap.filter((h) => !h.reachable);

  return (
    <div className="rounded-md border border-border bg-surface p-3.5 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border pb-2.5">
        <div className="flex items-center gap-2">
          <Recycle className="h-4 w-4 text-emerald-500" />
          <h3 className="text-xs font-semibold text-foreground">
            Mark-and-Sweep Reachability Inspector
          </h3>
        </div>

        <label className="flex items-center gap-2 text-xs text-muted-foreground cursor-pointer">
          <span>Highlight Mark-and-Sweep Roots</span>
          <Switch
            checked={highlightMarkSweep}
            onCheckedChange={onToggleMarkSweep}
            aria-label="Highlight Mark-and-Sweep Roots"
          />
        </label>
      </div>

      <div className="grid gap-3 sm:grid-cols-3 text-xs">
        <div className="rounded-sm border border-border bg-surface-subtle/50 p-2.5">
          <span className="font-mono text-[10px] uppercase text-muted-foreground">
            1 · Root Set
          </span>
          <p className="mt-1 font-medium text-foreground">
            Global + {snapshot.callStack.length} Stack Frame(s)
          </p>
          <p className="mt-0.5 text-[11px] text-muted-foreground">
            Traversal starts from active variable bindings.
          </p>
        </div>

        <div className="rounded-sm border border-emerald-500/30 bg-emerald-500/5 p-2.5">
          <div className="flex items-center justify-between">
            <span className="font-mono text-[10px] uppercase text-emerald-700 dark:text-emerald-400">
              2 · Marked (Reachable)
            </span>
            <Badge variant="success">{reachable.length}</Badge>
          </div>
          <p className="mt-1 font-mono text-[11px] text-foreground">
            {reachable.length > 0
              ? reachable.map((r) => r.id).join(', ')
              : 'None'}
          </p>
        </div>

        <div className="rounded-sm border border-rose-500/30 bg-rose-500/5 p-2.5">
          <div className="flex items-center justify-between">
            <span className="font-mono text-[10px] uppercase text-rose-700 dark:text-rose-400">
              3 · Unreachable (Sweepable)
            </span>
            <Badge variant="danger">{unreachable.length}</Badge>
          </div>
          <p className="mt-1 font-mono text-[11px] text-foreground">
            {unreachable.length > 0
              ? unreachable.map((u) => u.id).join(', ')
              : 'None'}
          </p>
        </div>
      </div>

      <div className="flex items-start gap-2 rounded-sm border border-border bg-surface-subtle/40 px-3 py-2 text-[11px] text-muted-foreground">
        {unreachable.length > 0 ? (
          <ShieldAlert className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-500" />
        ) : (
          <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-accent" />
        )}
        <p>
          <strong className="font-medium text-foreground">
            Engine-managed disclaimer:
          </strong>{' '}
          JavaScript engines manage garbage collection autonomously using generational and concurrent collectors. This simulator accurately computes object reachability from active roots rather than forcing physical engine GC.
        </p>
      </div>
    </div>
  );
}
