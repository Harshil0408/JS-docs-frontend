'use client';

import { Bookmark } from 'lucide-react';
import { useLearningStore } from '@/stores/useLearningStore';
import { cn } from '@/lib/utils/cn';

export function TopicRowStatusDot({ topicId }: { topicId: string }) {
  const rec = useLearningStore((s) => s.topicProgress[topicId]);
  const isUnderstood = rec?.status === 'understood';
  const isExplored = rec?.status === 'explored';

  return (
    <span
      className={cn(
        'h-2 w-2 shrink-0 rounded-full',
        isUnderstood ? 'bg-emerald-500' : isExplored ? 'bg-accent' : 'bg-border'
      )}
    />
  );
}

export function TopicRowBookmark({ topicId }: { topicId: string }) {
  const bookmarked = useLearningStore((s) =>
    Boolean(s.topicProgress[topicId]?.bookmarked)
  );
  if (!bookmarked) return null;
  return <Bookmark className="h-3.5 w-3.5 fill-amber-500 text-amber-500" />;
}
