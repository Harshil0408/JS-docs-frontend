'use client';

import { ArrowRight, FlaskConical } from 'lucide-react';
import { Button } from '@/components/ui/button';

export function dispatchOpenTopicTab(
  tab: 'guide' | 'lab' | 'practice' | 'challenges'
) {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(
      new CustomEvent('fml:switch-topic-tab', { detail: { tab } })
    );
  }
}

export function OpenLabTabButton({
  variant = 'primary',
}: {
  variant?: 'primary' | 'link';
}) {
  if (variant === 'link') {
    return (
      <button
        type="button"
        onClick={() => dispatchOpenTopicTab('lab')}
        className="text-xs font-medium text-accent hover:underline cursor-pointer"
      >
        Open Lab →
      </button>
    );
  }

  return (
    <Button
      type="button"
      size="sm"
      onClick={() => dispatchOpenTopicTab('lab')}
    >
      <FlaskConical className="h-3.5 w-3.5" />
      <span>Experiment in Interactive Lab</span>
      <ArrowRight className="h-3.5 w-3.5" />
    </Button>
  );
}
