'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  Award,
  BookOpen,
  Bug,
  Code2,
  Compass,
  Flame,
  Hammer,
  PanelLeftClose,
  PanelLeftOpen,
  RefreshCw,
  Search,
  Settings,
  Zap,
} from 'lucide-react';
import { ProfileAccountDialog } from '@/components/auth/ProfileAccountDialog';
import { BrandLogo } from '@/components/shared/BrandLogo';
import {
  isNavItemActive,
  PRIMARY_NAV_GROUPS,
  type NavIconKey,
} from '@/config/navigation';
import { AppTooltip } from '@/features/tooltips';
import { useLabSessionStore } from '@/stores/useLabSessionStore';
import { useLearningStore } from '@/stores/useLearningStore';
import { cn } from '@/lib/utils/cn';

const RAIL_STORAGE_KEY = 'fml_primary_rail_collapsed_v1';

function NavIcon({
  name,
  className,
}: {
  name: NavIconKey;
  className?: string;
}) {
  switch (name) {
    case 'dashboard':
      return <Compass className={className} />;
    case 'learn':
      return <BookOpen className={className} />;
    case 'daily':
      return <Flame className={className} />;
    case 'feed':
      return <Zap className={className} />;
    case 'bug-lab':
      return <Bug className={className} />;
    case 'revision':
      return <RefreshCw className={className} />;
    case 'projects':
      return <Hammer className={className} />;
    case 'playground':
      return <Code2 className={className} />;
    case 'milestones':
      return <Award className={className} />;
    case 'settings':
      return <Settings className={className} />;
  }
}

interface PrimaryNavRailProps {
  /** Mobile drawer forces expanded mode and calls onNavigate on link click. */
  drawer?: boolean;
  onNavigate?: () => void;
}

