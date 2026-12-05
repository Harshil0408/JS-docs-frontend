import { z } from 'zod';

const RealWorldProjectEntrySchema = z.object({
  projectId: z.string(),
  solved: z.boolean().default(false),
  lastCode: z.string().optional(),
  checkedExtensions: z.array(z.string()).default([]),
  solvedAt: z.string().nullable().default(null),
});

const RealWorldProgressStoreSchema = z.object({
  projects: z.record(z.string(), RealWorldProjectEntrySchema).default({}),
});

export type RealWorldProjectEntry = z.infer<typeof RealWorldProjectEntrySchema>;
export type RealWorldProgressStore = z.infer<typeof RealWorldProgressStoreSchema>;

const STORAGE_KEY = 'fml_real_world_progress_v1';

export function createEmptyRealWorldProgress(): RealWorldProgressStore {
  return { projects: {} };
}

export function loadRealWorldProgress(
  storageKey = STORAGE_KEY
): RealWorldProgressStore {
  if (typeof window === 'undefined') return createEmptyRealWorldProgress();
  try {
    const raw = window.localStorage.getItem(storageKey);
    if (!raw) return createEmptyRealWorldProgress();
    const parsed = RealWorldProgressStoreSchema.safeParse(JSON.parse(raw));
    if (!parsed.success) return createEmptyRealWorldProgress();
    return parsed.data;
  } catch {
    return createEmptyRealWorldProgress();
  }
}

export function saveRealWorldProgress(
  store: RealWorldProgressStore,
  storageKey = STORAGE_KEY
): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(storageKey, JSON.stringify(store));
  } catch {
    // Ignore storage quota errors
  }
}

export function recordRealWorldBuildAttempt(
  current: RealWorldProgressStore,
  projectId: string,
  solved: boolean,
  lastCode: string
): RealWorldProgressStore {
  const existing = current.projects[projectId] ?? {
    projectId,
    solved: false,
    checkedExtensions: [],
    solvedAt: null,
  };
  const nowIso = new Date().toISOString();
  return {
    projects: {
      ...current.projects,
      [projectId]: {
        ...existing,
        solved: existing.solved || solved,
        lastCode,
        solvedAt: existing.solvedAt ?? (solved ? nowIso : null),
      },
    },
  };
}

export function toggleRealWorldExtensionTask(
  current: RealWorldProgressStore,
  projectId: string,
  taskLabel: string
): RealWorldProgressStore {
  const existing = current.projects[projectId] ?? {
    projectId,
    solved: false,
    checkedExtensions: [],
    solvedAt: null,
  };
  const has = existing.checkedExtensions.includes(taskLabel);
  const nextChecked = has
    ? existing.checkedExtensions.filter((t) => t !== taskLabel)
    : [...existing.checkedExtensions, taskLabel];

  return {
    projects: {
      ...current.projects,
      [projectId]: {
        ...existing,
        checkedExtensions: nextChecked,
      },
    },
  };
}
