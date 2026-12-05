'use client';

import { useEffect } from 'react';
import { ThemeProvider } from 'next-themes';
import { getActiveProfileId } from '@/lib/auth/profile-auth';
import { useLearningStore } from '@/stores/useLearningStore';

function LearningHydrator() {
  const hydrate = useLearningStore((s) => s.hydrate);

  useEffect(() => {
    const profileId = getActiveProfileId();
    void hydrate(profileId);
  }, [hydrate]);

  return null;
}

export function AppProviders({ children }: { children: React.ReactNode }) {
  return (
    <ThemeProvider
      attribute="class"
      defaultTheme="system"
      enableSystem
      disableTransitionOnChange
    >
      <LearningHydrator />
      {children}
    </ThemeProvider>
  );
}
