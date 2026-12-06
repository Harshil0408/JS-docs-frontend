'use client';

import dynamic from 'next/dynamic';
import type { QuestionDistributionConfig } from '@/content/types';

const PracticeSessionView = dynamic(
  () =>
    import('@/features/practice/components/PracticeSessionView').then(
      (m) => m.PracticeSessionView
    ),
  {
    loading: () => (
      <div className="min-h-[320px] rounded-md border border-border bg-surface p-5 space-y-4 animate-pulse">
        <div className="h-5 w-64 rounded-sm bg-surface-subtle" />
        <div className="grid gap-3 sm:grid-cols-3">
          <div className="h-24 rounded-sm bg-surface-subtle/60" />
          <div className="h-24 rounded-sm bg-surface-subtle/60" />
          <div className="h-24 rounded-sm bg-surface-subtle/60" />
        </div>
      </div>
    ),
  }
);

interface PracticeSessionLazyProps {
  topicId: string;
  topicTitle: string;
  totalBankQuestions: number;
  distribution: QuestionDistributionConfig;
  preferredQuestionIds?: string[];
  onSessionCompleted?: (scorePct: number) => void;
}

export function PracticeSessionLazy(props: PracticeSessionLazyProps) {
  return <PracticeSessionView {...props} />;
}
