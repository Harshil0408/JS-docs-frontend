'use client';

import { useEffect, useState } from 'react';
import { ArrowDown, Layers, Play, RotateCcw, Search } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { useLabSessionStore } from '@/stores/useLabSessionStore';
import { cn } from '@/lib/utils/cn';

interface ChainLayer {
  id: string;
  label: string;
  props: Record<string, string>;
}

interface PresetScenario {
  id: string;
  label: string;
  summary: string;
  layers: ChainLayer[];
  queries: string[];
}

const PRESETS: PresetScenario[] = [
  {
    id: 'animal-dog',
    label: 'Animal -> Dog -> rex',
    summary: 'Classic inheritance chain built with Object.create() or classes.',
    layers: [
      {
        id: 'rex',
        label: 'rex (own instance)',
        props: { name: '"Rex"' },
      },
      {
        id: 'dog-proto',
        label: 'Dog.prototype',
        props: { bark: 'fn() -> "Woof!"', legs: '4' },
      },
      {
        id: 'animal-proto',
        label: 'Animal.prototype',
        props: { eat: 'fn() -> "Eating..."', legs: '0 (shadowed below)' },
      },
      {
        id: 'object-proto',
        label: 'Object.prototype',
        props: { toString: 'fn() -> "[object Object]"' },
      },
    ],
    queries: ['name', 'bark', 'eat', 'toString', 'fly'],
  },
  {
    id: 'null-proto',
    label: 'Object.create(null) Dict',
    summary: 'Null-prototype object has NO Object.prototype link at all.',
    layers: [
      {
        id: 'dict',
        label: 'safeMap (own)',
        props: { theme: '"dark"', role: '"editor"' },
      },
    ],
    queries: ['theme', 'role', 'toString', '__proto__'],
  },
];

