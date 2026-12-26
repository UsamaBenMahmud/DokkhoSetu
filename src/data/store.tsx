import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import {
  clearUserDeltas,
  createEmptyDeltaState,
  loadUserDeltas,
  saveUserDeltas,
} from './storage';
import { SEED_GRADUATES, SEED_REQUIREMENTS } from '../domain/seed';
import type { Graduate, Requirement, UserDeltaState } from '../domain/types';

export interface AppContextValue {
  pathname: string;
  navigate: (to: string) => void;
  requirements: Requirement[];
  graduates: Graduate[];
  deltas: UserDeltaState;
  storageAvailable: boolean;
  recoveredFromCorrupt: boolean;
  storageWriteError: boolean;
  demoGuideOpen: boolean;
  demoGuideStep: number;
  openDemoGuide: (step?: number) => void;
  closeDemoGuide: () => void;
  setDemoGuideStep: (step: number) => void;
  addRequirement: (req: Omit<Requirement, 'id' | 'origin'>) => Requirement;
  deleteRequirement: (id: string) => void;
  restoreRequirement: (id: string) => void;
  addGraduate: (grad: Omit<Graduate, 'id' | 'origin'>) => Graduate;
  updateGraduate: (grad: Graduate) => void;
  deleteGraduate: (id: string) => void;
  resetAllDemoData: () => void;
}

const AppContext = createContext<AppContextValue | null>(null);

function normalizePathname(raw: string): string {
  const path = raw.split('?')[0].split('#')[0];
  if (!path || path === '/') return '/';
  return path.endsWith('/') ? path.slice(0, -1) : path;
}

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [pathname, setPathname] = useState<string>(() =>
    typeof window !== 'undefined' ? normalizePathname(window.location.pathname) : '/'
  );

  const initialLoad = useMemo(() => loadUserDeltas(), []);
  const [deltas, setDeltas] = useState<UserDeltaState>(initialLoad.state);
  const [storageAvailable, setStorageAvailable] = useState<boolean>(initialLoad.storageAvailable);
  const [recoveredFromCorrupt] = useState<boolean>(initialLoad.recoveredFromCorrupt);
  const [storageWriteError, setStorageWriteError] = useState<boolean>(false);

  const [demoGuideOpen, setDemoGuideOpen] = useState<boolean>(false);
  const [demoGuideStep, setDemoGuideStep] = useState<number>(0);

  useEffect(() => {
    const onPopState = () => {
      setPathname(normalizePathname(window.location.pathname));
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const navigate = useCallback((to: string) => {
    const clean = normalizePathname(to);
    if (typeof window !== 'undefined' && window.location.pathname !== clean) {
      window.history.pushState({}, '', clean);
    }
    setPathname(clean);
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'auto' });
    }
  }, []);

  const persistDelta = useCallback((next: UserDeltaState) => {
    setDeltas(next);
    const ok = saveUserDeltas(next);
    if (!ok) {
      setStorageWriteError(true);
      setStorageAvailable(false);
    } else {
      setStorageWriteError(false);
    }
  }, []);

  const requirements = useMemo<Requirement[]>(() => {
    const deleted = new Set(deltas.deletedRequirementIds);
    const base = SEED_REQUIREMENTS.filter((r) => !deleted.has(r.id));
    const user = deltas.addedRequirements.filter((r) => !deleted.has(r.id));
    return [...user, ...base];
  }, [deltas.addedRequirements, deltas.deletedRequirementIds]);

  const graduates = useMemo<Graduate[]>(() => {
    const deleted = new Set(deltas.deletedGraduateIds);
    const mergedSeed = SEED_GRADUATES.filter((g) => !deleted.has(g.id)).map((g) => {
      const edited = deltas.editedGraduates[g.id];
      return edited ? { ...edited, origin: 'edited' as const } : g;
    });
    const mergedUser = deltas.addedGraduates
      .filter((g) => !deleted.has(g.id))
      .map((g) => {
        const edited = deltas.editedGraduates[g.id];
        return edited ? { ...edited, origin: 'edited' as const } : g;
      });
    return [...mergedUser, ...mergedSeed];
  }, [deltas.addedGraduates, deltas.editedGraduates, deltas.deletedGraduateIds]);

  const addRequirement = useCallback(
    (input: Omit<Requirement, 'id' | 'origin'>): Requirement => {
      const created: Requirement = {
        ...input,
        id: `user-req-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
        origin: 'user',
      };
      const next: UserDeltaState = {
        ...deltas,
        addedRequirements: [created, ...deltas.addedRequirements],
      };
      persistDelta(next);
      return created;
    },
    [deltas, persistDelta]
  );

  const deleteRequirement = useCallback(
    (id: string) => {
      if (deltas.deletedRequirementIds.includes(id)) return;
      const next: UserDeltaState = {
        ...deltas,
        deletedRequirementIds: [...deltas.deletedRequirementIds, id],
      };
      persistDelta(next);
    },
    [deltas, persistDelta]
  );

  const restoreRequirement = useCallback(
    (id: string) => {
      const next: UserDeltaState = {
        ...deltas,
        deletedRequirementIds: deltas.deletedRequirementIds.filter((item) => item !== id),
      };
      persistDelta(next);
    },
    [deltas, persistDelta]
  );

  const addGraduate = useCallback(
    (input: Omit<Graduate, 'id' | 'origin'>): Graduate => {
      const existingCount = SEED_GRADUATES.length + deltas.addedGraduates.length + 1;
      const created: Graduate = {
        ...input,
        id: `U${String(existingCount).padStart(3, '0')}`,
        origin: 'user',
      };
      const next: UserDeltaState = {
        ...deltas,
        addedGraduates: [created, ...deltas.addedGraduates],
      };
      persistDelta(next);
      return created;
    },
    [deltas, persistDelta]
  );

  const updateGraduate = useCallback(
    (grad: Graduate) => {
      const next: UserDeltaState = {
        ...deltas,
        editedGraduates: {
          ...deltas.editedGraduates,
          [grad.id]: { ...grad, origin: 'edited' },
        },
      };
      persistDelta(next);
    },
    [deltas, persistDelta]
  );

  const deleteGraduate = useCallback(
    (id: string) => {
      if (deltas.deletedGraduateIds.includes(id)) return;
      const next: UserDeltaState = {
        ...deltas,
        deletedGraduateIds: [...deltas.deletedGraduateIds, id],
      };
      persistDelta(next);
    },
    [deltas, persistDelta]
  );

  const resetAllDemoData = useCallback(() => {
    clearUserDeltas();
    setDeltas(createEmptyDeltaState());
    setStorageWriteError(false);
  }, []);

  const openDemoGuide = useCallback((step = 0) => {
    setDemoGuideStep(step);
    setDemoGuideOpen(true);
  }, []);

  const closeDemoGuide = useCallback(() => {
    setDemoGuideOpen(false);
  }, []);

  const value: AppContextValue = {
    pathname,
    navigate,
    requirements,
    graduates,
    deltas,
    storageAvailable,
    recoveredFromCorrupt,
    storageWriteError,
    demoGuideOpen,
    demoGuideStep,
    openDemoGuide,
    closeDemoGuide,
    setDemoGuideStep,
    addRequirement,
    deleteRequirement,
    restoreRequirement,
    addGraduate,
    updateGraduate,
    deleteGraduate,
    resetAllDemoData,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
};

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) {
    throw new Error('useApp must be used inside AppProvider');
  }
  return ctx;
}
