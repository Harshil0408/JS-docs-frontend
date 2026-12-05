'use client';

import { useEffect } from 'react';
import Link from 'next/link';
import {
  ArrowLeft,
  ArrowRight,
  Bookmark,
  CheckCircle2,
  Clock,
  Cpu,
  RefreshCw,
} from 'lucide-react';
import { AppShell } from '@/components/layout/AppShell';
import { ObservationsSection } from '@/components/shared/ObservationsSection';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  getAdjacentTopics,
  getModuleForTopic,
  getTopicHref,
} from '@/config/curriculum';
import { ExecutionContextSimulator } from '@/features/execution-context/components/ExecutionContextSimulator';
import { MemoryVisualizerLab } from '@/features/memory-visualizer/components/MemoryVisualizerLab';
import { ClosureBankLab } from '@/features/functions-playground/components/ClosureBankLab';
import { CurryingPlaygroundLab } from '@/features/functions-playground/components/CurryingPlaygroundLab';
import { HofPlaygroundLab } from '@/features/functions-playground/components/HofPlaygroundLab';
import { CompositionPipelineLab } from '@/features/functions-playground/components/CompositionPipelineLab';
import { IifeModuleLab } from '@/features/functions-playground/components/IifeModuleLab';
import { PureImpureLab } from '@/features/functions-playground/components/PureImpureLab';
import { ChallengeRunner } from '@/features/challenges/components/ChallengeRunner';
import { useLabSessionStore } from '@/stores/useLabSessionStore';
import { useLearningStore } from '@/stores/useLearningStore';
import type { TopicDefinition } from '@/types/curriculum';
import { cn } from '@/lib/utils/cn';

interface TopicWorkspaceProps {
  topic: TopicDefinition;
}

