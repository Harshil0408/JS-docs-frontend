'use client';

import { Bookmark, CheckCircle2, RefreshCw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useLearningStore } from '@/stores/useLearningStore';
import { cn } from '@/lib/utils/cn';

interface TopicProgressActionsProps {
  topicId: string;
}

export function TopicProgressActions({ topicId }: TopicProgressActionsProps) {
  const record = useLearningStore((s) => s.topicProgress[topicId]);
  const toggleUnderstood = useLearningStore((s) => s.toggleUnderstood);
  const toggleBookmark = useLearningStore((s) => s.toggleBookmark);
  const toggleNeedsRevision = useLearningStore((s) => s.toggleNeedsRevision);

  const isUnderstood = record?.status === 'understood';
  const isBookmarked = Boolean(record?.bookmarked);
  const needsRevision = Boolean(record?.needsRevision);

  return (
    <div className="flex items-center gap-1.5">
      <Button
        type="button"
        size="sm"
        variant={isUnderstood ? 'secondary' : 'outline'}
        onClick={() => toggleUnderstood(topicId)}
      >
        <CheckCircle2
          className={cn(
            'h-3.5 w-3.5',
            isUnderstood ? 'text-emerald-500' : ''
          )}
        />
        <span>{isUnderstood ? 'Understood' : 'Mark Understood'}</span>
      </Button>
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
  );
}
