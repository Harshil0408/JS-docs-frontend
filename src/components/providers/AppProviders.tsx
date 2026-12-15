'use client';

import { ThemeProvider } from 'next-themes';
import { LearningSyncBridge } from '@/components/providers/LearningSyncBridge';
import { WinterEffects } from '@/features/winter-effects';

export function AppProviders({ children }: { children: React.ReactNode }) {
  return (
    <ThemeProvider
      attribute="class"
      defaultTheme="system"
      enableSystem
      disableTransitionOnChange
    >
      <LearningSyncBridge />
      <WinterEffects />
      {children}
    </ThemeProvider>
  );
}
