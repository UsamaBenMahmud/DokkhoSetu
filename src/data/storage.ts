import { parseStoredDeltaSafe } from '../domain/testSuite';
import type { UserDeltaState } from '../domain/types';

export const STORAGE_KEY = 'dokkhosetu_user_deltas_v1';

export function createEmptyDeltaState(): UserDeltaState {
  return {
    version: 1,
    addedRequirements: [],
    deletedRequirementIds: [],
    addedGraduates: [],
    editedGraduates: {},
    deletedGraduateIds: [],
  };
}

export interface StorageLoadResult {
  state: UserDeltaState;
  storageAvailable: boolean;
  recoveredFromCorrupt: boolean;
}

export function loadUserDeltas(): StorageLoadResult {
  try {
    if (typeof window === 'undefined' || !window.localStorage) {
      return {
        state: createEmptyDeltaState(),
        storageAvailable: false,
        recoveredFromCorrupt: false,
      };
    }
    const testKey = '__dokkhosetu_test__';
    window.localStorage.setItem(testKey, '1');
    window.localStorage.removeItem(testKey);

    const raw = window.localStorage.getItem(STORAGE_KEY);
    const { state, corruptFallback } = parseStoredDeltaSafe(raw);
    return {
      state,
      storageAvailable: true,
      recoveredFromCorrupt: corruptFallback,
    };
  } catch {
    return {
      state: createEmptyDeltaState(),
      storageAvailable: false,
      recoveredFromCorrupt: false,
    };
  }
}

export function saveUserDeltas(state: UserDeltaState): boolean {
  try {
    if (typeof window === 'undefined' || !window.localStorage) {
      return false;
    }
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    return true;
  } catch {
    return false;
  }
}

export function clearUserDeltas(): boolean {
  try {
    if (typeof window === 'undefined' || !window.localStorage) {
      return false;
    }
    window.localStorage.removeItem(STORAGE_KEY);
    return true;
  } catch {
    return false;
  }
}