export function PrototypeChainLab({
  topicId,
  labTitle,
}: {
  topicId: string;
  labTitle: string;
}) {
  const setTelemetry = useLabSessionStore((s) => s.setTelemetry);

  const [presetId, setPresetId] = useState<string>('animal-dog');
  const [shadowLegs, setShadowLegs] = useState<boolean>(false);
  const [activeQuery, setActiveQuery] = useState<string>('eat');
  const [checkedUpTo, setCheckedUpTo] = useState<number>(2);

  const preset = PRESETS.find((p) => p.id === presetId) ?? PRESETS[0]!;

  const layers: ChainLayer[] = preset.layers.map((layer) => {
    if (layer.id === 'rex' && shadowLegs) {
      return {
        ...layer,
        props: { ...layer.props, legs: '2 (own property shadows Dog.prototype)' },
      };
    }
    return layer;
  });

  const foundIndex = layers.findIndex((layer) =>
    Object.prototype.hasOwnProperty.call(layer.props, activeQuery)
  );
  const resolvedValue =
    foundIndex !== -1 ? layers[foundIndex]!.props[activeQuery] : 'undefined';

  useEffect(() => {
    setTelemetry({
      topicId,
      labTitle,
      engineMode: 'instrumented-runtime',
      stepIndex: foundIndex === -1 ? layers.length : foundIndex,
      totalSteps: layers.length + 1,
      phase: 'prototype-lookup',
      activeLine: null,
      activeFrameName: `Lookup .${activeQuery}`,
      callStackDepth: 1,
      heapObjectCount: layers.length,
      reachableHeapCount: layers.length,
      statusNote:
        foundIndex === -1
          ? `Walked full chain to null; "${activeQuery}" resolved to undefined.`
          : `Found "${activeQuery}" on ${layers[foundIndex]!.label} after ${foundIndex + 1} hop(s).`,
    });
  }, [activeQuery, foundIndex, labTitle, layers, setTelemetry, topicId]);

  const handleLookup = (prop: string) => {
    setActiveQuery(prop);
    const idx = layers.findIndex((layer) =>
      Object.prototype.hasOwnProperty.call(layer.props, prop)
    );
    setCheckedUpTo(idx === -1 ? layers.length : idx);
  };

  const switchPreset = (id: string) => {
    const next = PRESETS.find((p) => p.id === id) ?? PRESETS[0]!;
    setPresetId(id);
    setShadowLegs(false);
    const q = next.queries[0] ?? 'name';
    setActiveQuery(q);
    setCheckedUpTo(0);
  };

  return (
    <section className="rounded-md border border-border bg-surface p-4 sm:p-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border pb-3">
        <div className="space-y-0.5">
          <div className="flex items-center gap-2">
            <Layers className="h-4 w-4 text-accent" />
            <h3 className="text-sm font-semibold text-foreground">
              Interactive Prototype Chain Explorer
            </h3>
          </div>
          <p className="text-xs text-muted-foreground">{preset.summary}</p>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {PRESETS.map((p) => (
            <Button
              key={p.id}
              type="button"
              size="sm"
              variant={presetId === p.id ? 'default' : 'outline'}
              onClick={() => switchPreset(p.id)}
              className="h-7 text-[11px]"
            >
              {p.label}
            </Button>
          ))}
        </div>
      </div>

      {/* Property lookup & shadowing controls */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-sm border border-border bg-surface-subtle/40 p-3">
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="flex items-center gap-1 text-[11px] font-medium text-muted-foreground mr-1">
            <Search className="h-3 w-3" /> Read property:
          </span>
          {preset.queries.map((q) => (
            <Button
              key={q}
              type="button"
              size="sm"
              variant={activeQuery === q ? 'default' : 'outline'}
              onClick={() => handleLookup(q)}
              className="h-7 font-mono text-[11px]"
            >
              .{q}
            </Button>
          ))}
          {presetId === 'animal-dog' ? (
            <Button
              type="button"
              size="sm"
              variant={activeQuery === 'legs' ? 'default' : 'outline'}
              onClick={() => handleLookup('legs')}
              className="h-7 font-mono text-[11px]"
            >
              .legs
            </Button>
          ) : null}
        </div>

        {presetId === 'animal-dog' ? (
          <Button
            type="button"
            size="sm"
            variant={shadowLegs ? 'secondary' : 'outline'}
            onClick={() => {
              setShadowLegs((v) => !v);
              setActiveQuery('legs');
              setCheckedUpTo(shadowLegs ? 1 : 0);
            }}
            className="h-7 text-[11px]"
          >
            {shadowLegs ? (
              <>
                <RotateCcw className="h-3 w-3" /> Remove own rex.legs
              </>
            ) : (
              <>
                <Play className="h-3 w-3" /> Run: rex.legs = 2
              </>
            )}
          </Button>
        ) : null}
      </div>

      {/* Live Result Summary */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-sm border border-border bg-surface-subtle/60 px-3 py-2 text-xs">
        <span>
          Result of{' '}
          <code className="font-mono text-accent">
            {layers[0]!.label.split(' ')[0]}.{activeQuery}
          </code>
          : <strong className="font-mono text-foreground">{resolvedValue}</strong>
        </span>
        <Badge variant={foundIndex === -1 ? 'outline' : 'success'}>
          {foundIndex === -1
            ? 'Reached null (Not Found)'
            : foundIndex === 0
              ? 'Own Property (Object.hasOwn = true)'
              : `Inherited (${foundIndex} hop${foundIndex > 1 ? 's' : ''} up, hasOwn = false)`}
        </Badge>
      </div>

      {/* Visual [[Prototype]] Chain */}
      <div className="space-y-2">
        {layers.map((layer, idx) => {
          const hasProp = Object.prototype.hasOwnProperty.call(
            layer.props,
            activeQuery
          );
          const isVisited = idx <= checkedUpTo;
          const isMatched = idx === foundIndex;

          return (
            <div key={layer.id} className="space-y-1.5">
              <div
                className={cn(
                  'rounded-md border p-3 transition-colors',
                  isMatched
                    ? 'border-emerald-500/60 bg-emerald-500/10'
                    : isVisited
                      ? 'border-accent/50 bg-accent/5'
                      : 'border-border bg-surface-subtle/20 opacity-75'
                )}
              >
                <div className="flex flex-wrap items-center justify-between gap-2 pb-1.5">
                  <span className="font-mono text-xs font-semibold text-foreground">
                    {layer.label}
                  </span>
                  {isMatched ? (
                    <Badge variant="success">Match Found Here</Badge>
                  ) : isVisited ? (
                    <Badge variant="outline">Checked (missing) → follow [[Prototype]]</Badge>
                  ) : null}
                </div>
                <div className="flex flex-wrap gap-2">
                  {Object.entries(layer.props).map(([k, v]) => (
                    <span
                      key={k}
                      className={cn(
                        'rounded-xs border px-2 py-0.5 font-mono text-[11px]',
                        k === activeQuery && hasProp
                          ? 'border-emerald-500/60 bg-surface font-semibold text-foreground'
                          : 'border-border bg-surface text-muted-foreground'
                      )}
                    >
                      {k}: {v}
                    </span>
                  ))}
                </div>
              </div>
              <div className="flex items-center justify-center gap-1 text-[10px] font-mono text-muted-foreground">
                <ArrowDown className="h-3 w-3" />
                <span>[[Prototype]] link</span>
              </div>
            </div>
          );
        })}

        <div
          className={cn(
            'rounded-md border px-3 py-2 text-center font-mono text-xs',
            foundIndex === -1
              ? 'border-amber-500/50 bg-amber-500/10 text-foreground'
              : 'border-border bg-surface-subtle/30 text-muted-foreground'
          )}
        >
          null (End of Prototype Chain)
        </div>
      </div>
    </section>
  );
}
