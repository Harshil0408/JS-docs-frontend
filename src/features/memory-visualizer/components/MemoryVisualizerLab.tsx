'use client';

import { useMemo, useState } from 'react';
import { Sparkles, Terminal } from 'lucide-react';
import { CodePlayground } from '@/components/shared/CodePlayground';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { ExecutionControlsBar } from '@/features/execution-context/components/ExecutionControlsBar';
import { useExecutionStepper } from '@/features/execution-context/hooks/useExecutionStepper';
import { GarbageCollectionPanel } from '@/features/memory-visualizer/components/GarbageCollectionPanel';
import { MemoryGraphCanvas } from '@/features/memory-visualizer/components/MemoryGraphCanvas';
import {
  EXECUTION_PRESETS,
  getPresetById,
  type ExecutionPreset,
} from '@/lib/interpreter/presets';
import { cn } from '@/lib/utils/cn';

interface MemoryVisualizerLabProps {
  topicId: string;
  labTitle: string;
  defaultPresetId: string;
}

export function MemoryVisualizerLab({
  topicId,
  labTitle,
  defaultPresetId,
}: MemoryVisualizerLabProps) {
  const memoryPresets = useMemo(
    () => EXECUTION_PRESETS.filter((p) => p.module === 'module-b'),
    []
  );

  const initialPreset = useMemo(
    () => getPresetById(defaultPresetId),
    [defaultPresetId]
  );

  const [selectedPreset, setSelectedPreset] =
    useState<ExecutionPreset>(initialPreset);
  const [highlightMarkSweep, setHighlightMarkSweep] = useState(
    defaultPresetId === 'gc-reachability'
  );
  const [showFunctionsInHeap, setShowFunctionsInHeap] = useState(false);

  const {
    code,
    updateCode,
    trace,
    stepIndex,
    totalSteps,
    currentSnapshot,
    isPlaying,
    speedMs,
    setSpeedMs,
    reset,
    stepForward,
    stepBackward,
    runToEnd,
    togglePlay,
  } = useExecutionStepper({
    topicId,
    labTitle,
    initialCode: initialPreset.code,
  });

  const [cityInput, setCityInput] = useState('Mumbai');
  const [primitiveInput, setPrimitiveInput] = useState('99');

  const handleSelectPreset = (preset: ExecutionPreset) => {
    setSelectedPreset(preset);
    setHighlightMarkSweep(preset.id === 'gc-reachability');
    updateCode(preset.code);
  };

  const replaceOrAppendAssignment = (
    pattern: RegExp,
    replacement: string,
    fallbackAppend: string
  ) => {
    const nextCode = pattern.test(code)
      ? code.replace(pattern, replacement)
      : `${code.trimEnd()}\n${fallbackAppend}`;
    updateCode(nextCode);
    window.setTimeout(() => runToEnd(), 0);
  };

  const applyQuickMutation = (snippet: string) => {
    const trimmed = code.trimEnd();
    const nextCode = `${trimmed}\n${snippet}`;
    updateCode(nextCode);
    window.setTimeout(() => runToEnd(), 0);
  };

  return (
    <div className="space-y-3">
      {/* Quick 8-Experiment Switcher Strip */}
      <div className="rounded-md border border-border bg-surface p-2.5 space-y-2">
        <div className="flex items-center justify-between">
          <span className="text-[11px] font-semibold text-foreground">
            Interactive Memory Experiments
          </span>
          <span className="font-mono text-[10px] text-muted-foreground">
            Select an experiment or edit JS directly
          </span>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {memoryPresets.map((preset) => {
            const active = preset.id === selectedPreset.id;
            return (
              <button
                key={preset.id}
                type="button"
                onClick={() => handleSelectPreset(preset)}
                className={cn(
                  'rounded-sm border px-2 py-1 text-[11px] font-medium transition-colors cursor-pointer',
                  active
                    ? 'border-accent/60 bg-accent/10 text-accent'
                    : 'border-border bg-surface-subtle/50 text-muted-foreground hover:bg-surface-subtle hover:text-foreground'
                )}
              >
                {preset.title}
              </button>
            );
          })}
        </div>
      </div>

      {/* Controls */}
      <ExecutionControlsBar
        presets={memoryPresets}
        selectedPresetId={selectedPreset.id}
        onSelectPreset={handleSelectPreset}
        stepIndex={stepIndex}
        totalSteps={totalSteps}
        isPlaying={isPlaying}
        speedMs={speedMs}
        onSpeedChange={setSpeedMs}
        onRun={runToEnd}
        onStepBackward={stepBackward}
        onStepForward={stepForward}
        onReset={reset}
        onTogglePlay={togglePlay}
      />

      {/* Step Status */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-md border border-border bg-surface-subtle/50 px-3 py-2 text-xs">
        <div className="flex items-center gap-2 min-w-0">
          <Badge variant="accent" className="capitalize shrink-0">
            {currentSnapshot?.phase ?? 'error'}
          </Badge>
          <span className="truncate font-medium text-foreground">
            {currentSnapshot?.description ?? trace.error?.message ?? 'Error'}
          </span>
        </div>
        <button
          type="button"
          onClick={() => setShowFunctionsInHeap((v) => !v)}
          className="font-mono text-[11px] text-muted-foreground hover:text-foreground cursor-pointer"
        >
          {showFunctionsInHeap ? 'Hide Function Heap Nodes' : 'Show Function Heap Nodes'}
        </button>
      </div>

      {/* Memory Diagram Canvas */}
      {currentSnapshot ? (
        <MemoryGraphCanvas
          snapshot={currentSnapshot}
          showFunctionsInHeap={showFunctionsInHeap}
          highlightMarkSweep={highlightMarkSweep}
        />
      ) : null}

      {/* Editor + Quick Value Mutators & Console */}
      <div className="grid gap-3 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <CodePlayground
            code={code}
            onChange={updateCode}
            onReset={() => updateCode(selectedPreset.code)}
            activeLine={currentSnapshot?.line ?? trace.error?.line ?? null}
            height="250px"
            label="memory-experiment.js"
            headerActions={
              selectedPreset.id === 'shared-user-mutation' ||
              selectedPreset.id === 'shallow-copy-spread' ? (
                <div className="hidden sm:flex items-center gap-1">
                  <Button
                    type="button"
                    size="sm"
                    variant="ghost"
                    className="h-6 px-2 text-[11px]"
                    onClick={() =>
                      applyQuickMutation(
                        selectedPreset.id === 'shared-user-mutation'
                          ? 'user2.address.city = "Pune";'
                          : 'shallow.address.city = "Pune";'
                      )
                    }
                  >
                    <Sparkles className="h-3 w-3 text-amber-500" />
                    Mutate City → Pune
                  </Button>
                </div>
              ) : null
            }
          />
        </div>

        <div className="lg:col-span-5 flex flex-col gap-3">
          {/* Quick Interactive Reference Tweaks */}
          <div className="rounded-md border border-border bg-surface p-3 space-y-2.5">
            <h3 className="text-xs font-semibold text-foreground">
              Experiment: Change Values & References
            </h3>
            <p className="text-[11px] text-muted-foreground">
              Modify bindings directly or append operations to watch Stack pointers, Heap mutations, and GC reachability update:
            </p>

            {(selectedPreset.id === 'shared-user-mutation' ||
              selectedPreset.id === 'shallow-copy-spread' ||
              selectedPreset.id === 'structured-clone-deep') && (
              <div className="flex items-center gap-1.5">
                <input
                  type="text"
                  value={cityInput}
                  onChange={(e) => setCityInput(e.target.value)}
                  aria-label="New city value"
                  className="h-7 flex-1 rounded-md border border-border bg-surface-subtle px-2 font-mono text-xs text-foreground"
                />
                <Button
                  type="button"
                  size="sm"
                  onClick={() => {
                    const safeCity = JSON.stringify(cityInput || 'Delhi');
                    if (selectedPreset.id === 'shared-user-mutation') {
                      replaceOrAppendAssignment(
                        /user2\.address\.city\s*=\s*["'`][^"'`]*["'`];?/,
                        `user2.address.city = ${safeCity};`,
                        `user2.address.city = ${safeCity};`
                      );
                    } else if (selectedPreset.id === 'shallow-copy-spread') {
                      replaceOrAppendAssignment(
                        /shallow\.address\.city\s*=\s*["'`][^"'`]*["'`];?/,
                        `shallow.address.city = ${safeCity};`,
                        `shallow.address.city = ${safeCity};`
                      );
                    } else {
                      replaceOrAppendAssignment(
                        /deepCopy\.address\.city\s*=\s*["'`][^"'`]*["'`];?/,
                        `deepCopy.address.city = ${safeCity};`,
                        `deepCopy.address.city = ${safeCity};`
                      );
                    }
                  }}
                >
                  Apply City
                </Button>
              </div>
            )}

            {selectedPreset.id === 'primitive-assignment' && (
              <div className="flex items-center gap-1.5">
                <input
                  type="number"
                  value={primitiveInput}
                  onChange={(e) => setPrimitiveInput(e.target.value)}
                  aria-label="New value for variable b"
                  className="h-7 flex-1 rounded-md border border-border bg-surface-subtle px-2 font-mono text-xs text-foreground"
                />
                <Button
                  type="button"
                  size="sm"
                  onClick={() =>
                    replaceOrAppendAssignment(
                      /b\s*=\s*-?\d+(\.\d+)?;?/,
                      `b = ${Number(primitiveInput) || 0};`,
                      `b = ${Number(primitiveInput) || 0};`
                    )
                  }
                >
                  Set b
                </Button>
              </div>
            )}

            <div className="flex flex-wrap gap-1.5">
              {selectedPreset.id === 'gc-reachability' ? (
                <>
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={() =>
                      applyQuickMutation('let extra = { tag: "retained" };')
                    }
                  >
                    + Allocate Reachable Object
                  </Button>
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={() => applyQuickMutation('extra = null;')}
                  >
                    Drop extra = null
                  </Button>
                </>
              ) : (
                <>
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={() =>
                      applyQuickMutation(
                        'const detached = structuredClone(typeof user1 !== "undefined" ? user1 : (typeof original !== "undefined" ? original : {}));'
                      )
                    }
                  >
                    + structuredClone()
                  </Button>
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={() =>
                      applyQuickMutation(
                        'const aliasRef = typeof user1 !== "undefined" ? user1 : (typeof original !== "undefined" ? original : null);'
                      )
                    }
                  >
                    + Add Alias Pointer
                  </Button>
                </>
              )}
            </div>
          </div>

          {/* Console */}
          <div className="flex-1 rounded-md border border-border bg-surface">
            <div className="flex h-8 items-center justify-between border-b border-border bg-surface-subtle/50 px-3">
              <div className="flex items-center gap-1.5">
                <Terminal className="h-3.5 w-3.5 text-muted-foreground" />
                <span className="text-xs font-semibold text-foreground">
                  Console Output
                </span>
              </div>
            </div>
            <div className="max-h-32 overflow-y-auto p-2.5 font-mono text-xs">
              {!currentSnapshot || currentSnapshot.consoleOutput.length === 0 ? (
                <span className="text-muted-foreground">
                  Step forward or click Run to view console logs.
                </span>
              ) : (
                <ul className="space-y-1">
                  {currentSnapshot.consoleOutput.map((entry) => (
                    <li key={entry.id} className="text-foreground">
                      {entry.text}
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Garbage Collection Mark-and-Sweep Panel */}
      {currentSnapshot ? (
        <GarbageCollectionPanel
          snapshot={currentSnapshot}
          highlightMarkSweep={highlightMarkSweep}
          onToggleMarkSweep={setHighlightMarkSweep}
        />
      ) : null}
    </div>
  );
}
