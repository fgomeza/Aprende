'use client';

import type { ReactNode } from 'react';
import { SCREENS } from '@/content/activities';
import { useSubjectId } from '@/state/StoresContext';
import { Emoji } from '../ui/Emoji';
import { Tile } from '../ui/Tile';

export type HomeSubject = {
  id: string;
  label: string;
  emoji: string;
  topics: { id: string; title: string; emoji: string }[];
};

// The home screen below its heading: the subject switch (only with more than one subject), then
// `children` (Hoy), the current subject's topics, and Examen, Mis resultados and Mis palabras,
// which also follow the current subject. The choice is saved, so the app reopens on it.
export function HomeMenu({ subjects, children }: { subjects: HomeSubject[]; children?: ReactNode }) {
  const [id, setId] = useSubjectId();
  const current = subjects.find((s) => s.id === id) ?? subjects[0];
  if (!current) return null;
  return (
    <>
      {subjects.length > 1 && (
        <div className="pick subjects" role="group" aria-label="Materia">
          {subjects.map((s) => {
            const on = s.id === current.id;
            return (
              <button
                key={s.id}
                type="button"
                className="toggle"
                aria-pressed={on}
                onClick={() => setId(s.id)}
              >
                <Emoji>{s.emoji}</Emoji>
                <span>{s.label}</span>
                <span className="check" aria-hidden="true">
                  {on ? '✓' : ''}
                </span>
              </button>
            );
          })}
        </div>
      )}
      {children}
      <nav className="menu" aria-label={subjects.length > 1 ? `Temas de ${current.label}` : 'Temas'}>
        {current.topics.map((t) => (
          <Tile key={t.id} href={`/${t.id}`} emoji={t.emoji} text={t.title} />
        ))}
      </nav>
      <nav className="menu more" aria-label="Examen, resultados y palabras">
        {(['examen', 'resultados', 'palabras'] as const).map((s) => (
          <Tile key={s} href={`/${s}`} emoji={SCREENS[s].emoji} text={SCREENS[s].title} />
        ))}
      </nav>
    </>
  );
}
