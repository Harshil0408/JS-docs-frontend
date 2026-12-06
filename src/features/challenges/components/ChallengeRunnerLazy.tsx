'use client';

import dynamic from 'next/dynamic';
import type { ChallengeDefinition } from '@/types/curriculum';

const ChallengeRunner = dynamic(
  () =>
    import('@/features/challenges/components/ChallengeRunner').then(
      (m) => m.ChallengeRunner
    ),
  {
    loading: () => (
      <div className="min-h-[340px] rounded-md border border-border bg-surface p-5 space-y-3 animate-pulse">
        <div className="h-5 w-52 rounded-sm bg-surface-subtle" />
        <div className="h-[240px] rounded-sm bg-surface-subtle/60" />
      </div>
    ),
  }
);

interface ChallengeRunnerLazyProps {
  topicId: string;
  challenges: ChallengeDefinition[];
}

export function ChallengeRunnerLazy(props: ChallengeRunnerLazyProps) {
  return <ChallengeRunner {...props} />;
}
