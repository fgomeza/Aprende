'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { useMission, useSubject } from '@/state/StoresContext';
import { SubjectTag } from '../ui/SubjectTag';
import { Emoji } from '../ui/Emoji';
import { Line } from '../ui/Line';

// "Mi examen": the optional exam date and topics of the current subject (each subject has its
// own). Without them the app works as always.
export function Mision() {
  const router = useRouter();
  const [subject] = useSubject();
  const mission = useMission();
  const all = subject.topics;
  const [date, setDate] = useState(() => mission.get().date);
  const [chosen, setChosen] = useState(() => new Set(mission.get().topics));
  const n = all.filter((t) => chosen.has(t.id)).length;

  function toggle(id: string) {
    const next = new Set(chosen);
    if (next.has(id)) next.delete(id);
    else next.add(id);
    setChosen(next);
  }

  return (
    <>
      <Emoji>📅</Emoji>
      <Line as="h1" text="Mi examen" focus />
      <SubjectTag />
      <Line text='Es opcional. Con la fecha, "Hoy" te ayuda a llegar preparado.' />
      <label htmlFor="mision-fecha" className="label">
        ¿Cuándo es tu examen?
      </label>
      <input
        type="date"
        id="mision-fecha"
        className="date"
        value={date}
        onChange={(e) => setDate(e.target.value)}
      />
      <Line as="h2" text="¿Qué temas entran?" />
      <Line text="Si no eliges ninguno, cuentan todos." className="small" />
      <div className="pick">
        {all.map((t) => {
          const on = chosen.has(t.id);
          return (
            <button
              key={t.id}
              type="button"
              className="toggle"
              aria-pressed={on}
              onClick={() => toggle(t.id)}
            >
              <Emoji>{t.emoji}</Emoji>
              <span>{t.title}</span>
              <span className="check" aria-hidden="true">
                {on ? '✓' : ''}
              </span>
            </button>
          );
        })}
      </div>
      <p className="small" role="status">
        {n ? `${n}${n === 1 ? ' tema elegido.' : ' temas elegidos.'}` : 'Sin temas elegidos: cuentan todos.'}
      </p>
      <div className="row wrap">
        <button
          type="button"
          className="big"
          onClick={() => {
            mission.set({ date, topics: all.filter((t) => chosen.has(t.id)).map((t) => t.id) });
            router.push('/');
          }}
        >
          Guardar
        </button>
        <button
          type="button"
          className="big plain"
          onClick={() => {
            mission.clear();
            router.push('/');
          }}
        >
          Quitar fecha y temas
        </button>
      </div>
    </>
  );
}
