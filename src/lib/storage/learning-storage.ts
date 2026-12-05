import { openDB, type IDBPDatabase } from 'idb';
import { LearningStateSchema, type LearningState } from '@/types/progress';

const DB_NAME = 'frontend-mastery-lab-db';
const DB_VERSION = 1;
const STORE_NAME = 'learning_state';
const STATE_KEY = 'user_progress_v1';
const FALLBACK_STORAGE_KEY = 'fml_user_progress_v1';

export function createDefaultLearningState(): LearningState {
  return LearningStateSchema.parse({});
}

interface MasteryLabDB {
  learning_state: {
    key: string;
    value: LearningState;
  };
}

let dbPromise: Promise<IDBPDatabase<MasteryLabDB>> | null = null;

function getDb(): Promise<IDBPDatabase<MasteryLabDB>> | null {
  if (typeof window === 'undefined' || typeof indexedDB === 'undefined') {
    return null;
  }
  if (!dbPromise) {
    dbPromise = openDB<MasteryLabDB>(DB_NAME, DB_VERSION, {
      upgrade(db) {
        if (!db.objectStoreNames.contains(STORE_NAME)) {
          db.createObjectStore(STORE_NAME);
        }
      },
    });
  }
  return dbPromise;
}

export async function loadLearningState(): Promise<LearningState> {
  if (typeof window === 'undefined') {
    return createDefaultLearningState();
  }

  try {
    const db = getDb();
    if (db) {
      const database = await db;
      const raw = await database.get(STORE_NAME, STATE_KEY);
      if (raw) {
        const parsed = LearningStateSchema.safeParse(raw);
        if (parsed.success) {
          return parsed.data;
        }
      }
    }
  } catch {
    // Fallback below if IndexedDB is blocked in private mode
  }

  try {
    const serialized = window.localStorage.getItem(FALLBACK_STORAGE_KEY);
    if (serialized) {
      const parsed = LearningStateSchema.safeParse(JSON.parse(serialized));
      if (parsed.success) {
        return parsed.data;
      }
    }
  } catch {
    // Ignore storage read failures
  }

  return createDefaultLearningState();
}

export async function saveLearningState(state: LearningState): Promise<void> {
  if (typeof window === 'undefined') {
    return;
  }

  const validated = LearningStateSchema.parse(state);

  try {
    const db = getDb();
    if (db) {
      const database = await db;
      await database.put(STORE_NAME, validated, STATE_KEY);
    }
  } catch {
    // Fallback to localStorage below
  }

  try {
    window.localStorage.setItem(FALLBACK_STORAGE_KEY, JSON.stringify(validated));
  } catch {
    // Ignore quota errors
  }
}

export async function resetLearningStorage(): Promise<LearningState> {
  const fresh = createDefaultLearningState();
  if (typeof window === 'undefined') {
    return fresh;
  }

  try {
    const db = getDb();
    if (db) {
      const database = await db;
      await database.delete(STORE_NAME, STATE_KEY);
    }
  } catch {
    // Ignore
  }

  try {
    window.localStorage.removeItem(FALLBACK_STORAGE_KEY);
  } catch {
    // Ignore
  }

  return fresh;
}
