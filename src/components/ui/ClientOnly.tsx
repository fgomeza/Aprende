'use client';

import { useSyncExternalStore, type ReactNode } from 'react';

const subscribe = () => () => {};

// Renders children only in the browser. Activities shuffle and read localStorage on their first
// render, so rendering them on the server would never match what the browser shows.
export function ClientOnly({ children }: { children: ReactNode }) {
  const browser = useSyncExternalStore(
    subscribe,
    () => true,
    () => false,
  );
  return browser ? children : null;
}
