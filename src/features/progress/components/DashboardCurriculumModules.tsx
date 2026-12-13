import Link from 'next/link';
import { ArrowRight, ChevronDown, Layers } from 'lucide-react';
import {
  TopicRowBookmark,
  TopicRowStatusDot,
} from '@/features/progress/components/TopicRowStatusDots';
import { getPublicSidebarNav } from '@/server/services/curriculum.service';

export function DashboardCurriculumModules() {
  const nav = getPublicSidebarNav();

  return (
    <div className="space-y-4">
      {nav.weeks.map((week) => {
        const totalLessons = week.modules.reduce((acc, m) => acc + m.topics.length, 0);
        return (
          <details
            key={week.id}
            open={week.number <= 2}
            className="group rounded-lg border border-border bg-surface/35 p-4 sm:p-5"
          >
            <summary className="flex cursor-pointer list-none flex-wrap items-center justify-between gap-3 [&::-webkit-details-marker]:hidden">
              <div className="space-y-0.5">
                <div className="flex items-center gap-2">
                  <Layers className="h-4 w-4 text-accent shrink-0" />
                  <h2 className="text-sm font-semibold tracking-tight text-foreground">
                    {week.title}
                  </h2>
                </div>
                <p className="text-xs text-muted-foreground">{week.subtitle}</p>
              </div>
              <div className="flex items-center gap-2.5">
                <span className="font-mono text-[11px] text-muted-foreground">
                  {week.modules.length} concept groups · {totalLessons} lessons
                </span>
                <ChevronDown className="h-4 w-4 text-muted-foreground transition-transform group-open:rotate-180" />
              </div>
            </summary>

            <div className="mt-4 space-y-4 border-t border-border/70 pt-4">
              {week.modules.map((mod) => (
                <div
                  key={mod.id}
                  className="rounded-md border border-border bg-surface"
                >
                  <div className="flex flex-col justify-between gap-1 border-b border-border bg-surface-subtle/40 px-4 py-3 sm:flex-row sm:items-center">
                    <div>
                      <span className="font-mono text-[11px] font-semibold text-accent">
                        {mod.code}
                      </span>
                      <h3 className="text-sm font-semibold text-foreground">
                        {mod.title}
                      </h3>
                    </div>
                    <p className="text-xs text-muted-foreground">
                      {mod.description}
                    </p>
                  </div>

                  <div className="divide-y divide-border">
                    {mod.topics.map((topic) => (
                      <Link
                        key={topic.id}
                        href={topic.href}
                        className="flex items-center justify-between gap-4 px-4 py-2.5 transition-colors hover:bg-surface-subtle/50"
                      >
                        <div className="min-w-0 space-y-0.5">
                          <div className="flex items-center gap-2">
                            <TopicRowStatusDot topicId={topic.id} />
                            <span className="truncate text-xs font-medium text-foreground">
                              {topic.title}
                            </span>
                          </div>
                          <p className="truncate pl-4 text-[11px] text-muted-foreground">
                            {topic.concepts.join(' · ')}
                          </p>
                        </div>

                        <div className="flex shrink-0 items-center gap-2">
                          <TopicRowBookmark topicId={topic.id} />
                          <span className="hidden font-mono text-[11px] text-muted-foreground sm:inline">
                            {topic.estimatedMinutes}m
                          </span>
                          <ArrowRight className="h-3.5 w-3.5 text-muted-foreground" />
                        </div>
                      </Link>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </details>
        );
      })}
    </div>
  );
}