export function TopicWorkspace({ topic }: TopicWorkspaceProps) {
  const mod = getModuleForTopic(topic.id);
  const { previous, next } = getAdjacentTopics(topic.id);

  const hydrated = useLearningStore((s) => s.hydrated);
  const visitTopic = useLearningStore((s) => s.visitTopic);
  const toggleUnderstood = useLearningStore((s) => s.toggleUnderstood);
  const toggleBookmark = useLearningStore((s) => s.toggleBookmark);
  const toggleNeedsRevision = useLearningStore((s) => s.toggleNeedsRevision);
  const record = useLearningStore((s) => s.topicProgress[topic.id]);
  const setTelemetry = useLabSessionStore((s) => s.setTelemetry);

  useEffect(() => {
    if (hydrated) {
      visitTopic(topic.id);
    }
  }, [hydrated, topic.id, visitTopic]);

  useEffect(() => {
    setTelemetry({
      topicId: topic.id,
      labTitle: topic.title,
      engineMode:
        topic.labKind === 'execution-context' || topic.labKind === 'memory-visualizer'
          ? 'ast-interpreter'
          : 'instrumented-runtime',
      stepIndex: 0,
      totalSteps: 1,
      phase: 'ready',
      activeLine: null,
      activeFrameName: 'Global',
      callStackDepth: 1,
      heapObjectCount: 0,
      reachableHeapCount: 0,
      statusNote: `Interactive lab engine initializing for ${topic.labKind}.`,
    });
    return () => setTelemetry(null);
  }, [setTelemetry, topic.id, topic.labKind, topic.title]);

  const isUnderstood = record?.status === 'understood';
  const isBookmarked = Boolean(record?.bookmarked);
  const needsRevision = Boolean(record?.needsRevision);

  return (
    <AppShell
      activeTopic={topic}
      breadcrumb={`Week 1 › ${mod?.code ?? ''} › ${topic.title}`}
    >
      <div className="space-y-6">
        {/* 1. Topic Header & Problem Framing */}
        <header className="space-y-3 border-b border-border pb-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-1.5">
              <Badge variant="accent">{mod?.code}</Badge>
              <span className="inline-flex items-center gap-1 text-[11px] font-mono text-muted-foreground">
                <Clock className="h-3 w-3" />
                {topic.estimatedMinutes} min lab
              </span>
              {topic.concepts.map((concept) => (
                <Badge key={concept} variant="outline">
                  {concept}
                </Badge>
              ))}
            </div>

            <div className="flex items-center gap-1.5">
              <Button
                type="button"
                size="sm"
                variant={isUnderstood ? 'secondary' : 'outline'}
                onClick={() => toggleUnderstood(topic.id)}
              >
                <CheckCircle2
                  className={cn(
                    'h-3.5 w-3.5',
                    isUnderstood ? 'text-emerald-500' : ''
                  )}
                />
                {isUnderstood ? 'Understood' : 'Mark Understood'}
              </Button>
              <Button
                type="button"
                size="icon-sm"
                variant="outline"
                onClick={() => toggleBookmark(topic.id)}
                aria-label={isBookmarked ? 'Remove bookmark' : 'Bookmark topic'}
                title={isBookmarked ? 'Remove bookmark' : 'Bookmark topic'}
              >
                <Bookmark
                  className={cn(
                    'h-3.5 w-3.5',
                    isBookmarked ? 'fill-amber-500 text-amber-500' : ''
                  )}
                />
              </Button>
              <Button
                type="button"
                size="icon-sm"
                variant="outline"
                onClick={() => toggleNeedsRevision(topic.id)}
                aria-label={needsRevision ? 'Remove from revision' : 'Flag for revision'}
                title={needsRevision ? 'Remove from revision' : 'Flag for revision'}
              >
                <RefreshCw
                  className={cn(
                    'h-3.5 w-3.5',
                    needsRevision ? 'text-amber-500' : ''
                  )}
                />
              </Button>
            </div>
          </div>

          <h1 className="text-xl font-semibold tracking-tight text-foreground sm:text-2xl">
            {topic.title}
          </h1>

          <div className="grid gap-3 pt-1 md:grid-cols-2">
            <div className="rounded-md border border-border bg-surface p-3.5">
              <p className="mb-1 font-mono text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                1 · Understand the problem
              </p>
              <p className="text-xs leading-relaxed text-foreground">
                {topic.shortProblem}
              </p>
            </div>

            <div className="rounded-md border border-border bg-surface p-3.5">
              <p className="mb-1 font-mono text-[10px] font-semibold uppercase tracking-wider text-accent">
                2 · Internal mechanism
              </p>
              <p className="text-xs leading-relaxed text-foreground">
                {topic.internalMechanism}
              </p>
            </div>
          </div>
        </header>

        {/* 2. Interactive Visualization & Code Playground Slot */}
        <section aria-label="Interactive Engineering Lab" className="space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Cpu className="h-4 w-4 text-accent" />
              <h2 className="text-sm font-semibold tracking-tight text-foreground">
                Interactive Lab Workspace
              </h2>
            </div>
            <Badge variant="outline" className="font-mono">
              {topic.labKind} · {topic.defaultPresetId}
            </Badge>
          </div>

          {topic.labKind === 'execution-context' ? (
            <ExecutionContextSimulator
              key={topic.id}
              topicId={topic.id}
              labTitle={topic.title}
              defaultPresetId={topic.defaultPresetId}
            />
          ) : topic.labKind === 'memory-visualizer' ? (
            <MemoryVisualizerLab
              key={topic.id}
              topicId={topic.id}
              labTitle={topic.title}
              defaultPresetId={topic.defaultPresetId}
            />
          ) : topic.labKind === 'closure-bank' ? (
            <ClosureBankLab
              key={topic.id}
              topicId={topic.id}
              labTitle={topic.title}
            />
          ) : topic.labKind === 'currying' ? (
            <CurryingPlaygroundLab
              key={topic.id}
              topicId={topic.id}
              labTitle={topic.title}
            />
          ) : topic.labKind === 'hof' ? (
            <HofPlaygroundLab
              key={topic.id}
              topicId={topic.id}
              labTitle={topic.title}
            />
          ) : topic.labKind === 'composition' ? (
            <CompositionPipelineLab
              key={topic.id}
              topicId={topic.id}
              labTitle={topic.title}
            />
          ) : topic.labKind === 'iife-module' ? (
            <IifeModuleLab
              key={topic.id}
              topicId={topic.id}
              labTitle={topic.title}
            />
          ) : (
            <PureImpureLab
              key={topic.id}
              topicId={topic.id}
              labTitle={topic.title}
            />
          )}
        </section>

        {/* 3. Observations & Common Mistakes */}
        <ObservationsSection
          thingsToNotice={topic.thingsToNotice}
          commonMistakes={topic.commonMistakes}
        />

        {/* 4. Practical Challenge Slot */}
        <ChallengeRunner
          topicId={topic.id}
          challengeIds={topic.challengeIds}
        />

        {/* Footer Prev / Next Navigation */}
        <nav
          aria-label="Topic sequence"
          className="flex items-center justify-between border-t border-border pt-4"
        >
          {previous ? (
            <Link
              href={getTopicHref(previous)}
              className="inline-flex items-center gap-2 rounded-md border border-border bg-surface px-3 py-2 text-xs font-medium text-foreground hover:bg-surface-subtle"
            >
              <ArrowLeft className="h-3.5 w-3.5 text-muted-foreground" />
              <span>{previous.title}</span>
            </Link>
          ) : (
            <div />
          )}

          {next ? (
            <Link
              href={getTopicHref(next)}
              className="inline-flex items-center gap-2 rounded-md border border-border bg-surface px-3 py-2 text-xs font-medium text-foreground hover:bg-surface-subtle"
            >
              <span>{next.title}</span>
              <ArrowRight className="h-3.5 w-3.5 text-muted-foreground" />
            </Link>
          ) : (
            <Link
              href="/revision"
              className="inline-flex items-center gap-2 rounded-md border border-accent/30 bg-accent/10 px-3 py-2 text-xs font-medium text-accent hover:bg-accent/15"
            >
              <span>Review in Revision Queue</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          )}
        </nav>
      </div>
    </AppShell>
  );
}
