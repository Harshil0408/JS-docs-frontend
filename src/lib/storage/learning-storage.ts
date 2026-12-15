import { openDB, type IDBPDatabase } from 'idb';
import {
  AnyLearningStateSchema,
  migrateLearningStateToV2,
  type LearningState,
} from '@/types/progress';

const DB_NAME = 'frontend-mastery-lab-db';
const STORE_NAME = 'learning_state';
const DEFAULT_STORAGE_KEY = 'user_progress_v1';
const LS_PREFIX = 'fml_';
const LEGACY_PRACTICE_KEY = 'fml_practice_history_v1';
const LEGACY_REALWORLD_KEY = 'fml_real_world_progress_v1';

export function getProfileStorageKey(profileId?: string | null): string {
  if (!profileId || profileId === 'guest') {
    return DEFAULT_STORAGE_KEY;
  }
  return `user_progress_${profileId}`;
}

export function createDefaultLearningState(): LearningState {
  return {
    version: 2,
    topicProgress: {},
    challengeAttempts: {},
    activeDays: [],
    lastVisitedTopicId: null,
    preferences: {
      fontSize: 13,
      showLineNumbers: true,
      autoPlaySpeedMs: 700,
      winterEffects: true,
    },
    practiceSessions: [],
    questionHistory: {},
    revisionSchedule: {},
    realWorldProgress: {},
    mistakesLog: [],
    savedSnippets: [],
    questionReviewQueue: {},
    dailyPuzzleHistory: {},
    feedStats: {
      totalAnswered: 0,
      totalCorrect: 0,
      bestCombo: 0,
      bestBlitzScore: 0,
      lastPlayedAt: null,
    },
    solvedBugIds: [],
  };
}

let dbPromise: Promise<IDBPDatabase> | null = null;

function getDb(): Promise<IDBPDatabase> | null {
  if (typeof window === 'undefined' || !('indexedDB' in window)) {
    return null;
  }
  if (!dbPromise) {
    dbPromise = openDB(DB_NAME, 1, {
      upgrade(db) {
        if (!db.objectStoreNames.contains(STORE_NAME)) {
          db.createObjectStore(STORE_NAME);
        }
      },
    });
  }
  return dbPromise;
}

function mergeLegacySideStores(state: LearningState): LearningState {
  if (typeof window === 'undefined') return state;
  let merged = state;

  try {
    if (
      merged.practiceSessions.length === 0 &&
      Object.keys(merged.questionHistory).length === 0
    ) {
      const legacyPractice = window.localStorage.getItem(LEGACY_PRACTICE_KEY);
      if (legacyPractice) {
        const parsed = JSON.parse(legacyPractice) as {
          sessions?: LearningState['practiceSessions'];
          questionHistory?: LearningState['questionHistory'];
        };
        merged = {
          ...merged,
          practiceSessions: parsed.sessions ?? [],
          questionHistory: parsed.questionHistory ?? {},
        };
      }
    }

    if (Object.keys(merged.realWorldProgress).length === 0) {
      const legacyRw = window.localStorage.getItem(LEGACY_REALWORLD_KEY);
      if (legacyRw) {
        const parsed = JSON.parse(legacyRw) as {
          projects?: LearningState['realWorldProgress'];
        };
        merged = {
          ...merged,
          realWorldProgress: parsed.projects ?? {},
        };
      }
    }
  } catch {
    // Ignore malformed legacy local storage safely
  }

  return merged;
}

function normalizeAndMigrateRaw(raw: unknown): LearningState | null {
  const parsed = AnyLearningStateSchema.safeParse(raw);
  if (!parsed.success) return null;
  return mergeLegacySideStores(migrateLearningStateToV2(parsed.data));
}

export async function loadLearningState(
  profileId?: string | null
): Promise<LearningState> {
  const storageKey = getProfileStorageKey(profileId);

  try {
    const db = getDb();
    if (db) {
      const database = await db;
      const raw = await database.get(STORE_NAME, storageKey);
      const migrated = normalizeAndMigrateRaw(raw);
      if (migrated) {
        if ((raw as { version?: number } | undefined)?.version === 1) {
          await database.put(STORE_NAME, migrated, storageKey);
        }
        return migrated;
      }
    }
  } catch {
    // Fall back to localStorage below
  }

  if (typeof window !== 'undefined') {
    try {
      const lsRaw = window.localStorage.getItem(`${LS_PREFIX}${storageKey}`);
      if (lsRaw) {
        const migrated = normalizeAndMigrateRaw(JSON.parse(lsRaw));
        if (migrated) return migrated;
      }
    } catch {
      // Ignore corrupt localStorage fallback
    }
  }

  return mergeLegacySideStores(createDefaultLearningState());
}

export async function saveLearningState(
  state: LearningState,
  profileId?: string | null
): Promise<void> {
  const storageKey = getProfileStorageKey(profileId);

  try {
    const db = getDb();
    if (db) {
      const database = await db;
      await database.put(STORE_NAME, state, storageKey);
    }
  } catch {
    // Keep fallback write
  }

  if (typeof window !== 'undefined') {
    try {
      window.localStorage.setItem(
        `${LS_PREFIX}${storageKey}`,
        JSON.stringify(state)
      );
    } catch {
      // Ignore quota errors in private mode
    }
  }
}

export async function resetLearningStorage(
  profileId?: string | null
): Promise<LearningState> {
  const fresh = createDefaultLearningState();
  const storageKey = getProfileStorageKey(profileId);

  try {
    const db = getDb();
    if (db) {
      const database = await db;
      await database.put(STORE_NAME, fresh, storageKey);
    }
  } catch {
    // Ignore IDB failure
  }

  if (typeof window !== 'undefined') {
    try {
      window.localStorage.setItem(
        `${LS_PREFIX}${storageKey}`,
        JSON.stringify(fresh)
      );
      if (!profileId || profileId === 'guest') {
        window.localStorage.removeItem(LEGACY_PRACTICE_KEY);
        window.localStorage.removeItem(LEGACY_REALWORLD_KEY);
      }
    } catch {
      // Ignore storage errors
    }
  }

  return fresh;
}
