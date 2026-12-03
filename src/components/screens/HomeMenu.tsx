'use client';

import type { ReactNode } from 'react';
import { SCREENS } from '@/content/activities';
import { fmtDate } from '@/domain/dates';
import { index } from '@/domain/quiz';
import { subjectEvents, topicScores } from '@/domain/stats';
import { HOY_ENABLED } from '@/lib/features';
import { useStores, useSubjectId } from '@/state/StoresContext';
import { Emoji } from '../ui/Emoji';
import { Tile } from '../ui/Tile';
import { TopicRows } from '../ui/TopicRows';

const MORE = HOY_ENABLED
  ? (['examen', 'resultados', 'palabras'] as const)
  : (['examen', 'repaso', 'resultados', 'palabras'] as const);

export type HomeSubject = {
  id: string;
  label: string;
  emoji: string;
  topics: { id: string; title: string; emoji: string }[];
};

// The home screen below its heading: the subject switch (only with more than one subject), then
// `children` (Hoy), "Aprende y practica" with this subject's record, the current subject's topics (a list with stars and the
// expected exam grade over all answers, as in Mis resultados), and Examen, Mis resultados and Mis palabras,
// which also follow the current subject. While Hoy is off (HOY_ENABLED), Repaso de hoy is a tile there
// too, since Hoy is what links to it otherwise. The choice is saved, so the app reopens on it.
export function HomeMenu({ subjects, children }: { subjects: HomeSubject[]; children?: ReactNode }) {
  const [id, setId] = useSubjectId();
  const { history, racha } = useStores();
  const current = subjects.find((s) => s.id === id) ?? subjects[0];
  if (!current) return null;
  const idx = index();
  const mine = new Set(current.topics.map((t) => t.id));
  const scores = topicScores(subjectEvents(history.events(), idx, mine), idx, [...mine], history.today());
  const best = racha.best(current.id);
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
      <div className="racha-home">
        <Tile href="/racha" emoji={SCREENS.racha.emoji} text={SCREENS.racha.title} />
        <p className="small">
          {best ? `Tu récord: ${best.n} (${fmtDate(best.date)})` : 'Lee y responde. ¡Empieza tu racha!'}
        </p>
      </div>
      <TopicRows
        topics={current.topics}
        scores={scores}
        label={subjects.length > 1 ? `Temas de ${current.label}` : 'Temas'}
      />
      <nav
        className="menu more"
        aria-label={HOY_ENABLED ? 'Examen, resultados y palabras' : 'Examen, repaso, resultados y palabras'}
      >
        {MORE.map((s) => (
          <Tile key={s} href={`/${s}`} emoji={SCREENS[s].emoji} text={SCREENS[s].title} />
        ))}
      </nav>
    </>
  );
}
