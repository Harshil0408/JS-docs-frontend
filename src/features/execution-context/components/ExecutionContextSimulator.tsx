'use client';

import { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  AlertCircle,
  History,
  Info,
  Layers,
  Terminal,
  Variable,
} from 'lucide-react';
import { CodePlayground } from '@/components/shared/CodePlayground';
import { Badge } from '@/components/ui/badge';
import { AppTooltip, TruncatedText } from '@/features/tooltips';
import { EXECUTION_PRESETS, getPresetById, type ExecutionPreset } from '@/lib/interpreter/presets';
import { ExecutionControlsBar } from '@/features/execution-context/components/ExecutionControlsBar';
import { ScopeChainDiagram } from '@/features/execution-context/components/ScopeChainDiagram';
import { ScopeExperimentsBar } from '@/features/execution-context/components/ScopeExperimentsBar';
import { useExecutionStepper } from '@/features/execution-context/hooks/useExecutionStepper';
import { explainJsErrorForBeginner } from '@/lib/errors/explain-js-error';
import { cn } from '@/lib/utils/cn';

interface ExecutionContextSimulatorProps {
  topicId: string;
  labTitle: string;
  defaultPresetId: string;
}

export function ExecutionContextSimulator({
  topicId,
  labTitle,
  defaultPresetId,
}: ExecutionContextSimulatorProps) {
  const availablePresets = useMemo(
    () =>
      EXECUTION_PRESETS.filter(
        (p) => p.module === 'module-a' || p.module === 'module-c'
      ),
    []
  );

  const initialPreset = useMemo(
    () => getPresetById(defaultPresetId),
    [defaultPresetId]
  );

  const [selectedPreset, setSelectedPreset] =
    useState<ExecutionPreset>(initialPreset);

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
    jumpToStep,
    togglePlay,
  } = useExecutionStepper({
    topicId,
    labTitle,
    initialCode: initialPreset.code,
  });

  const handleSelectPreset = (preset: ExecutionPreset) => {
    setSelectedPreset(preset);
    updateCode(preset.code);
  };

  const stackTopToBottom = currentSnapshot
    ? [...currentSnapshot.callStack].reverse()
    : [];

  return (
    <div className="space-y-3">
      {/* Execution Controls */}
      <ExecutionControlsBar
        presets={availablePresets}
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

      {/* Preset note + Step Status Banner */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-md border border-border bg-surface-subtle/50 px-3 py-2 text-xs">
        <div className="flex items-center gap-2 min-w-0">
          <Badge
            variant={
              currentSnapshot?.phase === 'creation'
                ? 'info'
                : currentSnapshot?.phase === 'error'
                  ? 'danger'
                  : currentSnapshot?.phase === 'complete'
                    ? 'success'
                    : 'accent'
            }
            className="capitalize shrink-0"
          >
            {currentSnapshot?.phase ?? 'error'}
          </Badge>
          <TruncatedText
            text={
              currentSnapshot?.description ??
              trace.error?.message ??
              'Unable to parse program'
            }
            lines={1}
            placement="top-start"
            focusableWhenTruncated
            className="min-w-0 font-medium text-foreground"
          />
        </div>

        <AppTooltip
          content="Controlled AST Stepper"
          description="Runs on an Acorn-based synchronous AST interpreter so Creation Phase, TDZ, and Scope Chain lookups are accurately exposed."
          placement="top-end"
        >
          <span
            tabIndex={0}
            className="inline-flex items-center gap-1 text-[11px] text-muted-foreground cursor-help rounded-xs focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-accent"
          >
            <Info className="h-3 w-3 shrink-0" />
            <span>Controlled AST Stepper</span>
          </span>
        </AppTooltip>
      </div>

      {/* Diagnostic Banner for Runtime / Syntax / Unsupported Errors */}
      {trace.error ? (
        <div className="rounded-md border border-rose-500/40 bg-rose-500/10 px-3 py-2.5 text-xs space-y-1">
          <div className="flex items-start gap-2 font-mono text-rose-700 dark:text-rose-300">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>
              <strong>
                {trace.error.kind === 'syntax'
                  ? 'Syntax Error'
                  : trace.error.kind === 'runtime'
                    ? 'Runtime Error'
                    : trace.error.kind === 'limit'
                      ? 'Step Limit Reached'
                      : 'Interpreter Notice'}
                {trace.error.line ? ` (Line ${trace.error.line})` : ''}:
              </strong>{' '}
              {trace.error.message}
            </span>
          </div>
          {trace.error.kind === 'runtime' || trace.error.kind === 'syntax' ? (
            <p className="pl-6 text-[11px] text-muted-foreground">
              {explainJsErrorForBeginner(trace.error.message).beginnerExplanation}
            </p>
          ) : null}
        </div>
      ) : null}

      {/* Main Split: Code Editor (left) + Call Stack & Memory (right) */}
      <div className="grid gap-3 lg:grid-cols-12">
        <div className="lg:col-span-6 space-y-3">
          <CodePlayground
            code={code}
            onChange={updateCode}
            onReset={() => updateCode(selectedPreset.code)}
            activeLine={currentSnapshot?.line ?? trace.error?.line ?? null}
            height="320px"
            label="execution-lab.js"
          />

          {/* Console Output */}
          <div className="rounded-md border border-border bg-surface">
            <div className="flex h-8 items-center justify-between border-b border-border bg-surface-subtle/50 px-3">
              <div className="flex items-center gap-1.5">
                <Terminal className="h-3.5 w-3.5 text-muted-foreground" />
                <span className="text-xs font-semibold text-foreground">
                  Console
                </span>
              </div>
              <span className="font-mono text-[10px] text-muted-foreground">
                {currentSnapshot?.consoleOutput.length ?? 0} entries
              </span>
            </div>
            <div className="max-h-36 min-h-[76px] overflow-y-auto p-2.5 font-mono text-xs">
              {!currentSnapshot || currentSnapshot.consoleOutput.length === 0 ? (
                <span className="text-muted-foreground">
                  No console output at this step.
                </span>
              ) : (
                <ul className="space-y-1">
                  {currentSnapshot.consoleOutput.map((entry) => (
                    <li
                      key={entry.id}
                      className={cn(
                        'flex items-start justify-between gap-2 rounded-xs px-1.5 py-0.5',
                        entry.type === 'error'
                          ? 'bg-rose-500/10 text-rose-700 dark:text-rose-300'
                          : 'text-foreground'
                      )}
                    >
                      <span>{entry.text}</span>
                      {entry.line ? (
                        <span className="shrink-0 text-[10px] text-muted-foreground">
                          L{entry.line}
                        </span>
                      ) : null}
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </div>

        {/* Right Column: Call Stack + Memory / Lexical Environments */}
        <div className="lg:col-span-6 space-y-3">
          {/* Call Stack */}
          <div className="rounded-md border border-border bg-surface p-3">
            <div className="mb-2.5 flex items-center justify-between border-b border-border pb-2">
              <div className="flex items-center gap-1.5">
                <Layers className="h-3.5 w-3.5 text-accent" />
                <h3 className="text-xs font-semibold text-foreground">
                  Call Stack (LIFO)
                </h3>
              </div>
              <span className="font-mono text-[10px] text-muted-foreground">
                Depth: {stackTopToBottom.length}
              </span>
            </div>

            <div className="space-y-1.5">
              <AnimatePresence initial={false}>
                {stackTopToBottom.map((frame, idx) => {
                  const isTop = idx === 0;
                  return (
                    <motion.div
                      key={frame.id}
                      initial={{ opacity: 0, y: -6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -6 }}
                      transition={{ duration: 0.15 }}
                      className={cn(
                        'flex items-center justify-between rounded-sm border px-2.5 py-1.5 text-xs',
                        isTop
                          ? 'border-accent/60 bg-accent/10'
                          : 'border-border bg-surface-subtle/50'
                      )}
                    >
                      <div className="flex items-center gap-2">
                        <span className="font-mono font-semibold text-foreground">
                          {frame.name}
                        </span>
                        {isTop ? (
                          <Badge variant="accent">Active Frame</Badge>
                        ) : null}
                      </div>
                      <span className="font-mono text-[10px] text-muted-foreground">
                        {frame.callSiteLine
                          ? `called at L${frame.callSiteLine}`
                          : 'script entry'}
                      </span>
                    </motion.div>
                  );
                })}
              </AnimatePresence>
            </div>
          </div>

          {/* Memory / Lexical Environments */}
          <div className="rounded-md border border-border bg-surface p-3">
            <div className="mb-2.5 flex items-center justify-between border-b border-border pb-2">
              <div className="flex items-center gap-1.5">
                <Variable className="h-3.5 w-3.5 text-accent" />
                <h3 className="text-xs font-semibold text-foreground">
                  Memory / Environment Records
                </h3>
              </div>
              <span className="font-mono text-[10px] text-muted-foreground">
                {currentSnapshot?.environments.length ?? 0} active
              </span>
            </div>

            <div className="max-h-64 space-y-2.5 overflow-y-auto pr-0.5">
              {currentSnapshot?.environments.map((env) => {
                const isCurrent = env.id === currentSnapshot.activeEnvironmentId;
                return (
                  <div
                    key={env.id}
                    className={cn(
                      'rounded-sm border p-2',
                      isCurrent
                        ? 'border-accent/50 bg-surface-subtle/40'
                        : 'border-border bg-surface'
                    )}
                  >
                    <div className="mb-1.5 flex items-center justify-between">
                      <span className="font-mono text-[11px] font-semibold text-foreground">
                        {env.label}
                      </span>
                      <span className="font-mono text-[10px] text-muted-foreground">
                        {env.kind}
                      </span>
                    </div>

                    {env.bindings.length === 0 ? (
                      <p className="font-mono text-[11px] text-muted-foreground">
                        (no local bindings)
                      </p>
                    ) : (
                      <div className="space-y-1">
                        {env.bindings.map((b) => (
                          <div
                            key={b.name}
                            className={cn(
                              'flex items-center justify-between gap-2 rounded-xs px-1.5 py-1 font-mono text-[11px]',
                              b.mutatedInStep
                                ? 'bg-accent/15'
                                : !b.initialized
                                  ? 'bg-amber-500/10'
                                  : 'bg-surface-subtle/60'
                            )}
                          >
                            <div className="flex items-center gap-1.5 min-w-0">
                              <span className="rounded-xs border border-border bg-surface px-1 text-[9px] text-muted-foreground">
                                {b.bindingKind}
                              </span>
                              <span className="truncate font-medium text-foreground">
                                {b.name}
                              </span>
                            </div>

                            <span
                              className={cn(
                                'truncate text-right',
                                b.value.kind === 'uninitialized'
                                  ? 'text-amber-600 dark:text-amber-400'
                                  : b.value.kind === 'reference' ||
                                      b.value.kind === 'function'
                                    ? 'text-indigo-600 dark:text-indigo-400'
                                    : b.value.kind === 'undefined'
                                      ? 'text-muted-foreground'
                                      : 'text-foreground'
                              )}
                            >
                              {b.value.display}
                            </span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Scope Chain Diagram */}
      {currentSnapshot ? (
        <ScopeChainDiagram
          environments={currentSnapshot.environments}
          activeEnvironmentId={currentSnapshot.activeEnvironmentId}
          scopeLookupPath={currentSnapshot.scopeLookupPath}
        />
      ) : null}

      {/* Topic-Tailored Scope / Creation Diff Experiments */}
      <ScopeExperimentsBar
        topicId={topicId}
        creationStep={trace.steps[0]}
        currentStep={currentSnapshot}
        currentStepIndex={stepIndex}
        onJumpToStep={jumpToStep}
        onLoadSnippet={(snippet) => updateCode(snippet)}
      />

      {/* Execution Timeline */}
      <div className="rounded-md border border-border bg-surface p-3">
        <div className="mb-2 flex items-center justify-between border-b border-border pb-2">
          <div className="flex items-center gap-1.5">
            <History className="h-3.5 w-3.5 text-muted-foreground" />
            <h3 className="text-xs font-semibold text-foreground">
              Execution Timeline
            </h3>
          </div>
          <span className="font-mono text-[10px] text-muted-foreground">
            Click any step to jump
          </span>
        </div>

        <div className="flex gap-1.5 overflow-x-auto pb-1">
          {trace.steps.map((step) => {
            const active = step.stepIndex === stepIndex;
            return (
              <button
                key={step.stepIndex}
                type="button"
                onClick={() => jumpToStep(step.stepIndex)}
                className={cn(
                  'flex min-w-[148px] shrink-0 flex-col rounded-sm border px-2.5 py-1.5 text-left transition-colors cursor-pointer',
                  active
                    ? 'border-accent bg-accent/10 text-foreground'
                    : step.phase === 'error'
                      ? 'border-rose-500/40 bg-rose-500/5 text-rose-700 dark:text-rose-300'
                      : 'border-border bg-surface-subtle/40 text-muted-foreground hover:bg-surface-subtle hover:text-foreground'
                )}
              >
                <div className="flex items-center justify-between gap-2 font-mono text-[10px]">
                  <span className="font-semibold">#{step.stepIndex + 1}</span>
                  <span className="uppercase">{step.phase}</span>
                </div>
                <span className="mt-0.5 line-clamp-1 text-[11px] font-medium">
                  {step.description}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
