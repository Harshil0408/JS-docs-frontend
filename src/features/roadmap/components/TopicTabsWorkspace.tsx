'use client';

import { useCallback, useEffect, useRef, type ReactNode } from 'react';
import { BookOpen, Cpu, FlaskConical, Sparkles } from 'lucide-react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { AppTooltip } from '@/features/tooltips';
import { useUrlParamState } from '@/hooks/useUrlTabState';
import { useLabSessionStore } from '@/stores/useLabSessionStore';
import { useLearningStore } from '@/stores/useLearningStore';
import type { LabKind } from '@/types/curriculum';

type WorkspaceTabValue = 'guide' | 'lab' | 'practice' | 'challenges';

interface TopicTabsWorkspaceProps {
  topicId: string;
  topicTitle: string;
  labKind?: LabKind | null;
  guideSlot: ReactNode;
  labSlot?: ReactNode;
  practiceSlot?: ReactNode;
  challengesSlot?: ReactNode;
}

export function TopicTabsWorkspace({
  topicId,
  topicTitle,
  labKind,
  guideSlot,
  labSlot,
  practiceSlot,
  challengesSlot,
}: TopicTabsWorkspaceProps) {
  const hydrated = useLearningStore((s) => s.hydrated);
  const visitTopic = useLearningStore((s) => s.visitTopic);
  const setTelemetry = useLabSessionStore((s) => s.setTelemetry);
  const hasLab = Boolean(labKind && labSlot);
  const hasPractice = Boolean(practiceSlot);
  const hasChallenges = Boolean(challengesSlot);

  const isValidTab = useCallback(
    (v: string): v is WorkspaceTabValue => {
      if (v === 'guide') return true;
      if (v === 'lab') return hasLab;
      if (v === 'practice') return hasPractice;
      if (v === 'challenges') return hasChallenges;
      return false;
    },
    [hasChallenges, hasLab, hasPractice]
  );

  const [activeTab, setActiveTab] = useUrlParamState<WorkspaceTabValue>(
    'tab',
    'guide',
    isValidTab
  );
  const visitedRef = useRef<string | null>(null);

  useEffect(() => {
    if (!hydrated || visitedRef.current === topicId) return;
    visitedRef.current = topicId;
    visitTopic(topicId);
  }, [hydrated, topicId, visitTopic]);

  useEffect(() => {
    setTelemetry({
      topicId,
      labTitle: topicTitle,
      engineMode:
        labKind === 'execution-context' || labKind === 'memory-visualizer'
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
      statusNote: hasLab
        ? `Interactive lab engine ready for ${topicTitle}.`
        : `Concept guide ready for ${topicTitle}.`,
    });
    return () => setTelemetry(null);
  }, [hasLab, labKind, setTelemetry, topicId, topicTitle]);

  useEffect(() => {
    const onSwitchTab = (event: Event) => {
      const detail = (event as CustomEvent<string>).detail;
      if (detail === 'guide') {
        setActiveTab('guide');
      } else if (detail === 'lab' && hasLab) {
        setActiveTab('lab');
      } else if (detail === 'practice' && hasPractice) {
        setActiveTab('practice');
      } else if (detail === 'challenges' && hasChallenges) {
        setActiveTab('challenges');
      }
    };
    window.addEventListener('fml:switch-topic-tab', onSwitchTab);
    return () => window.removeEventListener('fml:switch-topic-tab', onSwitchTab);
  }, [hasChallenges, hasLab, hasPractice, setActiveTab]);

  return (
    <Tabs
      value={activeTab}
      onValueChange={(v) => setActiveTab(v as WorkspaceTabValue)}
    >
      <TabsList className="w-full justify-start overflow-x-auto">
        <AppTooltip
          content="Concept Guide"
          description="Read step-by-step explanations with runnable code examples."
          placement="bottom"
        >
          <span className="inline-flex">
            <TabsTrigger value="guide" className="gap-1.5">
              <BookOpen className="h-3.5 w-3.5" />
              <span>Concept Guide</span>
            </TabsTrigger>
          </span>
        </AppTooltip>
        {hasLab ? (
          <AppTooltip
            content="Interactive Lab"
            description="Step through live runtime visuals for stack, scope, memory, or queues."
            placement="bottom"
          >
            <span className="inline-flex">
              <TabsTrigger value="lab" className="gap-1.5">
                <Cpu className="h-3.5 w-3.5" />
                <span>Interactive Lab</span>
              </TabsTrigger>
            </span>
          </AppTooltip>
        ) : null}
        {hasPractice ? (
          <AppTooltip
            content="5-Question Practice"
            description="Test recall with randomized questions; pass 80%+ to mark understood."
            placement="bottom"
          >
            <span className="inline-flex">
              <TabsTrigger value="practice" className="gap-1.5">
                <Sparkles className="h-3.5 w-3.5" />
                <span>Practice (5Q)</span>
              </TabsTrigger>
            </span>
          </AppTooltip>
        ) : null}
        {hasChallenges ? (
          <AppTooltip
            content="Coding Challenges"
            description="Solve hands-on JS tasks verified by automated Web Worker tests."
            placement="bottom"
          >
            <span className="inline-flex">
              <TabsTrigger value="challenges" className="gap-1.5">
                <FlaskConical className="h-3.5 w-3.5" />
                <span>Challenges</span>
              </TabsTrigger>
            </span>
          </AppTooltip>
        ) : null}
      </TabsList>

      <TabsContent value="guide" className="mt-4">
        {guideSlot}
      </TabsContent>

      {hasLab ? (
        <TabsContent value="lab" className="mt-4">
          {labSlot}
        </TabsContent>
      ) : null}

      {hasPractice ? (
        <TabsContent value="practice" className="mt-4">
          {practiceSlot}
        </TabsContent>
      ) : null}

      {hasChallenges ? (
        <TabsContent value="challenges" className="mt-4">
          {challengesSlot}
        </TabsContent>
      ) : null}
    </Tabs>
  );
}
