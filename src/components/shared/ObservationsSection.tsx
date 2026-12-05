'use client';

import { useState } from 'react';
import { AlertTriangle, CheckCircle2, Eye } from 'lucide-react';
import type { CommonMistake, TopicObservation } from '@/types/curriculum';
import { cn } from '@/lib/utils/cn';

interface ObservationsSectionProps {
  thingsToNotice: TopicObservation[];
  commonMistakes: CommonMistake[];
}

export function ObservationsSection({
  thingsToNotice,
  commonMistakes,
}: ObservationsSectionProps) {
  const [revealedFixes, setRevealedFixes] = useState<Record<number, boolean>>({});

  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <section className="rounded-md border border-border bg-surface p-4">
        <div className="mb-3 flex items-center gap-2 border-b border-border pb-2">
          <Eye className="h-4 w-4 text-accent" />
          <h3 className="text-sm font-semibold tracking-tight text-foreground">
            Things You Should Notice
          </h3>
        </div>
        <ul className="space-y-3">
          {thingsToNotice.map((item) => (
            <li key={item.title} className="space-y-1">
              <p className="text-xs font-semibold text-foreground">
                {item.title}
              </p>
              <p className="text-xs leading-relaxed text-muted-foreground">
                {item.detail}
              </p>
            </li>
          ))}
        </ul>
      </section>

      <section className="rounded-md border border-border bg-surface p-4">
        <div className="mb-3 flex items-center gap-2 border-b border-border pb-2">
          <AlertTriangle className="h-4 w-4 text-amber-500" />
          <h3 className="text-sm font-semibold tracking-tight text-foreground">
            Common Mistakes
          </h3>
        </div>
        <div className="space-y-4">
          {commonMistakes.map((mistake, idx) => {
            const showFix = Boolean(revealedFixes[idx]);
            return (
              <div key={mistake.title} className="space-y-2">
                <p className="text-xs font-semibold text-foreground">
                  {mistake.title}
                </p>
                <pre className="overflow-x-auto rounded-sm border border-border bg-surface-subtle p-2.5 font-mono text-[11px] leading-relaxed text-foreground">
                  <code>{mistake.brokenCode}</code>
                </pre>
                <p className="text-xs leading-relaxed text-muted-foreground">
                  {mistake.explanation}
                </p>
                <button
                  type="button"
                  onClick={() =>
                    setRevealedFixes((prev) => ({
                      ...prev,
                      [idx]: !prev[idx],
                    }))
                  }
                  className={cn(
                    'inline-flex items-center gap-1.5 text-[11px] font-medium text-accent hover:underline cursor-pointer'
                  )}
                >
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  {showFix ? 'Hide engineering fix' : 'Show engineering fix'}
                </button>
                {showFix ? (
                  <p className="rounded-sm border border-emerald-500/25 bg-emerald-500/10 px-2.5 py-1.5 text-xs text-emerald-800 dark:text-emerald-300">
                    {mistake.fix}
                  </p>
                ) : null}
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
