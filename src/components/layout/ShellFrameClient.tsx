'use client';

import type { ReactNode } from 'react';
import {
  Info,
  Menu,
  PanelRightClose,
  PanelRightOpen,
  Search,
} from 'lucide-react';
import {
  ContextualPanel,
  type ContextualTopicMeta,
} from '@/components/layout/ContextualPanel';
import { LeftSidebar } from '@/components/layout/LeftSidebar';
import { ThemeToggle } from '@/components/shared/ThemeToggle';
import { Button } from '@/components/ui/button';
import { Sheet, SheetContent, SheetTitle } from '@/components/ui/sheet';
import { TopicSearchDialog } from '@/features/roadmap/TopicSearchDialog';
import { useLabSessionStore } from '@/stores/useLabSessionStore';
import type { PublicSidebarNav } from '@/types/nav';

interface ShellFrameClientProps {
  nav: PublicSidebarNav;
  activeTopic?: ContextualTopicMeta | null;
  breadcrumb?: string;
  sessionStreamSlot?: ReactNode;
  children: ReactNode;
}

export function ShellFrameClient({
  nav,
  activeTopic,
  breadcrumb = 'Frontend Mastery Lab',
  sessionStreamSlot,
  children,
}: ShellFrameClientProps) {
  const contextualPanelOpen = useLabSessionStore((s) => s.contextualPanelOpen);
  const toggleContextualPanel = useLabSessionStore((s) => s.toggleContextualPanel);
  const mobileNavOpen = useLabSessionStore((s) => s.mobileNavOpen);
  const setMobileNavOpen = useLabSessionStore((s) => s.setMobileNavOpen);
  const mobileContextOpen = useLabSessionStore((s) => s.mobileContextOpen);
  const setMobileContextOpen = useLabSessionStore((s) => s.setMobileContextOpen);
  const setSearchDialogOpen = useLabSessionStore((s) => s.setSearchDialogOpen);

  const topicIds = nav.modules.flatMap((m) => m.topics.map((t) => t.id));

  return (
    <div className="flex h-screen w-full overflow-hidden bg-background text-foreground">
      {sessionStreamSlot}
      <TopicSearchDialog modules={nav.modules} />

      {/* Desktop Left Sidebar */}
      <div className="hidden h-full w-64 shrink-0 border-r border-border lg:block">
        <LeftSidebar nav={nav} />
      </div>

      {/* Mobile Left Drawer */}
      <Sheet open={mobileNavOpen} onOpenChange={setMobileNavOpen}>
        <SheetContent side="left" className="p-0">
          <SheetTitle className="sr-only">Roadmap navigation</SheetTitle>
          <LeftSidebar nav={nav} onNavigate={() => setMobileNavOpen(false)} />
        </SheetContent>
      </Sheet>

      {/* Center Column */}
      <div className="flex min-w-0 flex-1 flex-col overflow-hidden">
        <header className="flex h-12 shrink-0 items-center justify-between gap-3 border-b border-border bg-surface/80 px-3 sm:px-5 backdrop-blur-xs">
          <div className="flex min-w-0 items-center gap-2">
            <Button
              type="button"
              variant="ghost"
              size="icon-sm"
              className="lg:hidden"
              onClick={() => setMobileNavOpen(true)}
              aria-label="Open navigation sidebar"
            >
              <Menu className="h-4 w-4" />
            </Button>

            <span className="truncate font-mono text-xs text-muted-foreground">
              {breadcrumb}
            </span>
          </div>

          <div className="flex shrink-0 items-center gap-1.5">
            <Button
              type="button"
              variant="ghost"
              size="icon-sm"
              className="lg:hidden"
              onClick={() => setSearchDialogOpen(true)}
              aria-label="Search topics"
            >
              <Search className="h-4 w-4" />
            </Button>

            <ThemeToggle />

            <Button
              type="button"
              variant="outline"
              size="sm"
              className="hidden xl:inline-flex"
              onClick={toggleContextualPanel}
              aria-label={
                contextualPanelOpen
                  ? 'Collapse contextual panel'
                  : 'Expand contextual panel'
              }
            >
              {contextualPanelOpen ? (
                <PanelRightClose className="h-3.5 w-3.5" />
              ) : (
                <PanelRightOpen className="h-3.5 w-3.5" />
              )}
              <span>{contextualPanelOpen ? 'Hide Context' : 'Context'}</span>
            </Button>

            <Button
              type="button"
              variant="outline"
              size="sm"
              className="xl:hidden"
              onClick={() => setMobileContextOpen(true)}
              aria-label="Open lab context panel"
            >
              <Info className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Context</span>
            </Button>
          </div>
        </header>

        <main id="main-content" className="flex-1 overflow-y-auto">
          <div className="mx-auto w-full max-w-[1600px] px-4 py-5 sm:px-6 lg:px-8">
            {children}
          </div>
        </main>
      </div>

      {/* Desktop Collapsible Contextual Panel */}
      {contextualPanelOpen ? (
        <div className="hidden h-full w-76 shrink-0 border-l border-border xl:block">
          <ContextualPanel topicIds={topicIds} activeTopic={activeTopic} />
        </div>
      ) : null}

      {/* Mobile/Tablet Contextual Drawer */}
      <Sheet open={mobileContextOpen} onOpenChange={setMobileContextOpen}>
        <SheetContent side="right" className="p-0">
          <SheetTitle className="sr-only">Lab context</SheetTitle>
          <ContextualPanel topicIds={topicIds} activeTopic={activeTopic} />
        </SheetContent>
      </Sheet>
    </div>
  );
}
