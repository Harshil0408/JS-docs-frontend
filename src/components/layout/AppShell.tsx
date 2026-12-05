'use client';

import { Menu, PanelRightClose, PanelRightOpen, Search, Info } from 'lucide-react';
import { LeftSidebar } from '@/components/layout/LeftSidebar';
import { ContextualPanel } from '@/components/layout/ContextualPanel';
import { TopicSearchDialog } from '@/features/roadmap/TopicSearchDialog';
import { ThemeToggle } from '@/components/shared/ThemeToggle';
import { Button } from '@/components/ui/button';
import { Sheet, SheetContent, SheetTitle } from '@/components/ui/sheet';
import { useLabSessionStore } from '@/stores/useLabSessionStore';
import type { TopicDefinition } from '@/types/curriculum';

interface AppShellProps {
  children: React.ReactNode;
  activeTopic?: TopicDefinition;
  breadcrumb?: string;
}

export function AppShell({ children, activeTopic, breadcrumb }: AppShellProps) {
  const contextualPanelOpen = useLabSessionStore((s) => s.contextualPanelOpen);
  const toggleContextualPanel = useLabSessionStore((s) => s.toggleContextualPanel);
  const mobileNavOpen = useLabSessionStore((s) => s.mobileNavOpen);
  const setMobileNavOpen = useLabSessionStore((s) => s.setMobileNavOpen);
  const mobileContextOpen = useLabSessionStore((s) => s.mobileContextOpen);
  const setMobileContextOpen = useLabSessionStore((s) => s.setMobileContextOpen);
  const setSearchDialogOpen = useLabSessionStore((s) => s.setSearchDialogOpen);

  return (
    <div className="flex h-screen w-full overflow-hidden bg-background text-foreground">
      <TopicSearchDialog />

      {/* Desktop Left Sidebar */}
      <div className="hidden h-full w-64 shrink-0 border-r border-border lg:block">
        <LeftSidebar />
      </div>

      {/* Mobile Left Drawer */}
      <Sheet open={mobileNavOpen} onOpenChange={setMobileNavOpen}>
        <SheetContent side="left" className="p-0">
          <SheetTitle className="sr-only">Roadmap navigation</SheetTitle>
          <LeftSidebar onNavigate={() => setMobileNavOpen(false)} />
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
              {breadcrumb ?? 'Frontend Mastery Lab'}
            </span>
          </div>

          <div className="flex items-center gap-1.5">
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

            <div className="hidden sm:block">
              <ThemeToggle />
            </div>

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

        <main className="flex-1 overflow-y-auto">
          <div className="mx-auto w-full max-w-5xl px-4 py-5 sm:px-6">
            {children}
          </div>
        </main>
      </div>

      {/* Desktop Collapsible Contextual Panel */}
      {contextualPanelOpen ? (
        <div className="hidden h-full w-76 shrink-0 border-l border-border xl:block">
          <ContextualPanel activeTopic={activeTopic} />
        </div>
      ) : null}

      {/* Mobile/Tablet Contextual Drawer */}
      <Sheet open={mobileContextOpen} onOpenChange={setMobileContextOpen}>
        <SheetContent side="right" className="p-0">
          <SheetTitle className="sr-only">Lab context</SheetTitle>
          <ContextualPanel activeTopic={activeTopic} />
        </SheetContent>
      </Sheet>
    </div>
  );
}
