'use client';

import dynamic from 'next/dynamic';
import type { LabKind } from '@/types/curriculum';

function LabSkeleton({ label }: { label: string }) {
  return (
    <div className="min-h-[420px] rounded-md border border-border bg-surface p-5 space-y-3 animate-pulse">
      <div className="flex items-center justify-between">
        <div className="h-4 w-48 rounded-sm bg-surface-subtle" />
        <div className="h-7 w-28 rounded-sm bg-surface-subtle" />
      </div>
      <div className="h-[300px] w-full rounded-sm border border-border bg-surface-subtle/50" />
      <p className="text-[11px] font-mono text-muted-foreground">
        Loading {label}…
      </p>
    </div>
  );
}

const ExecutionContextSimulator = dynamic(
  () =>
    import('@/features/execution-context/components/ExecutionContextSimulator').then(
      (m) => m.ExecutionContextSimulator
    ),
  { ssr: false, loading: () => <LabSkeleton label="AST execution engine" /> }
);

const MemoryVisualizerLab = dynamic(
  () =>
    import('@/features/memory-visualizer/components/MemoryVisualizerLab').then(
      (m) => m.MemoryVisualizerLab
    ),
  { ssr: false, loading: () => <LabSkeleton label="stack & heap memory visualizer" /> }
);

const ClosureBankLab = dynamic(
  () =>
    import('@/features/functions-playground/components/ClosureBankLab').then(
      (m) => m.ClosureBankLab
    ),
  { ssr: false, loading: () => <LabSkeleton label="closure lab" /> }
);

const CurryingPlaygroundLab = dynamic(
  () =>
    import('@/features/functions-playground/components/CurryingPlaygroundLab').then(
      (m) => m.CurryingPlaygroundLab
    ),
  { ssr: false, loading: () => <LabSkeleton label="currying playground" /> }
);

const HofPlaygroundLab = dynamic(
  () =>
    import('@/features/functions-playground/components/HofPlaygroundLab').then(
      (m) => m.HofPlaygroundLab
    ),
  { ssr: false, loading: () => <LabSkeleton label="higher-order functions lab" /> }
);

const CompositionPipelineLab = dynamic(
  () =>
    import('@/features/functions-playground/components/CompositionPipelineLab').then(
      (m) => m.CompositionPipelineLab
    ),
  { ssr: false, loading: () => <LabSkeleton label="composition pipeline lab" /> }
);

const IifeModuleLab = dynamic(
  () =>
    import('@/features/functions-playground/components/IifeModuleLab').then(
      (m) => m.IifeModuleLab
    ),
  { ssr: false, loading: () => <LabSkeleton label="IIFE module pattern lab" /> }
);

const PureImpureLab = dynamic(
  () =>
    import('@/features/functions-playground/components/PureImpureLab').then(
      (m) => m.PureImpureLab
    ),
  { ssr: false, loading: () => <LabSkeleton label="pure functions lab" /> }
);

const PrototypeChainLab = dynamic(
  () =>
    import('@/features/objects-prototypes/PrototypeChainLab').then(
      (m) => m.PrototypeChainLab
    ),
  { ssr: false, loading: () => <LabSkeleton label="prototype chain explorer" /> }
);

const ClassInheritanceLab = dynamic(
  () =>
    import('@/features/objects-prototypes/ClassInheritanceLab').then(
      (m) => m.ClassInheritanceLab
    ),
  { ssr: false, loading: () => <LabSkeleton label="class inheritance lab" /> }
);

const ThisBindingLab = dynamic(
  () =>
    import('@/features/objects-prototypes/ThisBindingLab').then(
      (m) => m.ThisBindingLab
    ),
  { ssr: false, loading: () => <LabSkeleton label="this binding inspector" /> }
);

const CallApplyBindLab = dynamic(
  () =>
    import('@/features/objects-prototypes/CallApplyBindLab').then(
      (m) => m.CallApplyBindLab
    ),
  { ssr: false, loading: () => <LabSkeleton label="call, apply & bind lab" /> }
);

