'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  Bookmark,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Compass,
  Hammer,
  Layers,
  RefreshCw,
  Search,
  Settings,
} from 'lucide-react';
import { useLearningStore } from '@/stores/useLearningStore';
import { useLabSessionStore } from '@/stores/useLabSessionStore';
import { ProfileAccountDialog } from '@/components/auth/ProfileAccountDialog';
import type { PublicSidebarNav } from '@/types/nav';
import { cn } from '@/lib/utils/cn';

type SidebarFilter = 'all' | 'completed' | 'bookmarked';

interface LeftSidebarProps {
  nav: PublicSidebarNav;
  onNavigate?: () => void;
}

export function LeftSidebar({ nav, onNavigate }: LeftSidebarProps) {
  const pathname = usePathname();
  const topicProgress = useLearningStore((s) => s.topicProgress);
  const setSearchDialogOpen = useLabSessionStore((s) => s.setSearchDialogOpen);
  const [filter, setFilter] = useState<SidebarFilter>('all');
  const [expandedModules, setExpandedModules] = useState<Record<string, boolean>>({
    'module-a': true,
    'module-b': true,
    'module-c': true,
    'module-d': true,
    'module-e': true,
  });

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

  const toggleModule = (moduleId: string) => {
    setExpandedModules((prev) => ({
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
              Frontend Mastery Lab
            </span>
            <span className="block text-[10px] font-mono text-muted-foreground">
              Interactive Engineering
            </span>
          </div>
        </Link>
      </div>

      {/* Search trigger & primary routes */}
      <div className="space-y-2 border-b border-border p-2.5">
        <button
          type="button"
          onClick={() => setSearchDialogOpen(true)}
          className="flex h-8 w-full items-center justify-between rounded-md border border-border bg-surface-subtle/70 px-2.5 text-xs text-muted-foreground transition-colors hover:border-foreground/20 hover:text-foreground cursor-pointer"
        >
          <span className="flex items-center gap-2">
            <Search className="h-3.5 w-3.5" />
            <span>Search topics…</span>
          </span>
          <kbd className="rounded-sm border border-border bg-surface px-1 py-0.5 font-mono text-[10px] text-muted-foreground">
            Ctrl K
          </kbd>
        </button>

        <nav aria-label="Workspace navigation" className="space-y-0.5">
          <Link
            href="/dashboard"
            onClick={onNavigate}
            className={cn(
              'flex items-center justify-between rounded-sm px-2 py-1.5 text-xs font-medium transition-colors',
              pathname === '/dashboard'
                ? 'bg-surface-subtle text-foreground'
                : 'text-muted-foreground hover:bg-surface-subtle/60 hover:text-foreground'
            )}
          >
            <span className="flex items-center gap-2">
              <Compass className="h-3.5 w-3.5 text-accent" />
              <span>Learning Overview</span>
            </span>
            <span className="font-mono text-[10px] text-muted-foreground">
              {stats.completed}/{stats.total}
            </span>
          </Link>

          <Link
            href="/revision"
            onClick={onNavigate}
            className={cn(
              'flex items-center justify-between rounded-sm px-2 py-1.5 text-xs font-medium transition-colors',
              pathname === '/revision'
                ? 'bg-surface-subtle text-foreground'
                : 'text-muted-foreground hover:bg-surface-subtle/60 hover:text-foreground'
            )}
          >
            <span className="flex items-center gap-2">
              <RefreshCw className="h-3.5 w-3.5 text-amber-500" />
              <span>Revision Queue</span>
            </span>
            {stats.revisionCount > 0 ? (
              <span className="rounded-sm bg-amber-500/15 px-1.5 py-0.5 font-mono text-[10px] text-amber-700 dark:text-amber-400">
                {stats.revisionCount}
              </span>
            ) : null}
          </Link>

          <Link
            href="/projects"
            onClick={onNavigate}
            className={cn(
              'flex items-center justify-between rounded-sm px-2 py-1.5 text-xs font-medium transition-colors',
              pathname === '/projects' || pathname.startsWith('/projects/')
                ? 'bg-surface-subtle text-foreground'
                : 'text-muted-foreground hover:bg-surface-subtle/60 hover:text-foreground'
            )}
          >
            <span className="flex items-center gap-2">
              <Hammer className="h-3.5 w-3.5 text-accent" />
              <span>Build It in Real Life</span>
            </span>
            <span className="font-mono text-[10px] text-muted-foreground">
              {nav.totalProjects} builds
            </span>
          </Link>
        </nav>

        {/* Filter pills */}
        <div
          role="group"
          aria-label="Filter roadmap topics"
          className="grid grid-cols-3 gap-1 pt-1"
        >
          {(
            [
              { id: 'all', label: 'All' },
              { id: 'completed', label: `Done (${stats.completed})` },
              { id: 'bookmarked', label: `Saved (${stats.bookmarked})` },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFilter(tab.id)}
              className={cn(
                'rounded-sm px-1.5 py-1 text-[11px] font-medium transition-colors cursor-pointer truncate',
                filter === tab.id
                  ? 'bg-accent/12 text-accent border border-accent/30'
                  : 'border border-transparent text-muted-foreground hover:bg-surface-subtle hover:text-foreground'
              )}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Curriculum Tree */}
      <div className="flex-1 overflow-y-auto px-2 py-2.5">
        <div className="space-y-4">
          {nav.weeks.map((week) => (
            <div key={week.id} className="space-y-2">
              <div className="px-1.5">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-[10px] font-semibold uppercase tracking-wider text-accent">
                    Week {week.number}
                  </span>
                  <span className="font-mono text-[10px] text-muted-foreground">
                    Roadmap
                  </span>
                </div>
                <p className="mt-0.5 text-xs font-semibold text-foreground leading-snug">
                  {week.title.replace(/^Week \d+:\s*/i, '')}
                </p>
              </div>

              <div className="space-y-2">
                {week.modules.map((mod) => {
                  const filteredTopics = mod.topics.filter((topic) => {
                    const rec = topicProgress[topic.id];
                    if (filter === 'completed') return rec?.status === 'understood';
                    if (filter === 'bookmarked') return Boolean(rec?.bookmarked);
                    return true;
                  });

                  if (filter !== 'all' && filteredTopics.length === 0) {
                    return null;
                  }

                  const isExpanded = expandedModules[mod.id] ?? true;

                  return (
                    <div key={mod.id} className="space-y-0.5">
                      <button
                        type="button"
                        onClick={() => toggleModule(mod.id)}
                        className="flex w-full items-center justify-between rounded-sm px-1.5 py-1 text-left text-[11px] font-semibold text-muted-foreground hover:bg-surface-subtle hover:text-foreground cursor-pointer"
                        aria-expanded={isExpanded}
                      >
                        <span className="truncate">
                          {mod.code}: {mod.title}
                        </span>
                        {isExpanded ? (
                          <ChevronDown className="h-3.5 w-3.5 shrink-0" />
                        ) : (
                          <ChevronRight className="h-3.5 w-3.5 shrink-0" />
                        )}
                      </button>

                      {isExpanded ? (
                        <ul className="space-y-0.5 pl-1">
                          {filteredTopics.map((topic) => {
                            const isActive = pathname === topic.href;
                            const rec = topicProgress[topic.id];
                            const isDone = rec?.status === 'understood';
                            const isExplored = rec?.status === 'explored';

                            return (
                              <li key={topic.id}>
                                <Link
                                  href={topic.href}
                                  onClick={onNavigate}
                                  className={cn(
                                    'group flex items-center justify-between gap-2 rounded-sm border-l-2 px-2 py-1.5 text-xs transition-colors',
                                    isActive
                                      ? 'border-accent bg-surface-subtle font-medium text-foreground'
                                      : 'border-transparent text-muted-foreground hover:bg-surface-subtle/60 hover:text-foreground'
                                  )}
                                >
                                  <span className="truncate">{topic.title}</span>
                                  <span className="flex shrink-0 items-center gap-1">
                                    {rec?.bookmarked ? (
                                      <Bookmark className="h-3 w-3 fill-amber-500 text-amber-500" />
                                    ) : null}
                                    {isDone ? (
                                      <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" />
                                    ) : isExplored ? (
                                      <span
                                        className="h-1.5 w-1.5 rounded-full bg-accent"
                                        title="Explored"
                                      />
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
            </div>
          ))}

          {filter !== 'all' &&
          allTopics.every((t) => {
            const rec = topicProgress[t.id];
            return filter === 'completed'
              ? rec?.status !== 'understood'
              : !rec?.bookmarked;
          }) ? (
            <p className="px-2 py-4 text-center text-[11px] text-muted-foreground">
              No {filter} topics yet.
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
          <Link href="/privacy-policy" onClick={onNavigate} className="hover:text-foreground hover:underline">
            Privacy
          </Link>
          <Link href="/privacy-rights" onClick={onNavigate} className="hover:text-foreground hover:underline">
            Your Rights
          </Link>
          <Link href="/terms" onClick={onNavigate} className="hover:text-foreground hover:underline">
            Terms
          </Link>
        </div>
      </div>
    </aside>
  );
}
