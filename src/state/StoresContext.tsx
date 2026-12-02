'use client';

import { createContext, useContext, type ReactNode } from 'react';
import { getTopic } from '@/content';
import { browserStores, type Stores } from './stores';

const Ctx = createContext<Stores | null>(null);

/** Tests wrap components in this with in-memory stores; the app uses localStorage by default. */
export function StoresProvider({ stores, children }: { stores: Stores; children: ReactNode }) {
  return <Ctx value={stores}>{children}</Ctx>;
}

export function useStores(): Stores {
  return useContext(Ctx) ?? browserStores((id) => !!getTopic(id));
}