const EventLoopSimulatorLab = dynamic(
  () =>
    import('@/features/async-js/EventLoopSimulatorLab').then(
      (m) => m.EventLoopSimulatorLab
    ),
  { ssr: false, loading: () => <LabSkeleton label="event loop simulator" /> }
);

const PromisesAsyncLab = dynamic(
  () =>
    import('@/features/async-js/PromisesAsyncLab').then(
      (m) => m.PromisesAsyncLab
    ),
  { ssr: false, loading: () => <LabSkeleton label="promises & async lab" /> }
);

const PromiseCombinatorsLab = dynamic(
  () =>
    import('@/features/async-js/PromiseCombinatorsLab').then(
      (m) => m.PromiseCombinatorsLab
    ),
  { ssr: false, loading: () => <LabSkeleton label="promise combinators simulator" /> }
);

const AsyncResilienceLab = dynamic(
  () =>
    import('@/features/async-js/AsyncResilienceLab').then(
      (m) => m.AsyncResilienceLab
    ),
  { ssr: false, loading: () => <LabSkeleton label="abort & backoff lab" /> }
);

const AsyncPatternsLab = dynamic(
  () =>
    import('@/features/async-js/AsyncPatternsLab').then(
      (m) => m.AsyncPatternsLab
    ),
  { ssr: false, loading: () => <LabSkeleton label="race condition & dedup lab" /> }
);

interface TopicWorkspaceLabSlotProps {
  topicId: string;
  labKind: LabKind;
  labTitle: string;
  defaultPresetId: string;
}

export function TopicWorkspaceLabSlot({
  topicId,
  labKind,
  labTitle,
  defaultPresetId,
}: TopicWorkspaceLabSlotProps) {
  switch (labKind) {
    case 'execution-context':
      return (
        <ExecutionContextSimulator
          key={topicId}
          topicId={topicId}
          labTitle={labTitle}
          defaultPresetId={defaultPresetId}
        />
      );
    case 'memory-visualizer':
      return (
        <MemoryVisualizerLab
          key={topicId}
          topicId={topicId}
          labTitle={labTitle}
          defaultPresetId={defaultPresetId}
        />
      );
    case 'closure-bank':
      return <ClosureBankLab key={topicId} topicId={topicId} labTitle={labTitle} />;
    case 'currying':
      return (
        <CurryingPlaygroundLab
          key={topicId}
          topicId={topicId}
          labTitle={labTitle}
        />
      );
    case 'hof':
      return <HofPlaygroundLab key={topicId} topicId={topicId} labTitle={labTitle} />;
    case 'composition':
      return (
        <CompositionPipelineLab
          key={topicId}
          topicId={topicId}
          labTitle={labTitle}
        />
      );
    case 'iife-module':
      return <IifeModuleLab key={topicId} topicId={topicId} labTitle={labTitle} />;
    case 'pure-impure':
      return <PureImpureLab key={topicId} topicId={topicId} labTitle={labTitle} />;
    case 'prototype-chain':
      return <PrototypeChainLab key={topicId} topicId={topicId} labTitle={labTitle} />;
    case 'class-inheritance':
      return <ClassInheritanceLab key={topicId} topicId={topicId} labTitle={labTitle} />;
    case 'this-binding':
      return <ThisBindingLab key={topicId} topicId={topicId} labTitle={labTitle} />;
    case 'call-apply-bind':
      return <CallApplyBindLab key={topicId} topicId={topicId} labTitle={labTitle} />;
    case 'event-loop':
      return <EventLoopSimulatorLab key={topicId} topicId={topicId} labTitle={labTitle} />;
    case 'promises-async':
      return <PromisesAsyncLab key={topicId} topicId={topicId} labTitle={labTitle} />;
    case 'promise-combinators':
      return (
        <PromiseCombinatorsLab
          key={topicId}
          topicId={topicId}
          labTitle={labTitle}
        />
      );
    case 'async-resilience':
      return <AsyncResilienceLab key={topicId} topicId={topicId} labTitle={labTitle} />;
    case 'async-patterns':
      return <AsyncPatternsLab key={topicId} topicId={topicId} labTitle={labTitle} />;
  }
}