export function PrimaryNavRail({
  drawer = false,
  onNavigate,
}: PrimaryNavRailProps) {
  const pathname = usePathname();
  const setSearchDialogOpen = useLabSessionStore((s) => s.setSearchDialogOpen);

  // Selective primitive selector: only re-renders when the integer count changes
  const revisionCount = useLearningStore((s) => {
    let count = 0;
    for (const rec of Object.values(s.topicProgress)) {
      if (rec.needsRevision) count += 1;
    }
    return count;
  });

  const [collapsed, setCollapsed] = useState(false);

  // Hydrate persisted rail preference on client without SSR mismatch
  useEffect(() => {
    if (drawer || typeof window === 'undefined') return;
    try {
      const saved = window.localStorage.getItem(RAIL_STORAGE_KEY);
      if (saved === 'true') {
        // Defer state sync to microtask to satisfy React 19 effect rules
        queueMicrotask(() => setCollapsed(true));
      }
    } catch {
      // Ignore storage errors
    }
  }, [drawer]);

  const isCollapsed = !drawer && collapsed;

  const toggleCollapsed = () => {
    const next = !collapsed;
    setCollapsed(next);
    if (typeof window !== 'undefined') {
      try {
        window.localStorage.setItem(RAIL_STORAGE_KEY, String(next));
      } catch {
        // Ignore storage errors
      }
    }
  };

  return (
    <aside
      aria-label="Primary workspace navigation"
      className={cn(
        'flex h-full shrink-0 flex-col border-r border-border bg-surface text-foreground transition-[width] duration-150 ease-out motion-reduce:transition-none',
        drawer ? 'w-full border-r-0' : isCollapsed ? 'w-16' : 'w-[220px]'
      )}
    >
      {/* Top Brand Header */}
      <div
        className={cn(
          'flex h-12 shrink-0 items-center border-b border-border',
          isCollapsed ? 'justify-center px-2' : 'justify-between px-3'
        )}
      >
        <Link
          href="/"
          onClick={onNavigate}
          className="flex min-w-0 items-center transition-opacity hover:opacity-90"
          aria-label="Mastery Lab Home"
        >
          <BrandLogo variant={isCollapsed ? 'mark' : 'full'} size="md" />
        </Link>

        {!drawer && !isCollapsed ? (
          <AppTooltip content="Collapse navigation rail" placement="right">
            <button
              type="button"
              onClick={toggleCollapsed}
              aria-label="Collapse navigation rail"
              aria-expanded={!isCollapsed}
              className="cursor-pointer rounded-sm p-1 text-muted-foreground transition-colors hover:bg-surface-subtle hover:text-foreground"
            >
              <PanelLeftClose className="h-3.5 w-3.5" />
            </button>
          </AppTooltip>
        ) : null}
      </div>

      {/* Quick Global Search Trigger */}
      <div className={cn('shrink-0 border-b border-border', isCollapsed ? 'p-2' : 'p-2.5')}>
        <AppTooltip
          content="Global Search"
          description="Jump to any lesson, stage, group, project, or tool."
          shortcut="Ctrl+K"
          placement="right"
        >
          <button
            type="button"
            onClick={() => {
              onNavigate?.();
              setSearchDialogOpen(true);
            }}
            aria-label="Open global search (Ctrl+K)"
            className={cn(
              'flex w-full cursor-pointer items-center rounded-sm border border-border bg-background/70 text-xs text-muted-foreground transition-colors hover:border-foreground/25 hover:text-foreground',
              isCollapsed
                ? 'h-8 justify-center px-0'
                : 'h-8 justify-between px-2.5'
            )}
          >
            <span className="flex items-center gap-2">
              <Search className="h-3.5 w-3.5 shrink-0" />
              {!isCollapsed ? <span>Search…</span> : null}
            </span>
            {!isCollapsed ? (
              <kbd className="rounded-xs border border-border bg-surface-subtle px-1 py-0.5 font-mono text-[9px] text-muted-foreground">
                ⌘K
              </kbd>
            ) : null}
          </button>
        </AppTooltip>
      </div>

      {/* Primary Navigation Groups */}
      <nav
        aria-label="Workspace sections"
        className="flex-1 space-y-4 overflow-y-auto px-2 py-3"
      >
        {PRIMARY_NAV_GROUPS.map((group) => (
          <div key={group.id} className="space-y-1">
            {!isCollapsed ? (
              <p className="px-2 font-mono text-[10px] font-semibold uppercase tracking-wider text-muted-foreground/75">
                {group.label}
              </p>
            ) : null}

            <ul className="space-y-0.5">
              {group.items.map((item) => {
                const active = isNavItemActive(pathname, item);
                const badgeCount =
                  item.badgeKey === 'revisionDue' ? revisionCount : 0;

                return (
                  <li key={item.id}>
                    <AppTooltip
                      content={item.label}
                      description={item.description}
                      placement="right"
                      disabled={!isCollapsed}
                    >
                      <Link
                        href={item.href}
                        onClick={onNavigate}
                        aria-current={active ? 'page' : undefined}
                        className={cn(
                          'group relative flex items-center rounded-sm text-xs font-medium transition-colors',
                          isCollapsed
                            ? 'h-9 justify-center px-0'
                            : 'justify-between gap-2 px-2.5 py-1.5',
                          active
                            ? 'bg-accent/12 text-accent'
                            : 'text-muted-foreground hover:bg-surface-subtle hover:text-foreground'
                        )}
                      >
                        {active ? (
                          <span
                            aria-hidden="true"
                            className="absolute left-0 top-1.5 bottom-1.5 w-[2.5px] rounded-r-full bg-accent"
                          />
                        ) : null}

                        <span className="flex min-w-0 items-center gap-2.5">
                          <NavIcon
                            name={item.icon}
                            className={cn(
                              'h-4 w-4 shrink-0',
                              active
                                ? 'text-accent'
                                : 'text-muted-foreground group-hover:text-foreground'
                            )}
                          />
                          {!isCollapsed ? (
                            <span className="truncate">{item.label}</span>
                          ) : null}
                        </span>

                        {!isCollapsed && badgeCount > 0 ? (
                          <span className="rounded-full bg-amber-500/15 px-1.5 py-0.5 font-mono text-[9px] text-amber-600 dark:text-amber-400">
                            {badgeCount}
                          </span>
                        ) : null}

                        {isCollapsed && badgeCount > 0 ? (
                          <span
                            aria-label={`${badgeCount} due for revision`}
                            className="absolute right-2 top-1.5 h-1.5 w-1.5 rounded-full bg-amber-500"
                          />
                        ) : null}
                      </Link>
                    </AppTooltip>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>

      {/* Bottom Footer: Expand Button (when collapsed) + Account + Settings */}
      <div
        className={cn(
          'shrink-0 space-y-1.5 border-t border-border',
          isCollapsed ? 'p-2' : 'p-2.5'
        )}
      >
        {!drawer && isCollapsed ? (
          <AppTooltip content="Expand navigation rail" placement="right">
            <button
              type="button"
              onClick={toggleCollapsed}
              aria-label="Expand navigation rail"
              aria-expanded={false}
              className="flex h-8 w-full cursor-pointer items-center justify-center rounded-sm text-muted-foreground transition-colors hover:bg-surface-subtle hover:text-foreground"
            >
              <PanelLeftOpen className="h-4 w-4" />
            </button>
          </AppTooltip>
        ) : null}

        {!isCollapsed ? <ProfileAccountDialog /> : null}

        <AppTooltip
          content="Settings & Backup"
          description="Theme, Winter Effects, editor defaults, and JSON export."
          placement="right"
          disabled={!isCollapsed}
        >
          <Link
            href="/settings"
            onClick={onNavigate}
            aria-current={pathname === '/settings' ? 'page' : undefined}
            className={cn(
              'flex items-center rounded-sm text-xs font-medium transition-colors',
              isCollapsed
                ? 'h-9 justify-center px-0'
                : 'gap-2.5 px-2.5 py-1.5',
              pathname === '/settings'
                ? 'bg-surface-subtle text-foreground'
                : 'text-muted-foreground hover:bg-surface-subtle hover:text-foreground'
            )}
          >
            <Settings className="h-4 w-4 shrink-0" />
            {!isCollapsed ? <span>Settings</span> : null}
          </Link>
        </AppTooltip>

        {!isCollapsed ? (
          <div className="flex items-center justify-between px-2 pt-1 text-[10px] text-muted-foreground">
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
              Rights
            </Link>
            <Link
              href="/terms"
              onClick={onNavigate}
              className="hover:text-foreground hover:underline"
            >
              Terms
            </Link>
          </div>
        ) : null}
      </div>
    </aside>
  );
}
