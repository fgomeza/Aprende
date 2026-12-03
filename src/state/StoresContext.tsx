'use client';

import { createContext, useCallback, useContext, useSyncExternalStore, type ReactNode } from 'react';
import { getSubject, subjects, topicsOf, type SubjectInfo } from '@/content';
import { HOY_ENABLED } from '@/lib/features';
import { browserStores, type Catalog, type MissionStore, type Stores } from './stores';

const Ctx = createContext<Stores | null>(null);

/** Every subject and its topics, as the stores need them. */
export const CATALOG: Catalog = {
  subjects: subjects().map((s) => s.id),
  topicsOf: (id) => topicsOf(id).map((t) => t.id),
};

/** Tests wrap components in this with in-memory stores; the app uses localStorage by default. */
export function StoresProvider({ stores, children }: { stores: Stores; children: ReactNode }) {
  return <Ctx value={stores}>{children}</Ctx>;
}

export function useStores(): Stores {
  return useContext(Ctx) ?? browserStores(CATALOG);
}

/**
 * The subject being studied and a setter that saves it. Screens re-render when it changes. The
 * server (and the first browser render) see the first subject; screens that depend on it are
 * client-only anyway.
 */
export function useSubject(): [SubjectInfo, (id: string) => void] {
  const [id, set] = useSubjectId();
  return [getSubject(id) ?? subjects()[0]!, set];
}

/** The current subject's id as the stores hold it (for screens that get their subjects as props). */
export function useSubjectId(): [string, (id: string) => void] {
  const { subject } = useStores();
  const id = useSyncExternalStore(subject.subscribe, subject.get, () => CATALOG.subjects[0]!);
  const set = useCallback((next: string) => void subject.set(next), [subject]);
  return [id, set];
}

/** Stands in for the exam goal while HOY_ENABLED is off: no date, no topics, nothing saved. */
const NO_MISSION: MissionStore = {
  get: () => ({ date: '', topics: [] }),
  set: () => ({ date: '', topics: [] }),
  clear: () => {},
  daysLeft: () => null,
  topics: (all) => all,
};

/** The current subject's exam goal ("Mi examen"); empty while HOY_ENABLED is off (saved data is kept). */
export function useMission(): MissionStore {
  const stores = useStores();
  const [s] = useSubject();
  return HOY_ENABLED ? stores.missions(s.id) : NO_MISSION;
}
