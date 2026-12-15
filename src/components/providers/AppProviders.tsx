"use client";

import { ThemeProvider } from "next-themes";
import { LearningSyncBridge } from "@/components/providers/LearningSyncBridge";
import { QueryProvider } from "@/components/providers/QueryProvider";
import { TooltipProvider } from "@/components/ui/tooltip";
import { TOOLTIP_DEFAULTS } from "@/features/tooltips";
import { WinterEffects } from "@/features/winter-effects";

export function AppProviders({ children }: { children: React.ReactNode }) {
  return (
    <QueryProvider>
      <ThemeProvider
        attribute="class"
        defaultTheme="system"
        enableSystem
        disableTransitionOnChange
      >
        <TooltipProvider
          delayDuration={TOOLTIP_DEFAULTS.openDelayMs}
          skipDelayDuration={TOOLTIP_DEFAULTS.skipDelayMs}
        >
          <LearningSyncBridge />
          <WinterEffects />
          {children}
        </TooltipProvider>
      </ThemeProvider>
    </QueryProvider>
  );
}
