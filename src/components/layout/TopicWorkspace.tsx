'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  ArrowLeft,
  ArrowRight,
  Bookmark,
  BookOpen,
  CheckCircle2,
  Clock,
  Cpu,
  FlaskConical,
  Hammer,
  RefreshCw,
  Sparkles,
} from 'lucide-react';
import { AppShell } from '@/components/layout/AppShell';
import { TopicGuideSection } from '@/components/shared/TopicGuideSection';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  getAdjacentTopics,
  getModuleForTopic,
  getTopicHref,
} from '@/config/curriculum';
import { getTopicContentBundle } from '@/content/week-1';
import { getRealWorldProjectsForTopic } from '@/content/week-1/real-world-projects';
import { ExecutionContextSimulator } from '@/features/execution-context/components/ExecutionContextSimulator';
import { MemoryVisualizerLab } from '@/features/memory-visualizer/components/MemoryVisualizerLab';
import { ClosureBankLab } from '@/features/functions-playground/components/ClosureBankLab';
import { CurryingPlaygroundLab } from '@/features/functions-playground/components/CurryingPlaygroundLab';
import { HofPlaygroundLab } from '@/features/functions-playground/components/HofPlaygroundLab';
import { CompositionPipelineLab } from '@/features/functions-playground/components/CompositionPipelineLab';
import { IifeModuleLab } from '@/features/functions-playground/components/IifeModuleLab';
import { PureImpureLab } from '@/features/functions-playground/components/PureImpureLab';
import { ChallengeRunner } from '@/features/challenges/components/ChallengeRunner';
import { PracticeSessionView } from '@/features/practice/components/PracticeSessionView';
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
  const contentBundle = getTopicContentBundle(topic.id);
  const realWorldProjects = getRealWorldProjectsForTopic(topic.id);

  const hydrated = useLearningStore((s) => s.hydrated);
  const visitTopic = useLearningStore((s) => s.visitTopic);
  const toggleUnderstood = useLearningStore((s) => s.toggleUnderstood);
  const toggleBookmark = useLearningStore((s) => s.toggleBookmark);
  const toggleNeedsRevision = useLearningStore((s) => s.toggleNeedsRevision);
  const record = useLearningStore((s) => s.topicProgress[topic.id]);
  const setTelemetry = useLabSessionStore((s) => s.setTelemetry);

  const [activeTab, setActiveTab] = useState<
    'guide' | 'lab' | 'practice' | 'challenges'
  >('guide');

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
      statusNote: `Interactive lab engine ready for ${topic.title}.`,
    });
    return () => setTelemetry(null);
  }, [setTelemetry, topic.id, topic.labKind, topic.title]);

  const isUnderstood = record?.status === 'understood';
  const isBookmarked = Boolean(record?.bookmarked);
  const needsRevision = Boolean(record?.needsRevision);

  const renderLab = () => {
    switch (topic.labKind) {
      case 'execution-context':
        return (
          <ExecutionContextSimulator
            key={topic.id}
            topicId={topic.id}
            labTitle={topic.title}
            defaultPresetId={topic.defaultPresetId}
          />
        );
      case 'memory-visualizer':
        return (
          <MemoryVisualizerLab
            key={topic.id}
            topicId={topic.id}
            labTitle={topic.title}
            defaultPresetId={topic.defaultPresetId}
          />
        );
      case 'closure-bank':
        return <ClosureBankLab key={topic.id} topicId={topic.id} labTitle={topic.title} />;
      case 'currying':
        return (
          <CurryingPlaygroundLab
            key={topic.id}
            topicId={topic.id}
            labTitle={topic.title}
          />
        );
      case 'hof':
        return <HofPlaygroundLab key={topic.id} topicId={topic.id} labTitle={topic.title} />;
      case 'composition':
        return (
          <CompositionPipelineLab
            key={topic.id}
            topicId={topic.id}
            labTitle={topic.title}
          />
        );
      case 'iife-module':
        return <IifeModuleLab key={topic.id} topicId={topic.id} labTitle={topic.title} />;
      case 'pure-impure':
        return <PureImpureLab key={topic.id} topicId={topic.id} labTitle={topic.title} />;
    }
  };

  return (
    <AppShell
      activeTopic={topic}
      breadcrumb={`Week 1 › ${mod?.code ?? ''} › ${topic.title}`}
    >
      <div className="space-y-5">
        {/* Topic Header */}
        <header className="space-y-3 border-b border-border pb-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-1.5">
              <Badge variant="accent">{mod?.code}</Badge>
              <span className="inline-flex items-center gap-1 text-[11px] font-mono text-muted-foreground">
                <Clock className="h-3 w-3" />
                {topic.estimatedMinutes} min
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
        </header>

        {/* Focused Topic Workspace Tabs */}
        <Tabs
          value={activeTab}
          onValueChange={(v) =>
            setActiveTab(v as 'guide' | 'lab' | 'practice' | 'challenges')
          }
        >
          <TabsList className="w-full justify-start overflow-x-auto">
            <TabsTrigger value="guide" className="gap-1.5">
              <BookOpen className="h-3.5 w-3.5" />
              <span>Concept Guide</span>
            </TabsTrigger>
            <TabsTrigger value="lab" className="gap-1.5">
              <Cpu className="h-3.5 w-3.5" />
              <span>Interactive Lab</span>
            </TabsTrigger>
            <TabsTrigger value="practice" className="gap-1.5">
              <Sparkles className="h-3.5 w-3.5" />
              <span>Practice (5Q)</span>
            </TabsTrigger>
            <TabsTrigger value="challenges" className="gap-1.5">
              <FlaskConical className="h-3.5 w-3.5" />
              <span>Challenges</span>
            </TabsTrigger>
          </TabsList>

          <TabsContent value="guide" className="mt-4">
            {contentBundle ? (
              <TopicGuideSection
                guide={contentBundle.guide}
                onOpenLab={() => setActiveTab('lab')}
              />
            ) : null}
          </TabsContent>

          <TabsContent value="lab" className="mt-4 space-y-4">
            {renderLab()}

            {contentBundle && contentBundle.guide.furtherExperimentation.length > 0 ? (
              <div className="rounded-md border border-border bg-surface p-4 space-y-2">
                <h3 className="text-xs font-semibold text-foreground">
                  Try these experiments in the lab above
                </h3>
                <div className="grid gap-2.5 sm:grid-cols-2">
                  {contentBundle.guide.furtherExperimentation.map((exp) => (
                    <div
                      key={exp.title}
                      className="rounded-sm border border-border bg-surface-subtle/40 p-2.5 space-y-1 text-xs"
                    >
                      <p className="font-semibold text-foreground">{exp.title}</p>
                      <p className="text-muted-foreground">{exp.instruction}</p>
                      <p className="text-[11px] text-accent">
                        Watch for: {exp.whatToWatch}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            ) : null}
          </TabsContent>

          <TabsContent value="practice" className="mt-4">
            {contentBundle ? (
              <PracticeSessionView
                bundle={contentBundle}
                topicTitle={topic.title}
              />
            ) : null}
          </TabsContent>

          <TabsContent value="challenges" className="mt-4 space-y-4">
            <ChallengeRunner
              topicId={topic.id}
              challengeIds={topic.challengeIds}
            />

            {realWorldProjects.length > 0 ? (
              <div className="rounded-md border border-border bg-surface p-4 space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-xs font-semibold text-foreground">
                    <Hammer className="h-3.5 w-3.5 text-accent" />
                    <span>Build It in Real Life — Connected Projects</span>
                  </div>
                  <Link
                    href="/projects"
                    className="text-[11px] font-medium text-accent hover:underline"
                  >
                    View all 7 builds →
                  </Link>
                </div>
                <div className="grid gap-2.5 sm:grid-cols-2">
                  {realWorldProjects.map((proj) => (
                    <Link
                      key={proj.id}
                      href={`/projects/${proj.id}`}
                      className="rounded-sm border border-border bg-surface-subtle/40 p-3 space-y-1 transition-colors hover:border-accent/50 hover:bg-surface-subtle"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-semibold text-foreground">
                          {proj.title}
                        </span>
                        <Badge variant="outline" className="capitalize text-[10px]">
                          {proj.difficulty}
                        </Badge>
                      </div>
                      <p className="line-clamp-2 text-[11px] text-muted-foreground">
                        {proj.realWorldProblem}
                      </p>
                    </Link>
                  ))}
                </div>
              </div>
            ) : null}
          </TabsContent>
        </Tabs>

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
