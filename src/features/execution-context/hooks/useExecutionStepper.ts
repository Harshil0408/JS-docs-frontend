'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import { traceJavaScriptExecution } from '@/lib/interpreter/engine';
import type { ExecutionTraceResult } from '@/lib/interpreter/runtime-types';
import { useLabSessionStore } from '@/stores/useLabSessionStore';
import { useLearningStore } from '@/stores/useLearningStore';
import type { ExecutionStepSnapshot } from '@/types/interpreter';

interface UseExecutionStepperOptions {
  topicId: string;
  labTitle: string;
  initialCode: string;
}

export function useExecutionStepper({
  topicId,
  labTitle,
  initialCode,
}: UseExecutionStepperOptions) {
  const defaultSpeed = useLearningStore((s) => s.preferences.autoPlaySpeedMs);
  const setTelemetry = useLabSessionStore((s) => s.setTelemetry);

  const [code, setCode] = useState(initialCode);
  const [stepIndex, setStepIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [speedMs, setSpeedMs] = useState(defaultSpeed);

  const trace: ExecutionTraceResult = useMemo(
    () => traceJavaScriptExecution(code),
    [code]
  );

  const totalSteps = trace.steps.length;
  const clampedStepIndex =
    totalSteps > 0 ? Math.min(stepIndex, totalSteps - 1) : 0;
  const currentSnapshot: ExecutionStepSnapshot | null =
    trace.steps[clampedStepIndex] ?? null;

  const updateCode = useCallback((nextCode: string) => {
    setIsPlaying(false);
    setCode(nextCode);
    setStepIndex(0);
  }, []);

  const reset = useCallback(() => {
    setIsPlaying(false);
    setStepIndex(0);
  }, []);

  const stepForward = useCallback(() => {
    setIsPlaying(false);
    setStepIndex((prev) =>
      totalSteps > 0 ? Math.min(prev + 1, totalSteps - 1) : 0
    );
  }, [totalSteps]);

  const stepBackward = useCallback(() => {
    setIsPlaying(false);
    setStepIndex((prev) => Math.max(prev - 1, 0));
  }, []);

  const runToEnd = useCallback(() => {
    setIsPlaying(false);
    if (totalSteps > 0) {
      setStepIndex(totalSteps - 1);
    }
  }, [totalSteps]);

  const jumpToStep = useCallback(
    (index: number) => {
      setIsPlaying(false);
      if (totalSteps > 0) {
        setStepIndex(Math.max(0, Math.min(index, totalSteps - 1)));
      }
    },
    [totalSteps]
  );

  const togglePlay = useCallback(() => {
    if (totalSteps <= 1) return;
    setIsPlaying((prev) => {
      if (!prev && clampedStepIndex >= totalSteps - 1) {
        setStepIndex(0);
      }
      return !prev;
    });
  }, [clampedStepIndex, totalSteps]);

  useEffect(() => {
    if (!isPlaying) return;
    const timer = window.setInterval(() => {
      setStepIndex((prev) => {
        if (prev >= totalSteps - 1) {
          setIsPlaying(false);
          return prev;
        }
        return prev + 1;
      });
    }, speedMs);

    return () => window.clearInterval(timer);
  }, [isPlaying, speedMs, totalSteps]);

  useEffect(() => {
    const reachableCount = currentSnapshot
      ? currentSnapshot.heap.filter((h) => h.reachable).length
      : 0;
    const topFrame =
      currentSnapshot?.callStack[currentSnapshot.callStack.length - 1];

    setTelemetry({
      topicId,
      labTitle,
      engineMode: 'ast-interpreter',
      stepIndex: clampedStepIndex,
      totalSteps: Math.max(1, totalSteps),
      phase: currentSnapshot?.phase ?? (trace.error ? 'error' : 'ready'),
      activeLine: currentSnapshot?.line ?? trace.error?.line ?? null,
      activeFrameName: topFrame?.name ?? 'Global',
      callStackDepth: currentSnapshot?.callStack.length ?? 0,
      heapObjectCount: currentSnapshot?.heap.length ?? 0,
      reachableHeapCount: reachableCount,
      statusNote:
        currentSnapshot?.description ??
        trace.error?.message ??
        'Ready to step through code.',
    });
  }, [
    clampedStepIndex,
    currentSnapshot,
    labTitle,
    setTelemetry,
    topicId,
    totalSteps,
    trace.error,
  ]);

  return {
    code,
    updateCode,
    trace,
    stepIndex: clampedStepIndex,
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
  };
}
