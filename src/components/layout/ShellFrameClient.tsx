'use client';

import { useEffect, useMemo, useRef, type ReactNode } from 'react';
import { usePathname } from 'next/navigation';
import { Menu, Search } from 'lucide-react';
import type { ContextualTopicMeta } from '@/components/layout/ContextualPanel';
import { PrimaryNavRail } from '@/components/layout/PrimaryNavRail';
import { WorkspaceBreadcrumbs } from '@/components/layout/WorkspaceBreadcrumbs';
import { SaveStatusBadge } from '@/components/shared/SaveStatusBadge';
import { ThemeToggle } from '@/components/shared/ThemeToggle';
import { Button } from '@/components/ui/button';
import { Sheet, SheetContent, SheetTitle } from '@/components/ui/sheet';
import { resolveWorkspaceRouteMeta } from '@/config/navigation';
import { TopicSearchDialog } from '@/features/roadmap/TopicSearchDialog';
import { AppTooltip } from '@/features/tooltips';
import { useLabSessionStore } from '@/stores/useLabSessionStore';
import { cn } from '@/lib/utils/cn';

interface ShellFrameClientProps {
  topicIds: string[];
  activeTopic?: ContextualTopicMeta | null;
  sessionStreamSlot?: ReactNode;
  children: ReactNode;
}

export function ShellFrameClient({
  sessionStreamSlot,
  children,
}: ShellFrameClientProps) {
  const pathname = usePathname();
  const mainScrollRef = useRef<HTMLElement | null>(null);
  const mobileNavOpen = useLabSessionStore((s) => s.mobileNavOpen);
  const setMobileNavOpen = useLabSessionStore((s) => s.setMobileNavOpen);
  const setSearchDialogOpen = useLabSessionStore((s) => s.setSearchDialogOpen);

  const routeMeta = useMemo(
    () => resolveWorkspaceRouteMeta(pathname),
    [pathname]
  );

  const isLearningRoute =
    pathname === '/javascript' || pathname.startsWith('/javascript/');
  const isWideToolRoute =
    pathname === '/playground' || pathname === '/bug-lab';

  // Scroll only the non-learning center pane to top on route change
  useEffect(() => {
    if (!isLearningRoute) {
      mainScrollRef.current?.scrollTo({ top: 0 });
    }
  }, [isLearningRoute, pathname]);

  return (
    <div className="flex h-screen w-full overflow-hidden bg-background text-foreground">
      {sessionStreamSlot}
      <TopicSearchDialog />

      {/* Desktop Compact Primary Navigation Rail (220px expanded / 64px collapsed) */}
      <div className="hidden h-full md:block">
        <PrimaryNavRail />
      </div>

      {/* Mobile Primary Navigation Drawer */}
      <Sheet open={mobileNavOpen} onOpenChange={setMobileNavOpen}>
        <SheetContent side="left" className="w-72 p-0">
          <SheetTitle className="sr-only">Workspace navigation</SheetTitle>
          <PrimaryNavRail
            drawer
            onNavigate={() => setMobileNavOpen(false)}
          />
        </SheetContent>
      </Sheet>

      {/* Full-Width Center Column (no right sidebar) */}
      <div className="flex min-w-0 flex-1 flex-col overflow-hidden">
        <header className="flex h-12 shrink-0 items-center justify-between gap-3 border-b border-border bg-surface/85 px-3 sm:px-5 backdrop-blur-xs">
          <div className="flex min-w-0 items-center gap-2">
            <AppTooltip content="Open workspace navigation" placement="bottom-start">
              <Button
                type="button"
                variant="ghost"
                size="icon-sm"
                className="md:hidden"
                onClick={() => setMobileNavOpen(true)}
                aria-label="Open workspace navigation"
              >
                <Menu className="h-4 w-4" />
              </Button>
            </AppTooltip>

            <WorkspaceBreadcrumbs segments={routeMeta.breadcrumbs} />
          </div>

          <div className="flex shrink-0 items-center gap-1.5">
            <SaveStatusBadge />

            <AppTooltip content="Global Search" shortcut="Ctrl+K" placement="bottom">
              <Button
                type="button"
                variant="ghost"
                size="icon-sm"
                className="md:hidden"
                onClick={() => setSearchDialogOpen(true)}
                aria-label="Open global search"
              >
                <Search className="h-4 w-4" />
              </Button>
            </AppTooltip>

            <ThemeToggle />
          </div>
        </header>

        {/* Learning routes manage their own 2-pane (LearningSidebar + Lesson) scroll */}
        {isLearningRoute ? (
          <main id="main-content" className="flex min-h-0 flex-1 overflow-hidden">
            {children}
          </main>
        ) : (
          <main
            ref={mainScrollRef}
            id="main-content"
            className="flex-1 overflow-y-auto"
          >
            <div
              className={cn(
                'mx-auto w-full px-4 py-5 sm:px-6 lg:px-8',
                isWideToolRoute ? 'max-w-[1760px]' : 'max-w-[1440px]'
              )}
            >
              {children}
            </div>
          </main>
        )}
      </div>
    </div>
  );
}
