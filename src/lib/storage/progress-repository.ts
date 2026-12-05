import {
  loadLearningState,
  resetLearningStorage,
  saveLearningState,
} from '@/lib/storage/learning-storage';
import type { LearningState } from '@/types/progress';

/**
 * Storage boundary interface decoupling Zustand store from IndexedDB vs future remote APIs.
 */
export interface ProgressRepository {
  load(profileId?: string | null): Promise<LearningState>;
  save(state: LearningState, profileId?: string | null): Promise<void>;
  reset(profileId?: string | null): Promise<LearningState>;
}

export const indexedDbProgressRepository: ProgressRepository = {
  load: loadLearningState,
  save: saveLearningState,
  reset: resetLearningStorage,
};
