'use client';

import { Line } from '../ui/Line';
import { Tile } from '../ui/Tile';

// Lets the child pick one of several sets (Clasificar, Ordenar).
export function Chooser<S extends { id: string; title: string; emoji: string }>({
  title,
  sets,
  onPick,
}: {
  title: string;
  sets: S[];
  onPick: (s: S) => void;
}) {
  return (
    <>
      <Line as="h1" text={title} focus />
      <div className="menu">
        {sets.map((s) => (
          <Tile key={s.id} emoji={s.emoji} text={s.title} onClick={() => onPick(s)} />
        ))}
      </div>
    </>
  );
}
