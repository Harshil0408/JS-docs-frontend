'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  Award,
  Bookmark,
  Bug,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Code2,
  Compass,
  Flame,
  FlaskConical,
  Hammer,
  Layers,
  RefreshCw,
  Search,
  Settings,
  X,
  Zap,
} from 'lucide-react';
import { useLearningStore } from '@/stores/useLearningStore';
import { useLabSessionStore } from '@/stores/useLabSessionStore';
import { ProfileAccountDialog } from '@/components/auth/ProfileAccountDialog';
import { AppTooltip, TruncatedText } from '@/features/tooltips';
import type { PublicSidebarNav } from '@/types/nav';
import { cn } from '@/lib/utils/cn';

type SidebarFilter = 'all' | 'completed' | 'bookmarked';

interface LeftSidebarProps {
  nav: PublicSidebarNav;
  onNavigate?: () => void;
}

export function LeftSidebar({ nav, onNavigate }: LeftSidebarProps) {
  const pathname = usePathname();
  const scrollContainerRef = useRef<HTMLDivElement | null>(null);
  const topicProgress = useLearningStore((s) => s.topicProgress);
  const setSearchDialogOpen = useLabSessionStore((s) => s.setSearchDialogOpen);

  const [filter, setFilter] = useState<SidebarFilter>('all');
  const [quickQuery, setQuickQuery] = useState('');

  // Persist user-toggled group expansions cleanly across navigations
  const [collapsedModules, setCollapsedModules] = useState<Record<string, boolean>>(
    () => {
      // Keep first 3 stages (Foundations, Variables/Types, Operators/Loops) open by default;
      // collapse deeper stages initially so the docs tree stays scannable, while always
      // auto-opening whichever group contains the currently active route.
      const initial: Record<string, boolean> = {};
      for (const week of nav.weeks) {
        if (week.number > 3) {
          for (const mod of week.modules) {
            initial[mod.id] = true;
          }
        }
      }
      return initial;
    }
  );

  // Gently scroll active link into view ONLY if it is outside the visible sidebar viewport.
  // Clicking any already-visible topic never jumps or resets scroll position!
  useEffect(() => {
    const container = scrollContainerRef.current;
    if (!container) return;
    const activeEl = container.querySelector<HTMLElement>(
      '[data-active-topic="true"]'
    );
    if (!activeEl) return;

    const cRect = container.getBoundingClientRect();
    const aRect = activeEl.getBoundingClientRect();
    const isOutOfView = aRect.top < cRect.top + 16 || aRect.bottom > cRect.bottom - 16;
    if (isOutOfView) {
      activeEl.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    }
  }, [pathname]);

  const allTopics = useMemo(
    () => nav.modules.flatMap((m) => m.topics),
    [nav.modules]
  );

  const stats = useMemo(() => {
    let completed = 0;
    let bookmarked = 0;
    let revisionCount = 0;
    for (const topic of allTopics) {
      const rec = topicProgress[topic.id];
      if (rec?.status === 'understood') completed += 1;
      if (rec?.bookmarked) bookmarked += 1;
      if (rec?.needsRevision) revisionCount += 1;
    }
    return { total: allTopics.length, completed, bookmarked, revisionCount };
  }, [allTopics, topicProgress]);

  const normalizedQuery = quickQuery.trim().toLowerCase();

  const toggleModule = (moduleId: string) => {
    setCollapsedModules((prev) => ({
      ...prev,
      [moduleId]: !prev[moduleId],
    }));
  };

  return (
    <aside className="flex h-full flex-col bg-surface text-foreground">
      {/* Brand header */}
      <div className="flex h-12 shrink-0 items-center justify-between border-b border-border px-3">
        <Link
          href="/"
          onClick={onNavigate}
          className="flex items-center gap-2 text-foreground hover:opacity-90"
        >
          <div className="flex h-6 w-6 items-center justify-center rounded-sm border border-accent/40 bg-accent/12 text-accent">
            <Layers className="h-3.5 w-3.5" />
          </div>
          <div className="leading-none">
            <span className="block text-xs font-semibold tracking-tight">
              Mastery Lab
            </span>
            <span className="block text-[10px] font-mono text-muted-foreground">
              JavaScript Docs &amp; Labs
            </span>
          </div>
        </Link>
        <AppTooltip content="Search all lessons" shortcut="Ctrl+K" placement="bottom-end">
          <button
            type="button"
            onClick={() => setSearchDialogOpen(true)}
            aria-label="Open full search (Ctrl+K)"
            className="rounded-sm border border-border bg-surface-subtle/60 px-1.5 py-0.5 font-mono text-[10px] text-muted-foreground transition-colors hover:text-foreground cursor-pointer"
          >
            ⌘K
          </button>
        </AppTooltip>
      </div>

      {/* Inline docs quick-filter + primary workspace links */}
      <div className="shrink-0 space-y-2 border-b border-border p-2.5">
        <div className="relative">
          <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
          <input
            type="text"
            value={quickQuery}
            onChange={(e) => setQuickQuery(e.target.value)}
            placeholder="Filter docs (e.g. loop, promise)..."
            aria-label="Filter sidebar topics"
            className="w-full rounded-sm border border-border bg-background py-1.5 pl-8 pr-7 text-xs text-foreground placeholder:text-muted-foreground/80 focus:border-accent focus:outline-none"
          />
          {quickQuery ? (
            <AppTooltip content="Clear topic filter" placement="top">
              <button
                type="button"
                onClick={() => setQuickQuery('')}
                aria-label="Clear filter"
                className="absolute right-2 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground cursor-pointer"
              >
                <X className="h-3 w-3" />
              </button>
            </AppTooltip>
          ) : null}
        </div>

        <nav aria-label="Workspace routes" className="grid grid-cols-2 gap-1">
          <AppTooltip
            content="Learning Dashboard"
            description="View your progress, daily puzzle, and next recommended lesson."
            placement="right"
          >
            <Link
              href="/dashboard"
              onClick={onNavigate}
              className={cn(
                'flex items-center justify-center gap-1 rounded-sm px-1.5 py-1.5 text-[11px] font-medium transition-colors',
                pathname === '/dashboard'
                  ? 'bg-accent/12 text-accent border border-accent/30'
                  : 'border border-transparent text-muted-foreground hover:bg-surface-subtle hover:text-foreground'
              )}
            >
              <Compass className="h-3 w-3 shrink-0" />
              <span>Overview</span>
            </Link>
          </AppTooltip>

          <AppTooltip
            content="JS & DOM Playground"
            description="Run JavaScript in an isolated worker or experiment with live HTML/CSS/JS."
            placement="right"
          >
            <Link
              href="/playground"
              onClick={onNavigate}
              className={cn(
                'flex items-center justify-center gap-1 rounded-sm px-1.5 py-1.5 text-[11px] font-medium transition-colors',
                pathname === '/playground'
                  ? 'bg-accent/12 text-accent border border-accent/30'
                  : 'border border-transparent text-muted-foreground hover:bg-surface-subtle hover:text-foreground'
              )}
            >
              <Code2 className="h-3 w-3 shrink-0" />
              <span>Playground</span>
            </Link>
          </AppTooltip>

          <AppTooltip
            content="Real-World Utility Builds"
            description="Build production utilities like debounce, memoize, and rate limiters with tests."
            placement="right"
          >
            <Link
              href="/projects"
              onClick={onNavigate}
              className={cn(
                'flex items-center justify-center gap-1 rounded-sm px-1.5 py-1.5 text-[11px] font-medium transition-colors',
                pathname.startsWith('/projects')
                  ? 'bg-accent/12 text-accent border border-accent/30'
                  : 'border border-transparent text-muted-foreground hover:bg-surface-subtle hover:text-foreground'
              )}
            >
              <Hammer className="h-3 w-3 shrink-0" />
              <span>Builds</span>
            </Link>
          </AppTooltip>

          <AppTooltip
            content="Spaced Revision"
            description="Review missed questions and topics due for recall."
            placement="right"
          >
            <Link
              href="/revision"
              onClick={onNavigate}
              className={cn(
                'flex items-center justify-center gap-1 rounded-sm px-1.5 py-1.5 text-[11px] font-medium transition-colors',
                pathname === '/revision'
                  ? 'bg-accent/12 text-accent border border-accent/30'
                  : 'border border-transparent text-muted-foreground hover:bg-surface-subtle hover:text-foreground'
              )}
            >
              <RefreshCw className="h-3 w-3 shrink-0" />
              <span>Revise</span>
              {stats.revisionCount > 0 ? (
                <span className="rounded-full bg-amber-500/15 px-1 font-mono text-[9px] text-amber-600 dark:text-amber-400">
                  {stats.revisionCount}
                </span>
              ) : null}
            </Link>
          </AppTooltip>

          <AppTooltip
            content="Daily 60-Second JS"
            description="One fresh runtime brainteaser every day with live sandbox."
            placement="right"
          >
            <Link
              href="/daily"
              onClick={onNavigate}
              className={cn(
                'flex items-center justify-center gap-1 rounded-sm px-1.5 py-1.5 text-[11px] font-medium transition-colors',
                pathname === '/daily'
                  ? 'bg-accent/12 text-accent border border-accent/30'
                  : 'border border-transparent text-muted-foreground hover:bg-surface-subtle hover:text-foreground'
              )}
            >
              <Flame className="h-3 w-3 shrink-0" />
              <span>Daily JS</span>
            </Link>
          </AppTooltip>

          <AppTooltip
            content="Quick-Fire Code Feed"
            description="Swipe through bite-sized JS questions or try 60s Blitz mode."
            placement="right"
          >
            <Link
              href="/feed"
              onClick={onNavigate}
              className={cn(
                'flex items-center justify-center gap-1 rounded-sm px-1.5 py-1.5 text-[11px] font-medium transition-colors',
                pathname === '/feed'
                  ? 'bg-accent/12 text-accent border border-accent/30'
                  : 'border border-transparent text-muted-foreground hover:bg-surface-subtle hover:text-foreground'
              )}
            >
              <Zap className="h-3 w-3 shrink-0" />
              <span>Quick Feed</span>
            </Link>
          </AppTooltip>

          <AppTooltip
            content="Live Bug Lab"
            description="Debug real broken frontend widgets and verify your fix live."
            placement="right"
          >
            <Link
              href="/bug-lab"
              onClick={onNavigate}
              className={cn(
                'flex items-center justify-center gap-1 rounded-sm px-1.5 py-1.5 text-[11px] font-medium transition-colors',
                pathname === '/bug-lab'
                  ? 'bg-accent/12 text-accent border border-accent/30'
                  : 'border border-transparent text-muted-foreground hover:bg-surface-subtle hover:text-foreground'
              )}
            >
              <Bug className="h-3 w-3 shrink-0" />
              <span>Bug Lab</span>
            </Link>
          </AppTooltip>

          <AppTooltip
            content="Mastery Milestones"
            description="Track Stage 1–9 badges and download your shareable PNG skill card."
            placement="right"
          >
            <Link
              href="/milestones"
              onClick={onNavigate}
              className={cn(
                'flex items-center justify-center gap-1 rounded-sm px-1.5 py-1.5 text-[11px] font-medium transition-colors',
                pathname === '/milestones'
                  ? 'bg-accent/12 text-accent border border-accent/30'
                  : 'border border-transparent text-muted-foreground hover:bg-surface-subtle hover:text-foreground'
              )}
            >
              <Award className="h-3 w-3 shrink-0" />
              <span>Milestones</span>
            </Link>
          </AppTooltip>
        </nav>

        {/* Status Filter Tabs */}
        <div
          role="tablist"
          aria-label="Filter roadmap topics"
          className="grid grid-cols-3 gap-1"
        >
          {(
            [
              {
                id: 'all',
                label: `All (${stats.total})`,
                tip: 'Show every lesson across all 9 stages.',
              },
              {
                id: 'completed',
                label: `Done (${stats.completed})`,
                tip: 'Show only lessons you have marked as understood.',
              },
              {
                id: 'bookmarked',
                label: `Saved (${stats.bookmarked})`,
                tip: 'Show only lessons you bookmarked for later.',
              },
            ] as const
          ).map((tab) => (
            <AppTooltip key={tab.id} content={tab.tip} placement="bottom">
              <button
                type="button"
                role="tab"
                aria-selected={filter === tab.id}
                onClick={() => setFilter(tab.id)}
                className={cn(
                  'rounded-sm px-1.5 py-1 text-[10px] font-medium transition-colors cursor-pointer truncate',
                  filter === tab.id
                    ? 'bg-surface-subtle text-foreground border border-border'
                    : 'border border-transparent text-muted-foreground hover:bg-surface-subtle/60 hover:text-foreground'
                )}
              >
                {tab.label}
              </button>
            </AppTooltip>
          ))}
        </div>
      </div>

      {/* MDN-Style Documentation Tree (Scroll position preserved permanently) */}
      <div
        ref={scrollContainerRef}
        className="flex-1 overflow-y-auto px-2.5 py-3"
      >
        <div className="space-y-5">
          {nav.weeks.map((week) => {
            const visibleModules = week.modules
              .map((mod) => {
                const filteredTopics = mod.topics.filter((topic) => {
                  const rec = topicProgress[topic.id];
                  if (filter === 'completed' && rec?.status !== 'understood') {
                    return false;
                  }
                  if (filter === 'bookmarked' && !rec?.bookmarked) {
                    return false;
                  }
                  if (normalizedQuery) {
                    const label = (topic.sidebarLabel ?? topic.title).toLowerCase();
                    const fullTitle = topic.title.toLowerCase();
                    const modMatch = mod.title.toLowerCase().includes(normalizedQuery);
                    const conceptMatch = topic.concepts.some((c) =>
                      c.toLowerCase().includes(normalizedQuery)
                    );
                    return (
                      label.includes(normalizedQuery) ||
                      fullTitle.includes(normalizedQuery) ||
                      modMatch ||
                      conceptMatch
                    );
                  }
                  return true;
                });

                return { mod, filteredTopics };
              })
              .filter(({ filteredTopics }) => filteredTopics.length > 0);

            if (visibleModules.length === 0) return null;

            const cleanStageTitle = week.title.replace(
              /^(?:Week|Stage)\s+\d+:\s*/i,
              ''
            );

            return (
              <section
                key={week.id}
                aria-label={week.title}
                className="space-y-1.5"
              >
                {/* Clean MDN-style Stage Divider */}
                <div className="flex items-center justify-between px-1.5 pb-0.5">
                  <span className="font-mono text-[10px] font-semibold uppercase tracking-wider text-accent">
                    {week.stageLabel ?? `Stage ${week.number}`} ·{' '}
                    <span className="font-sans font-semibold normal-case tracking-normal text-muted-foreground">
                      {cleanStageTitle}
                    </span>
                  </span>
                </div>

                {/* Concept Groups directly visible like MDN doc categories */}
                <div className="space-y-1">
                  {visibleModules.map(({ mod, filteredTopics }) => {
                    const modHasActive = filteredTopics.some(
                      (t) => pathname === t.href
                    );
                    const isExpanded =
                      Boolean(normalizedQuery) ||
                      filter !== 'all' ||
                      modHasActive ||
                      !collapsedModules[mod.id];

                    const doneInMod = mod.topics.filter(
                      (t) => topicProgress[t.id]?.status === 'understood'
                    ).length;

                    return (
                      <div key={mod.id} className="space-y-0.5">
                        <button
                          type="button"
                          onClick={() => toggleModule(mod.id)}
                          aria-expanded={isExpanded}
                          className={cn(
                            'flex w-full items-center justify-between gap-2 rounded-sm px-2 py-1.5 text-left text-xs font-semibold transition-colors cursor-pointer',
                            modHasActive
                              ? 'bg-accent/8 text-foreground'
                              : 'text-foreground/90 hover:bg-surface-subtle'
                          )}
                        >
                          <span className="flex min-w-0 items-center gap-1.5">
                            {isExpanded ? (
                              <ChevronDown className="h-3.5 w-3.5 shrink-0 text-muted-foreground" />
                            ) : (
                              <ChevronRight className="h-3.5 w-3.5 shrink-0 text-muted-foreground" />
                            )}
                            <span className="leading-snug">{mod.title}</span>
                          </span>
                          <span className="shrink-0 font-mono text-[10px] font-normal text-muted-foreground">
                            {doneInMod > 0
                              ? `${doneInMod}/${mod.topics.length}`
                              : mod.topics.length}
                          </span>
                        </button>

                        {isExpanded ? (
                          <ul className="ml-3.5 space-y-0.5 border-l border-border/80 pl-2.5 py-0.5">
                            {filteredTopics.map((topic) => {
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
                                    data-active-topic={isActive ? 'true' : undefined}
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
                                          content="Explored — practice to mark understood"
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

          {(filter !== 'all' || normalizedQuery) &&
          nav.modules.every((mod) =>
            mod.topics.every((topic) => {
              const rec = topicProgress[topic.id];
              if (filter === 'completed' && rec?.status !== 'understood') {
                return true;
              }
              if (filter === 'bookmarked' && !rec?.bookmarked) {
                return true;
              }
              if (normalizedQuery) {
                const label = (topic.sidebarLabel ?? topic.title).toLowerCase();
                return (
                  !label.includes(normalizedQuery) &&
                  !topic.title.toLowerCase().includes(normalizedQuery) &&
                  !mod.title.toLowerCase().includes(normalizedQuery) &&
                  !topic.concepts.some((c) =>
                    c.toLowerCase().includes(normalizedQuery)
                  )
                );
              }
              return false;
            })
          ) ? (
            <p className="px-2 py-4 text-center text-[11px] text-muted-foreground">
              No matching topics found.
            </p>
          ) : null}
        </div>
      </div>

      {/* Footer: Profile Switcher + Settings */}
      <div className="shrink-0 space-y-2 border-t border-border p-2.5">
        <ProfileAccountDialog />
        <Link
          href="/settings"
          onClick={onNavigate}
          className={cn(
            'flex items-center justify-between rounded-sm px-2 py-1.5 text-xs font-medium transition-colors',
            pathname === '/settings'
              ? 'bg-surface-subtle text-foreground'
              : 'text-muted-foreground hover:bg-surface-subtle hover:text-foreground'
          )}
        >
          <span className="flex items-center gap-2">
            <Settings className="h-3.5 w-3.5" />
            <span>Settings &amp; Backup</span>
          </span>
        </Link>
        <div className="flex items-center justify-between px-2 pt-0.5 text-[10px] text-muted-foreground">
          <Link
            href="/privacy-policy"
            onClick={onNavigate}
            className="hover:text-foreground hover:underline"
          >
            Privacy
          </Link>
          <Link
            href="/privacy-rights"
            onClick={onNavigate}
            className="hover:text-foreground hover:underline"
          >
            Your Rights
          </Link>
          <Link
            href="/terms"
            onClick={onNavigate}
            className="hover:text-foreground hover:underline"
          >
            Terms
          </Link>
        </div>
      </div>
    </aside>
  );
}
