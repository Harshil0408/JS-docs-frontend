'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  Bookmark,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  ExternalLink,
  FlaskConical,
  Search,
  X,
} from 'lucide-react';
import { LEARNING_PATHS } from '@/config/navigation';
import { AppTooltip, TruncatedText } from '@/features/tooltips';
import { useLearningStore } from '@/stores/useLearningStore';
import type { PublicSidebarNav } from '@/types/nav';
import { cn } from '@/lib/utils/cn';

type SidebarFilter = 'all' | 'completed' | 'bookmarked';

const COLLAPSED_STORAGE_KEY = 'fml_js_sidebar_collapsed_v1';

interface LearningSidebarProps {
  nav: PublicSidebarNav;
  onNavigate?: () => void;
}

export function LearningSidebar({ nav, onNavigate }: LearningSidebarProps) {
  const pathname = usePathname();
  const scrollContainerRef = useRef<HTMLDivElement | null>(null);
  const topicProgress = useLearningStore((s) => s.topicProgress);

  const [filter, setFilter] = useState<SidebarFilter>('all');
  const [quickQuery, setQuickQuery] = useState('');

  // Default: Stages 1–3 open, Stages 4–9 collapsed; hydrate persisted toggles from localStorage
  const [collapsedModules, setCollapsedModules] = useState<
    Record<string, boolean>
  >(() => {
    const defaults: Record<string, boolean> = {};
    for (const week of nav.weeks) {
      if (week.number > 3) {
        for (const mod of week.modules) {
          defaults[mod.id] = true;
        }
      }
    }
    return defaults;
  });

  useEffect(() => {
    if (typeof window === 'undefined') return;
    try {
      const raw = window.localStorage.getItem(COLLAPSED_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Record<string, boolean>;
        if (parsed && typeof parsed === 'object') {
          queueMicrotask(() => setCollapsedModules(parsed));
        }
      }
    } catch {
      // Ignore invalid storage
    }
  }, []);

  // Scroll active lesson into view only if it is outside the visible sidebar viewport
  useEffect(() => {
    const container = scrollContainerRef.current;
    if (!container) return;
    const activeEl = container.querySelector<HTMLElement>(
      '[data-active-topic="true"]'
    );
    if (!activeEl) return;

    const cRect = container.getBoundingClientRect();
    const aRect = activeEl.getBoundingClientRect();
    const isOutOfView =
      aRect.top < cRect.top + 16 || aRect.bottom > cRect.bottom - 16;
    if (isOutOfView) {
      activeEl.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    }
  }, [pathname]);

  const toggleModule = (moduleId: string) => {
    setCollapsedModules((prev) => {
      const next = { ...prev, [moduleId]: !prev[moduleId] };
      if (typeof window !== 'undefined') {
        try {
          window.localStorage.setItem(
            COLLAPSED_STORAGE_KEY,
            JSON.stringify(next)
          );
        } catch {
          // Ignore storage quota errors
        }
      }
      return next;
    });
  };

  const stats = useMemo(() => {
    let total = 0;
    let completed = 0;
    let bookmarked = 0;
    for (const mod of nav.modules) {
      for (const topic of mod.topics) {
        total += 1;
        const rec = topicProgress[topic.id];
        if (rec?.status === 'understood') completed += 1;
        if (rec?.bookmarked) bookmarked += 1;
      }
    }
    return { total, completed, bookmarked };
  }, [nav.modules, topicProgress]);

  const normalizedQuery = quickQuery.trim().toLowerCase();

  // Single memoized filtering pass (eliminates duplicate O(N) filtering per keystroke)
  const filteredWeeks = useMemo(() => {
    return nav.weeks
      .map((week) => {
        const modules = week.modules
          .map((mod) => {
            const topics = mod.topics.filter((topic) => {
              const rec = topicProgress[topic.id];
              if (filter === 'completed' && rec?.status !== 'understood') {
                return false;
              }
              if (filter === 'bookmarked' && !rec?.bookmarked) {
                return false;
              }
              if (normalizedQuery) {
                const label = (topic.sidebarLabel ?? topic.title).toLowerCase();
                return (
                  label.includes(normalizedQuery) ||
                  topic.title.toLowerCase().includes(normalizedQuery) ||
                  mod.title.toLowerCase().includes(normalizedQuery) ||
                  topic.concepts.some((c) =>
                    c.toLowerCase().includes(normalizedQuery)
                  )
                );
              }
              return true;
            });

            return {
              ...mod,
              filteredTopics: topics,
              hasActiveTopic: topics.some((t) => pathname === t.href),
              isActiveGroupHub: pathname === `/javascript/groups/${mod.id}`,
            };
          })
          .filter((mod) => mod.filteredTopics.length > 0);

        return { ...week, modules };
      })
      .filter((week) => week.modules.length > 0);
  }, [filter, nav.weeks, normalizedQuery, pathname, topicProgress]);

  return (
    <aside
      aria-label="JavaScript learning path navigation"
      className="flex h-full flex-col bg-surface text-foreground"
    >
      {/* Learning Path Selector */}
      <div className="shrink-0 space-y-2 border-b border-border p-2.5">
        <div
          role="group"
          aria-label="Learning path selector"
          className="flex items-center gap-1"
        >
          {LEARNING_PATHS.map((pathItem) =>
            pathItem.status === 'available' ? (
              <Link
                key={pathItem.id}
                href={pathItem.baseHref}
                onClick={onNavigate}
                className="flex-1 rounded-sm border border-accent/40 bg-accent/10 px-2 py-1 text-center text-[11px] font-semibold text-accent transition-colors hover:bg-accent/15"
              >
                {pathItem.title}
              </Link>
            ) : (
              <AppTooltip
                key={pathItem.id}
                content={`${pathItem.title} — Coming soon`}
                description={pathItem.description}
                placement="bottom"
              >
                <span
                  aria-disabled="true"
                  className="cursor-not-allowed rounded-sm border border-border/70 bg-surface-subtle/50 px-1.5 py-1 font-mono text-[10px] text-muted-foreground/60"
                >
                  {pathItem.shortLabel}
                </span>
              </AppTooltip>
            )
          )}
        </div>

        {/* Inline Lesson Filter */}
        <div className="relative">
          <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
          <input
            type="text"
            value={quickQuery}
            onChange={(e) => setQuickQuery(e.target.value)}
            placeholder="Filter 124 JS lessons…"
            aria-label="Filter JavaScript lessons"
            className="w-full rounded-sm border border-border bg-background py-1.5 pl-8 pr-7 text-xs text-foreground placeholder:text-muted-foreground/80 focus:border-accent focus:outline-none"
          />
          {quickQuery ? (
            <AppTooltip content="Clear lesson filter" placement="top">
              <button
                type="button"
                onClick={() => setQuickQuery('')}
                aria-label="Clear lesson filter"
                className="absolute right-2 top-1/2 -translate-y-1/2 cursor-pointer text-muted-foreground hover:text-foreground"
              >
                <X className="h-3 w-3" />
              </button>
            </AppTooltip>
          ) : null}
        </div>

        {/* Status Filter Tabs */}
        <div
          role="tablist"
          aria-label="Filter lessons by progress"
          className="grid grid-cols-3 gap-1"
        >
          {(
            [
              { id: 'all', label: `All (${stats.total})` },
              { id: 'completed', label: `Done (${stats.completed})` },
              { id: 'bookmarked', label: `Saved (${stats.bookmarked})` },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={filter === tab.id}
              onClick={() => setFilter(tab.id)}
              className={cn(
                'cursor-pointer truncate rounded-sm px-1.5 py-1 text-[10px] font-medium transition-colors',
                filter === tab.id
                  ? 'border border-border bg-surface-subtle text-foreground'
                  : 'border border-transparent text-muted-foreground hover:bg-surface-subtle/60 hover:text-foreground'
              )}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Independent Scrolling Curriculum Tree */}
      <div
        ref={scrollContainerRef}
        className="min-h-0 flex-1 overflow-y-auto px-2 py-2.5"
      >
        {filteredWeeks.length === 0 ? (
          <p className="px-2 py-6 text-center text-[11px] text-muted-foreground">
            No matching lessons found.
          </p>
        ) : (
          <div className="space-y-4">
            {filteredWeeks.map((week) => {
              const stageHref = `/javascript/stages/${week.slug}`;
              const isStageActive = pathname === stageHref;
              return (
                <section key={week.id} className="space-y-1">
                  {/* Clickable Stage Hub Header */}
                  <div className="flex items-center justify-between gap-1 px-1.5 py-0.5">
                    <Link
                      href={stageHref}
                      onClick={onNavigate}
                      className={cn(
                        'min-w-0 flex-1 truncate font-mono text-[10px] font-semibold uppercase tracking-wider transition-colors hover:text-accent',
                        isStageActive
                          ? 'text-accent'
                          : 'text-muted-foreground/90'
                      )}
                    >
                      <span className="text-accent">{week.stageLabel}</span>
                      <span className="mx-1 text-border">·</span>
                      <span>{week.title}</span>
                    </Link>
                  </div>

                  {/* Concept Groups */}
                  <div className="space-y-0.5">
                    {week.modules.map((mod) => {
                      const isExpanded =
                        Boolean(normalizedQuery) ||
                        filter !== 'all' ||
                        mod.hasActiveTopic ||
                        mod.isActiveGroupHub ||
                        !collapsedModules[mod.id];

                      const completedInGroup = mod.filteredTopics.filter(
                        (t) => topicProgress[t.id]?.status === 'understood'
                      ).length;

                      return (
                        <div key={mod.id} className="space-y-0.5">
                          <div className="group flex items-center gap-0.5 rounded-sm hover:bg-surface-subtle/60">
                            <button
                              type="button"
                              onClick={() => toggleModule(mod.id)}
                              aria-expanded={isExpanded}
                              className="flex min-w-0 flex-1 cursor-pointer items-center gap-1.5 px-1.5 py-1.5 text-left text-[11.5px] font-medium text-foreground/90"
                            >
                              {isExpanded ? (
                                <ChevronDown className="h-3.5 w-3.5 shrink-0 text-muted-foreground" />
                              ) : (
                                <ChevronRight className="h-3.5 w-3.5 shrink-0 text-muted-foreground" />
                              )}
                              <TruncatedText
                                text={mod.title}
                                lines={1}
                                placement="right"
                                className="min-w-0 flex-1"
                              />
                              <span className="shrink-0 font-mono text-[10px] text-muted-foreground">
                                {completedInGroup}/{mod.filteredTopics.length}
                              </span>
                            </button>

                            <AppTooltip
                              content={`Open ${mod.title} overview`}
                              placement="right"
                            >
                              <Link
                                href={`/javascript/groups/${mod.id}`}
                                onClick={onNavigate}
                                aria-label={`Open ${mod.title} group hub`}
                                className={cn(
                                  'mr-1 rounded-xs p-1 text-muted-foreground/70 opacity-0 transition-opacity hover:text-accent group-hover:opacity-100 focus:opacity-100',
                                  mod.isActiveGroupHub &&
                                    'text-accent opacity-100'
                                )}
                              >
                                <ExternalLink className="h-3 w-3" />
                              </Link>
                            </AppTooltip>
                          </div>

                          {isExpanded ? (
                            <ul className="ml-3.5 space-y-0.5 border-l border-border/80 py-0.5 pl-2.5">
                              {mod.filteredTopics.map((topic) => {
                                const isActive = pathname === topic.href;
                                const rec = topicProgress[topic.id];
                                const isDone = rec?.status === 'understood';
                                const isExplored = rec?.status === 'explored';
                                const displayLabel =
                                  topic.sidebarLabel ?? topic.title;

                                return (
                                  <li key={topic.id}>
                                    <Link
                                      href={topic.href}
                                      scroll={false}
                                      onClick={onNavigate}
                                      data-active-topic={
                                        isActive ? 'true' : undefined
                                      }
                                      aria-current={
                                        isActive ? 'page' : undefined
                                      }
                                      className={cn(
                                        'group relative flex items-center justify-between gap-2 rounded-sm px-2 py-1.5 text-[12px] leading-snug transition-colors',
                                        isActive
                                          ? 'bg-accent/12 font-semibold text-accent before:absolute before:-left-[11px] before:top-1 before:bottom-1 before:w-[2px] before:rounded-full before:bg-accent'
                                          : 'text-muted-foreground hover:bg-surface-subtle/70 hover:text-foreground'
                                      )}
                                    >
                                      <TruncatedText
                                        text={displayLabel}
                                        lines={1}
                                        placement="right"
                                        className="min-w-0 flex-1"
                                      />

                                      <span className="flex shrink-0 items-center gap-1">
                                        {topic.labKind ? (
                                          <AppTooltip
                                            content="Includes interactive visualizer lab"
                                            placement="right"
                                          >
                                            <span className="text-accent/70">
                                              <FlaskConical className="h-3 w-3" />
                                            </span>
                                          </AppTooltip>
                                        ) : null}
                                        {rec?.bookmarked ? (
                                          <AppTooltip
                                            content="Saved for later"
                                            placement="right"
                                          >
                                            <span>
                                              <Bookmark className="h-3 w-3 fill-amber-500 text-amber-500" />
                                            </span>
                                          </AppTooltip>
                                        ) : null}
                                        {isDone ? (
                                          <AppTooltip
                                            content="Understood"
                                            placement="right"
                                          >
                                            <span>
                                              <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" />
                                            </span>
                                          </AppTooltip>
                                        ) : isExplored ? (
                                          <AppTooltip
                                            content="Explored — complete practice to master"
                                            placement="right"
                                          >
                                            <span className="h-1.5 w-1.5 rounded-full bg-accent" />
                                          </AppTooltip>
                                        ) : null}
                                      </span>
                                    </Link>
                                  </li>
                                );
                              })}
                            </ul>
                          ) : null}
                        </div>
                      );
                    })}
                  </div>
                </section>
              );
            })}
          </div>
        )}
      </div>
    </aside>
  );
}
