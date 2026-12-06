'use client';

import { useEffect } from 'react';
import { useLearningStore } from '@/stores/useLearningStore';
import type { LearningState, ServerPublicProfile } from '@/types/progress';

interface ShellSessionHydratorProps {
  state: LearningState;
  activeProfileId: string;
  profile: ServerPublicProfile | null;
  profiles: ServerPublicProfile[];
}

export function ShellSessionHydrator({
  state,
  activeProfileId,
  profile,
  profiles,
}: ShellSessionHydratorProps) {
  useEffect(() => {
    useLearningStore.getState().hydrateFromServerPayload({
      state,
      activeProfileId,
      profile,
      profiles,
    });
  }, [activeProfileId, profile, profiles, state]);

  return null;
}
