'use client';

import { create } from 'zustand';
import type { ContextualTopicMeta } from '@/components/layout/ContextualPanel';
import type { LabTelemetrySummary } from '@/types/interpreter';

interface LabSessionState {
  telemetry: LabTelemetrySummary | null;
  contextualPanelOpen: boolean;
  mobileNavOpen: boolean;
  mobileContextOpen: boolean;
  searchDialogOpen: boolean;
  workspaceBreadcrumb: string | null;
  workspaceActiveTopic: ContextualTopicMeta | null;
  setTelemetry: (telemetry: LabTelemetrySummary | null) => void;
  setContextualPanelOpen: (open: boolean) => void;
  toggleContextualPanel: () => void;
  setMobileNavOpen: (open: boolean) => void;
  setMobileContextOpen: (open: boolean) => void;
  setSearchDialogOpen: (open: boolean) => void;
  setWorkspaceMeta: (meta: {
    breadcrumb: string | null;
    activeTopic?: ContextualTopicMeta | null;
  }) => void;
}

export const useLabSessionStore = create<LabSessionState>((set) => ({
  telemetry: null,
  contextualPanelOpen: true,
  mobileNavOpen: false,
  mobileContextOpen: false,
  searchDialogOpen: false,
  workspaceBreadcrumb: null,
  workspaceActiveTopic: null,
  setTelemetry: (telemetry) => set({ telemetry }),
  setContextualPanelOpen: (contextualPanelOpen) => set({ contextualPanelOpen }),
  toggleContextualPanel: () =>
    set((state) => ({ contextualPanelOpen: !state.contextualPanelOpen })),
  setMobileNavOpen: (mobileNavOpen) => set({ mobileNavOpen }),
  setMobileContextOpen: (mobileContextOpen) => set({ mobileContextOpen }),
  setSearchDialogOpen: (searchDialogOpen) => set({ searchDialogOpen }),
  setWorkspaceMeta: ({ breadcrumb, activeTopic = null }) =>
    set({
      workspaceBreadcrumb: breadcrumb,
      workspaceActiveTopic: activeTopic,
    }),
}));
