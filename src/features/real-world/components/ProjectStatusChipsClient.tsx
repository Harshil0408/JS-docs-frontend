'use client';

import { CheckCircle2 } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { useLearningStore } from '@/stores/useLearningStore';

export function ProjectsSummaryBadge({
  projectIds,
}: {
  projectIds: string[];
}) {
  const realWorldProgress = useLearningStore((s) => s.realWorldProgress);
  const solvedCount = projectIds.filter((id) =>
    Boolean(realWorldProgress[id]?.solved)
  ).length;

  return (
    <Badge variant={solvedCount === projectIds.length ? 'success' : 'accent'}>
      {solvedCount} / {projectIds.length} Builds Passed
    </Badge>
  );
}

export function ProjectCardSolvedIcon({ projectId }: { projectId: string }) {
  const isSolved = useLearningStore((s) =>
    Boolean(s.realWorldProgress[projectId]?.solved)
  );
  if (!isSolved) return null;
  return <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-emerald-500" />;
}

export function ProjectProductionPassedBadge({
  projectId,
}: {
  projectId: string;
}) {
  const isSolved = useLearningStore((s) =>
    Boolean(s.realWorldProgress[projectId]?.solved)
  );
  if (!isSolved) return null;
  return <Badge variant="success">Production Spec Passed</Badge>;
}
