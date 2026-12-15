'use client';

import { useState } from 'react';
import { Bookmark, CheckCircle2, Lock, RefreshCw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { LessonCompletionEffect } from '@/features/winter-effects';
import { useLearningStore } from '@/stores/useLearningStore';
import { cn } from '@/lib/utils/cn';

interface TopicProgressActionsProps {
  topicId: string;
  hasAssessment?: boolean;
}

const STATUS_DISPLAY: Record<
  'not_started' | 'explored' | 'practised' | 'understood',
  { label: string; className: string }
> = {
  not_started: {
    label: 'Untouched',
    className: 'border-border bg-surface-subtle/60 text-muted-foreground',
  },
  explored: {
    label: 'Explored',
    className: 'border-sky-500/30 bg-sky-500/10 text-sky-700 dark:text-sky-300',
  },
  practised: {
    label: 'Practised',
    className:
      'border-amber-500/35 bg-amber-500/10 text-amber-700 dark:text-amber-300',
  },
  understood: {
    label: 'Understood',
    className:
      'border-emerald-500/35 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300',
  },
};

export function TopicProgressActions({
  topicId,
  hasAssessment = true,
}: TopicProgressActionsProps) {
  const record = useLearningStore((s) => s.topicProgress[topicId]);
  const practiceSessions = useLearningStore((s) => s.practiceSessions);
  const challengeAttempts = useLearningStore((s) => s.challengeAttempts);
  const toggleUnderstood = useLearningStore((s) => s.toggleUnderstood);
  const toggleBookmark = useLearningStore((s) => s.toggleBookmark);
  const toggleNeedsRevision = useLearningStore((s) => s.toggleNeedsRevision);

  const [gateHint, setGateHint] = useState(false);
  const [completionBurstKey, setCompletionBurstKey] = useState(0);

  const status = record?.status ?? 'not_started';
  const statusMeta = STATUS_DISPLAY[status];
  const isUnderstood = status === 'understood';
  const isBookmarked = Boolean(record?.bookmarked);
  const needsRevision = Boolean(record?.needsRevision);

  const hasPassedPractice =
    !hasAssessment ||
    practiceSessions.some((s) => s.topicId === topicId && s.percentage >= 80) ||
    Object.values(challengeAttempts).some(
      (c) => c.topicId === topicId && c.solved
    );

  const handleUnderstoodClick = () => {
    if (!isUnderstood && !hasPassedPractice) {
      setGateHint(true);
      return;
    }
    setGateHint(false);
    if (!isUnderstood) {
      setCompletionBurstKey((prev) => prev + 1);
    }
    toggleUnderstood(topicId);
  };

  return (
    <div className="flex flex-col items-end gap-1.5">
      <div className="flex flex-wrap items-center gap-1.5">
        <span
          className={cn(
            'inline-flex h-7 items-center rounded-sm border px-2 font-mono text-[10px] font-medium',
            statusMeta.className
          )}
        >
          {statusMeta.label}
        </span>

        <div className="relative inline-flex">
          <LessonCompletionEffect triggerKey={completionBurstKey} />
          <Button
            type="button"
            size="sm"
            variant={isUnderstood ? 'secondary' : 'outline'}
            onClick={handleUnderstoodClick}
            className="fml-winter-hover"
            title={
              hasPassedPractice || isUnderstood
                ? 'Toggle Understood state'
                : 'Pass the quiz (80%+) or solve a practice challenge to earn Understood'
            }
          >
            {isUnderstood ? (
              <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" />
            ) : hasPassedPractice ? (
              <CheckCircle2 className="h-3.5 w-3.5" />
            ) : (
              <Lock className="h-3 w-3 text-muted-foreground" />
            )}
            <span>{isUnderstood ? 'Understood' : 'Mark Understood'}</span>
          </Button>
        </div>

        <Button
          type="button"
          size="icon-sm"
          variant="outline"
          onClick={() => toggleBookmark(topicId)}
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
          onClick={() => toggleNeedsRevision(topicId)}
          aria-label={
            needsRevision ? 'Remove from revision' : 'Flag for revision'
          }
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

      {gateHint && !hasPassedPractice && !isUnderstood ? (
        <p className="text-[11px] text-muted-foreground">
          Pass the{' '}
          <button
            type="button"
            onClick={() => {
              setGateHint(false);
              window.dispatchEvent(
                new CustomEvent('fml:switch-topic-tab', { detail: 'practice' })
              );
            }}
            className="cursor-pointer font-medium text-accent underline underline-offset-2"
          >
            lesson quiz (80%+)
          </button>{' '}
          or a{' '}
          <button
            type="button"
            onClick={() => {
              setGateHint(false);
              window.dispatchEvent(
                new CustomEvent('fml:switch-topic-tab', { detail: 'challenges' })
              );
            }}
            className="cursor-pointer font-medium text-accent underline underline-offset-2"
          >
            practice task
          </button>{' '}
          to earn Understood.
        </p>
      ) : null}
    </div>
  );
}
