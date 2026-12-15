import Link from 'next/link';
import { Hammer } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { TruncatedText } from '@/features/tooltips';
import type { ConnectedProjectSummary } from '@/types/nav';

interface ConnectedProjectsSectionProps {
  projects: ConnectedProjectSummary[];
}

export function ConnectedProjectsSection({
  projects,
}: ConnectedProjectsSectionProps) {
  if (projects.length === 0) return null;

  return (
    <div className="rounded-md border border-border bg-surface p-4 space-y-2.5">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-xs font-semibold text-foreground">
          <Hammer className="h-3.5 w-3.5 text-accent" />
          <span>Build It in Real Life — Connected Projects</span>
        </div>
        <Link
          href="/projects"
          className="text-[11px] font-medium text-accent hover:underline"
        >
          View all builds →
        </Link>
      </div>
      <div className="grid gap-2.5 sm:grid-cols-2">
        {projects.map((proj) => (
          <Link
            key={proj.id}
            href={`/projects/${proj.id}`}
            className="rounded-sm border border-border bg-surface-subtle/40 p-3 space-y-1 transition-colors hover:border-accent/50 hover:bg-surface-subtle"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-semibold text-foreground">
                {proj.title}
              </span>
              <Badge variant="outline" className="capitalize text-[10px]">
                {proj.difficulty}
              </Badge>
            </div>
            <TruncatedText
              text={proj.realWorldProblem}
              as="p"
              lines={2}
              placement="bottom-start"
              className="text-[11px] text-muted-foreground"
            />
          </Link>
        ))}
      </div>
    </div>
  );
}
