"use client";

import Link from 'next/link';
import { ArrowRight, CheckCircle2, Circle, Compass } from 'lucide-react';
import { useLearningStore } from '@/stores/useLearningStore';
import { cn } from '@/lib/utils/cn';

export interface PrerequisiteTopicLink {
  id: string;
  title: string;
  href: string;
  slug: string;
}

interface TopicPrerequisitesBannerProps {
  prerequisites: PrerequisiteTopicLink[];
}

export function TopicPrerequisitesBanner({
  prerequisites,
}: TopicPrerequisitesBannerProps) {
  const hydrated = useLearningStore((s) => s.hydrated);
  const topicProgress = useLearningStore((s) => s.topicProgress);

  if (prerequisites.length === 0) {
    return null;
  }

  return (
    <section
      aria-label="Recommended prerequisite lessons"
      className="rounded-md border border-border bg-surface-subtle/50 px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2.5"
    >
      <div className="flex items-center gap-2 text-xs text-muted-foreground">
        <Compass className="h-3.5 w-3.5 shrink-0 text-accent" />
        <span className="font-medium text-foreground">Helpful first:</span>
        <span>Make sure you are comfortable with</span>
      </div>

      <div className="flex flex-wrap items-center gap-1.5">
        {prerequisites.map((prereq) => {
          const isDone =
            hydrated && topicProgress[prereq.id]?.status === "understood";
          return (
            <Link
              key={prereq.id}
              href={prereq.href}
              className={cn(
                "inline-flex items-center gap-1.5 rounded-sm border px-2 py-1 text-[11px] font-medium transition-colors",
                isDone
                  ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 hover:border-emerald-500/50"
                  : "border-border bg-surface text-foreground hover:border-accent/50"
              )}
            >
              {isDone ? (
                <CheckCircle2 className="h-3 w-3 shrink-0 text-emerald-600 dark:text-emerald-400" />
              ) : (
                <Circle className="h-3 w-3 shrink-0 text-muted-foreground" />
              )}
              <span>{prereq.title}</span>
              <ArrowRight className="h-2.5 w-2.5 text-muted-foreground" />
            </Link>
          );
        })}
      </div>
    </section>
  );
}
