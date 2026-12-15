'use client';

import { useEffect, useRef, useState, type ReactNode } from 'react';
import { usePathname } from 'next/navigation';
import { BookOpen, PanelLeft } from 'lucide-react';
import { LearningSidebar } from '@/components/layout/LearningSidebar';
import { Button } from '@/components/ui/button';
import { Sheet, SheetContent, SheetTitle } from '@/components/ui/sheet';
import type { PublicSidebarNav } from '@/types/nav';

interface LearningWorkspaceFrameProps {
  nav: PublicSidebarNav;
  children: ReactNode;
}

export function LearningWorkspaceFrame({
  nav,
  children,
}: LearningWorkspaceFrameProps) {
  const pathname = usePathname();
  const contentScrollRef = useRef<HTMLDivElement | null>(null);
  const [mobileDocsOpen, setMobileDocsOpen] = useState(false);

  // Scroll only the lesson content pane to top on lesson navigation; LearningSidebar stays put!
  useEffect(() => {
    contentScrollRef.current?.scrollTo({ top: 0 });
  }, [pathname]);

  return (
    <div className="flex h-full min-h-0 w-full flex-1 overflow-hidden">
      {/* Desktop Contextual Learning Sidebar (only mounted on /javascript/**) */}
      <div className="hidden h-full w-68 shrink-0 border-r border-border lg:block">
        <LearningSidebar nav={nav} />
      </div>

      {/* Mobile / Tablet Dedicated Learning Drawer */}
      <Sheet open={mobileDocsOpen} onOpenChange={setMobileDocsOpen}>
        <SheetContent side="left" className="w-80 p-0">
          <SheetTitle className="sr-only">JavaScript curriculum navigation</SheetTitle>
          <LearningSidebar
            nav={nav}
            onNavigate={() => setMobileDocsOpen(false)}
          />
        </SheetContent>
      </Sheet>

      {/* Main Lesson Content Area */}
      <div
        ref={contentScrollRef}
        className="min-w-0 flex-1 overflow-y-auto"
      >
        {/* Mobile/Tablet Curriculum Drawer Bar */}
        <div className="flex items-center justify-between border-b border-border bg-surface/60 px-4 py-2 lg:hidden">
          <span className="flex items-center gap-1.5 text-xs font-medium text-foreground">
            <BookOpen className="h-3.5 w-3.5 text-accent" />
            <span>JavaScript Curriculum</span>
          </span>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => setMobileDocsOpen(true)}
            className="h-7 gap-1.5 text-xs"
          >
            <PanelLeft className="h-3.5 w-3.5" />
            <span>Browse Lessons</span>
          </Button>
        </div>

        <div className="mx-auto w-full max-w-[1440px] px-4 py-5 sm:px-6 lg:px-8">
          {children}
        </div>
      </div>
    </div>
  );
}
