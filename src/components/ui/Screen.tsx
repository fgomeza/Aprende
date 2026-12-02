import type { ReactNode } from 'react';

// One screen (old `section.screen`). `kind` keeps the old per-screen CSS class (home, topic, examen…).
export function Screen({ kind, children }: { kind: string; children: ReactNode }) {
  return <section className={`screen ${kind}`}>{children}</section>;
}
