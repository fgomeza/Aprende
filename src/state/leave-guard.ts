// A screen with progress to lose (a racha run, an exam half-done) sets a guard while it's on
// screen; the "Inicio" link (GuardedBack) then asks before leaving, and reload/close warns.
import { useEffect, useSyncExternalStore } from 'react';

export type LeaveGuard = { title: string; text: string; stay: string; leave: string };

let current: LeaveGuard | null = null;
const listeners = new Set<() => void>();

function setGuard(g: LeaveGuard | null) {
  current = g;
  for (const l of listeners) l();
}

function subscribe(l: () => void) {
  listeners.add(l);
  return () => {
    listeners.delete(l);
  };
}

const warn = (e: BeforeUnloadEvent) => {
  e.preventDefault();
};

/** Guards leaving while the calling component is mounted and `guard` is not null. */
export function useLeaveGuard(guard: LeaveGuard | null) {
  const title = guard?.title;
  const text = guard?.text;
  const stay = guard?.stay;
  const leave = guard?.leave;
  useEffect(() => {
    if (title === undefined || text === undefined || stay === undefined || leave === undefined) {
      return undefined;
    }
    setGuard({ title, text, stay, leave });
    window.addEventListener('beforeunload', warn);
    return () => {
      setGuard(null);
      window.removeEventListener('beforeunload', warn);
    };
  }, [title, text, stay, leave]);
}

/** The guard in place now, if any. */
export function useCurrentLeaveGuard(): LeaveGuard | null {
  return useSyncExternalStore(
    subscribe,
    () => current,
    () => null,
  );
}
