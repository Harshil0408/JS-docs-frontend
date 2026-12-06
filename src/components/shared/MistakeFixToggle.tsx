'use client';

import { useState } from 'react';
import { CheckCircle2 } from 'lucide-react';
import { InlineMarkdown } from '@/components/shared/InlineMarkdown';

interface MistakeFixToggleProps {
  fix: string;
}

export function MistakeFixToggle({ fix }: MistakeFixToggleProps) {
  const [showFix, setShowFix] = useState(false);

  return (
    <div className="space-y-2">
      <button
        type="button"
        onClick={() => setShowFix((v) => !v)}
        className="inline-flex items-center gap-1.5 text-[11px] font-medium text-accent hover:underline cursor-pointer"
      >
        <CheckCircle2 className="h-3.5 w-3.5" />
        <span>{showFix ? 'Hide engineering fix' : 'Show engineering fix'}</span>
      </button>
      {showFix ? (
        <p className="rounded-sm border border-emerald-500/25 bg-emerald-500/10 px-2.5 py-2 text-xs text-emerald-800 dark:text-emerald-300">
          <InlineMarkdown text={fix} />
        </p>
      ) : null}
    </div>
  );
}
