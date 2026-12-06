import { AlertTriangle, Eye } from 'lucide-react';
import { MistakeFixToggle } from '@/components/shared/MistakeFixToggle';
import type { CommonMistake, TopicObservation } from '@/types/curriculum';

interface ObservationsSectionProps {
  thingsToNotice: TopicObservation[];
  commonMistakes: CommonMistake[];
}

export function ObservationsSection({
  thingsToNotice,
  commonMistakes,
}: ObservationsSectionProps) {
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
          {commonMistakes.map((mistake) => (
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
              <MistakeFixToggle fix={mistake.fix} />
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
