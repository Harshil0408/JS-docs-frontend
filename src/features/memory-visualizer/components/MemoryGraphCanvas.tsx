'use client';

import { useCallback, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { GitFork, HardDrive, Trash2 } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import type { ExecutionStepSnapshot, HeapObjectSnapshot } from '@/types/interpreter';
import { cn } from '@/lib/utils/cn';

interface EdgeSpec {
  id: string;
  sourceKey: string;
  targetHeapId: string;
  shared: boolean;
  unreachable: boolean;
  mutated: boolean;
}

interface ComputedPath {
  id: string;
  d: string;
  shared: boolean;
  unreachable: boolean;
  mutated: boolean;
}

interface MemoryGraphCanvasProps {
  snapshot: ExecutionStepSnapshot;
  showFunctionsInHeap?: boolean;
  highlightMarkSweep?: boolean;
}

export function MemoryGraphCanvas({
  snapshot,
  showFunctionsInHeap = false,
  highlightMarkSweep = false,
}: MemoryGraphCanvasProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const anchorRefs = useRef<Map<string, HTMLElement>>(new Map());
  const [paths, setPaths] = useState<ComputedPath[]>([]);
  const [hoveredHeapId, setHoveredHeapId] = useState<string | null>(null);

  const visibleHeap = useMemo(() => {
    return snapshot.heap.filter((obj) =>
      showFunctionsInHeap ? true : obj.kind !== 'function'
    );
  }, [showFunctionsInHeap, snapshot.heap]);

  const heapMap = useMemo(
    () => new Map<string, HeapObjectSnapshot>(visibleHeap.map((h) => [h.id, h])),
    [visibleHeap]
  );

  // Split visible heap into top-level vs nested (referenced by another heap object) for clean left-to-right layout
  const { primaryHeap, nestedHeap } = useMemo(() => {
    const referencedByHeap = new Set<string>();
    for (const obj of visibleHeap) {
      for (const prop of obj.properties) {
        if (prop.value.heapId && heapMap.has(prop.value.heapId)) {
          referencedByHeap.add(prop.value.heapId);
        }
      }
    }
    const primary: HeapObjectSnapshot[] = [];
    const nested: HeapObjectSnapshot[] = [];
    for (const obj of visibleHeap) {
      if (referencedByHeap.has(obj.id)) {
        nested.push(obj);
      } else {
        primary.push(obj);
      }
    }
    return { primaryHeap: primary, nestedHeap: nested };
  }, [heapMap, visibleHeap]);

  const edges = useMemo<EdgeSpec[]>(() => {
    const list: EdgeSpec[] = [];
    for (const env of snapshot.environments) {
      for (const binding of env.bindings) {
        const targetId = binding.value.heapId;
        if (!targetId || !heapMap.has(targetId)) continue;
        const targetObj = heapMap.get(targetId)!;
        list.push({
          id: `env:${env.id}:${binding.name}->${targetId}`,
          sourceKey: `src-env:${env.id}:${binding.name}`,
          targetHeapId: targetId,
          shared: targetObj.referenceCount >= 2,
          unreachable: !targetObj.reachable,
          mutated: Boolean(binding.mutatedInStep || targetObj.mutatedInStep),
        });
      }
    }

    for (const obj of visibleHeap) {
      for (const prop of obj.properties) {
        const targetId = prop.value.heapId;
        if (!targetId || !heapMap.has(targetId)) continue;
        const targetObj = heapMap.get(targetId)!;
        list.push({
          id: `prop:${obj.id}:${prop.key}->${targetId}`,
          sourceKey: `src-prop:${obj.id}:${prop.key}`,
          targetHeapId: targetId,
          shared: targetObj.referenceCount >= 2,
          unreachable: !targetObj.reachable,
          mutated: Boolean(prop.mutatedInStep || targetObj.mutatedInStep),
        });
      }
    }

    return list;
  }, [heapMap, snapshot.environments, visibleHeap]);

  const registerAnchor = useCallback(
    (key: string) => (el: HTMLElement | null) => {
      if (el) {
        anchorRefs.current.set(key, el);
      } else {
        anchorRefs.current.delete(key);
      }
    },
    []
  );

  const recomputePaths = useCallback(() => {
    const container = containerRef.current;
    if (!container) return;
    const containerRect = container.getBoundingClientRect();
    const next: ComputedPath[] = [];

    for (const edge of edges) {
      const srcEl = anchorRefs.current.get(edge.sourceKey);
      const dstEl = anchorRefs.current.get(`dst-heap:${edge.targetHeapId}`);
      if (!srcEl || !dstEl) continue;

      const s = srcEl.getBoundingClientRect();
      const d = dstEl.getBoundingClientRect();

      const x1 = s.left + s.width / 2 - containerRect.left;
      const y1 = s.top + s.height / 2 - containerRect.top;
      const x2 = d.left - containerRect.left - 2;
      const y2 = d.top + d.height / 2 - containerRect.top;

      const dx = Math.max(36, Math.abs(x2 - x1) * 0.45);
      const pathD = `M ${x1} ${y1} C ${x1 + dx} ${y1}, ${x2 - dx} ${y2}, ${x2} ${y2}`;

      next.push({
        id: edge.id,
        d: pathD,
        shared: edge.shared,
        unreachable: edge.unreachable,
        mutated: edge.mutated,
      });
    }

    setPaths(next);
  }, [edges]);

  useLayoutEffect(() => {
    recomputePaths();
    const container = containerRef.current;
    if (!container || typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(() => recomputePaths());
    ro.observe(container);
    return () => ro.disconnect();
  }, [recomputePaths, snapshot]);

  const renderHeapCard = (obj: HeapObjectSnapshot) => {
    const isShared = obj.referenceCount >= 2;
    const isHovered = hoveredHeapId === obj.id;
    const isUnreachable = !obj.reachable;

    return (
      <div
        key={obj.id}
        onMouseEnter={() => setHoveredHeapId(obj.id)}
        onMouseLeave={() => setHoveredHeapId(null)}
        className={cn(
          'relative rounded-md border p-2.5 text-xs transition-colors',
          isUnreachable
            ? 'border-dashed border-rose-500/50 bg-rose-500/5 opacity-80'
            : obj.mutatedInStep
              ? 'border-amber-500/70 bg-amber-500/5'
              : highlightMarkSweep && obj.reachable
                ? 'border-emerald-500/60 bg-emerald-500/5'
                : isShared
                  ? 'border-indigo-500/50 bg-indigo-500/5'
                  : 'border-border bg-surface',
          isHovered && 'ring-1 ring-accent'
        )}
      >
        {/* Left connection anchor */}
        <span
          ref={registerAnchor(`dst-heap:${obj.id}`)}
          className={cn(
            'absolute -left-1.5 top-4 h-2.5 w-2.5 rounded-full border border-surface',
            isUnreachable
              ? 'bg-rose-500'
              : isShared
                ? 'bg-indigo-500'
                : 'bg-accent'
          )}
        />

        <div className="mb-2 flex items-center justify-between gap-2 border-b border-border pb-1.5">
          <div className="flex items-center gap-1.5">
            <span className="font-mono text-[11px] font-semibold text-indigo-600 dark:text-indigo-400">
              {obj.id}
            </span>
            <span className="text-[11px] text-muted-foreground">{obj.label}</span>
          </div>

          <div className="flex items-center gap-1">
            {isUnreachable ? (
              <Badge variant="danger">
                <Trash2 className="h-2.5 w-2.5" />
                Unreachable
              </Badge>
            ) : isShared ? (
              <Badge variant="info">
                <GitFork className="h-2.5 w-2.5" />
                Shared ({obj.referenceCount} refs)
              </Badge>
            ) : highlightMarkSweep ? (
              <Badge variant="success">Marked</Badge>
            ) : (
              <Badge variant="outline">{obj.referenceCount} ref</Badge>
            )}
          </div>
        </div>

        {obj.properties.length === 0 ? (
          <p className="font-mono text-[11px] text-muted-foreground">
            {obj.kind === 'array' ? '[] (empty array)' : '{} (empty object)'}
          </p>
        ) : (
          <div className="space-y-1">
            {obj.properties.map((prop) => {
              const hasRefTarget = Boolean(prop.value.heapId && heapMap.has(prop.value.heapId));
              return (
                <div
                  key={prop.key}
                  className={cn(
                    'flex items-center justify-between gap-2 rounded-xs px-1.5 py-1 font-mono text-[11px]',
                    prop.mutatedInStep
                      ? 'bg-amber-500/15 text-foreground'
                      : 'bg-surface-subtle/60'
                  )}
                >
                  <span className="text-muted-foreground">{prop.key}:</span>
                  <div className="flex items-center gap-1.5">
                    <span
                      className={cn(
                        'font-medium',
                        hasRefTarget
                          ? 'text-indigo-600 dark:text-indigo-400'
                          : 'text-foreground'
                      )}
                    >
                      {prop.value.display}
                    </span>
                    {hasRefTarget ? (
                      <span
                        ref={registerAnchor(`src-prop:${obj.id}:${prop.key}`)}
                        className="h-2 w-2 shrink-0 rounded-full bg-indigo-500"
                      />
                    ) : null}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    );
  };

  return (
    <div
      ref={containerRef}
      className="relative overflow-x-auto rounded-md border border-border bg-surface p-4"
    >
      {/* SVG Pointer Arrows */}
      <svg
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 h-full w-full overflow-visible"
      >
        <defs>
          <marker
            id="fml-arrow-accent"
            markerWidth="6"
            markerHeight="6"
            refX="5"
            refY="3"
            orient="auto"
          >
            <path d="M0,0 L6,3 L0,6 Z" fill="#0d9488" />
          </marker>
          <marker
            id="fml-arrow-shared"
            markerWidth="6"
            markerHeight="6"
            refX="5"
            refY="3"
            orient="auto"
          >
            <path d="M0,0 L6,3 L0,6 Z" fill="#6366f1" />
          </marker>
          <marker
            id="fml-arrow-mutated"
            markerWidth="6"
            markerHeight="6"
            refX="5"
            refY="3"
            orient="auto"
          >
            <path d="M0,0 L6,3 L0,6 Z" fill="#f59e0b" />
          </marker>
        </defs>

        {paths.map((p) => {
          const stroke = p.mutated
            ? '#f59e0b'
            : p.shared
              ? '#6366f1'
              : '#0d9488';
          const markerId = p.mutated
            ? 'url(#fml-arrow-mutated)'
            : p.shared
              ? 'url(#fml-arrow-shared)'
              : 'url(#fml-arrow-accent)';
          return (
            <path
              key={p.id}
              d={p.d}
              fill="none"
              stroke={stroke}
              strokeWidth={p.shared || p.mutated ? 1.8 : 1.4}
              strokeDasharray={p.unreachable ? '4 3' : undefined}
              markerEnd={markerId}
              opacity={0.85}
            />
          );
        })}
      </svg>

      <div className="relative z-10 grid min-w-[620px] grid-cols-12 gap-6">
        {/* Stack & Bindings Column */}
        <div className="col-span-4 space-y-2.5">
          <div className="flex items-center justify-between border-b border-border pb-1.5">
            <span className="font-mono text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
              Stack / Variable Bindings
            </span>
          </div>

          {snapshot.environments.map((env) => (
            <div
              key={env.id}
              className="rounded-md border border-border bg-surface-subtle/35 p-2.5 space-y-1.5"
            >
              <div className="flex items-center justify-between text-[11px]">
                <span className="font-mono font-semibold text-foreground">
                  {env.label}
                </span>
                {highlightMarkSweep ? (
                  <Badge variant="accent">Root</Badge>
                ) : null}
              </div>

              {env.bindings.length === 0 ? (
                <p className="font-mono text-[11px] text-muted-foreground">
                  (empty)
                </p>
              ) : (
                <div className="space-y-1">
                  {env.bindings.map((b) => {
                    const hasRef = Boolean(b.value.heapId && heapMap.has(b.value.heapId));
                    return (
                      <div
                        key={b.name}
                        onMouseEnter={() =>
                          b.value.heapId ? setHoveredHeapId(b.value.heapId) : null
                        }
                        onMouseLeave={() => setHoveredHeapId(null)}
                        className={cn(
                          'flex items-center justify-between gap-2 rounded-xs border px-2 py-1 font-mono text-[11px]',
                          b.mutatedInStep
                            ? 'border-amber-500/60 bg-amber-500/10'
                            : 'border-border bg-surface'
                        )}
                      >
                        <div className="flex items-center gap-1.5 min-w-0">
                          <span className="text-[10px] text-muted-foreground">
                            {b.bindingKind}
                          </span>
                          <span className="truncate font-semibold text-foreground">
                            {b.name}
                          </span>
                        </div>

                        <div className="flex items-center gap-1.5 shrink-0">
                          <span
                            className={cn(
                              hasRef
                                ? 'text-indigo-600 dark:text-indigo-400 font-semibold'
                                : 'text-foreground'
                            )}
                          >
                            {hasRef ? b.value.heapId : b.value.display}
                          </span>
                          {hasRef ? (
                            <span
                              ref={registerAnchor(`src-env:${env.id}:${b.name}`)}
                              className="h-2.5 w-2.5 rounded-full bg-accent"
                            />
                          ) : null}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          ))}
        </div>

        {/* Heap Primary Column */}
        <div className="col-span-4 space-y-2.5">
          <div className="flex items-center justify-between border-b border-border pb-1.5">
            <span className="flex items-center gap-1.5 font-mono text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
              <HardDrive className="h-3 w-3" />
              Heap (Top-Level Objects)
            </span>
          </div>

          {primaryHeap.length === 0 && nestedHeap.length === 0 ? (
            <div className="rounded-md border border-dashed border-border p-4 text-center text-xs text-muted-foreground">
              No heap objects allocated at this step.
            </div>
          ) : (
            <div className="space-y-3">{primaryHeap.map(renderHeapCard)}</div>
          )}
        </div>

        {/* Heap Nested Column */}
        <div className="col-span-4 space-y-2.5">
          <div className="flex items-center justify-between border-b border-border pb-1.5">
            <span className="font-mono text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
              Heap (Nested / Referenced)
            </span>
          </div>

          {nestedHeap.length === 0 ? (
            <div className="rounded-md border border-dashed border-border p-4 text-center text-xs text-muted-foreground">
              Nested objects/arrays appear here when referenced by outer objects.
            </div>
          ) : (
            <div className="space-y-3">{nestedHeap.map(renderHeapCard)}</div>
          )}
        </div>
      </div>
    </div>
  );
}
