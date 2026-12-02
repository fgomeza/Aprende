import type { ReactNode } from 'react';

// One screen (`section.screen`). `kind` adds its per-screen CSS class (home, topic, examen…).
export function Screen({ kind, children }: { kind: string; children: ReactNode }) {
  return <section className={`screen ${kind}`}>{children}</section>;
}
