'use client';

import { Line } from '../ui/Line';

// The text a reading question is about, above the question. Open by default, so Repaso, Examen
// and Mezclado always have it; Lecturas closes it, since the child has just read it.
export function ReadingPanel({
  reading,
  open = true,
}: {
  reading: { title: string; text: string[] };
  open?: boolean;
}) {
  return (
    <details className="reading-panel" open={open}>
      <summary>📖 Lectura: {reading.title}</summary>
      <div className="card lesson">
        {reading.text.map((l) => (
          <Line key={l} text={l} />
        ))}
      </div>
    </details>
  );
}
