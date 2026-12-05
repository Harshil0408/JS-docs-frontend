'use client';

import { ArrowRight, Link2 } from 'lucide-react';
import type { LexicalEnvironmentSnapshot } from '@/types/interpreter';
import { cn } from '@/lib/utils/cn';

interface ScopeChainDiagramProps {
  environments: LexicalEnvironmentSnapshot[];
  activeEnvironmentId: string;
  scopeLookupPath?: string[];
}

export function ScopeChainDiagram({
  environments,
  activeEnvironmentId,
  scopeLookupPath,
}: ScopeChainDiagramProps) {
  // Build active chain from activeEnvironmentId up to Global
  const envMap = new Map(environments.map((e) => [e.id, e]));
  const chain: LexicalEnvironmentSnapshot[] = [];
  const seen = new Set<string>();

  let cursor = envMap.get(activeEnvironmentId);
  while (cursor && !seen.has(cursor.id)) {
    chain.push(cursor);
    seen.add(cursor.id);
    cursor = cursor.parentId ? envMap.get(cursor.parentId) : undefined;
  }

  const lookupSet = new Set(scopeLookupPath ?? []);

  return (
    <div className="rounded-md border border-border bg-surface p-3">
      <div className="mb-2.5 flex items-center justify-between border-b border-border pb-2">
        <div className="flex items-center gap-1.5">
          <Link2 className="h-3.5 w-3.5 text-indigo-500" />
          <h3 className="text-xs font-semibold text-foreground">
            Lexical Scope Chain
          </h3>
        </div>
        <span className="font-mono text-[10px] text-muted-foreground">
          {scopeLookupPath && scopeLookupPath.length > 1
            ? `Lookup traversed ${scopeLookupPath.length} envs`
            : 'Current → Outer → Global'}
        </span>
      </div>

      {chain.length === 0 ? (
        <p className="text-xs text-muted-foreground">No active environment.</p>
      ) : (
        <div className="flex flex-wrap items-center gap-2">
          {chain.map((env, index) => {
            const isActive = env.id === activeEnvironmentId;
            const onLookupPath = lookupSet.has(env.id);
            const resolvedHere = Boolean(env.lookupResolvedName);

            return (
              <div key={env.id} className="flex items-center gap-2">
                <div
                  className={cn(
                    'rounded-sm border px-2.5 py-1.5 transition-colors',
                    resolvedHere
                      ? 'border-emerald-500/60 bg-emerald-500/10'
                      : isActive
                        ? 'border-accent/60 bg-accent/10'
                        : onLookupPath
                          ? 'border-indigo-500/50 bg-indigo-500/10'
                          : 'border-border bg-surface-subtle/60'
                  )}
                >
                  <div className="flex items-center gap-1.5">
                    <span className="font-mono text-[11px] font-semibold text-foreground">
                      {env.label}
                    </span>
                    {isActive ? (
                      <span className="rounded-xs bg-accent/20 px-1 py-0.5 font-mono text-[9px] text-accent">
                        active
                      </span>
                    ) : null}
                  </div>
                  <div className="mt-0.5 font-mono text-[10px] text-muted-foreground">
                    {resolvedHere
                      ? `Resolved "${env.lookupResolvedName}" here`
                      : env.parentId
                        ? `outer → ${envMap.get(env.parentId)?.label ?? env.parentId}`
                        : 'outer → null'}
                  </div>
                </div>

                {index < chain.length - 1 ? (
                  <ArrowRight
                    className={cn(
                      'h-3.5 w-3.5 shrink-0',
                      onLookupPath ? 'text-indigo-500' : 'text-muted-foreground'
                    )}
                  />
                ) : null}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
