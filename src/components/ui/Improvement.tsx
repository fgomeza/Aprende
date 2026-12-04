'use client';

import Link from 'next/link';
import { useState } from 'react';
import type { PoolEntry } from '@/domain/quiz';
import { defaultPeriod, grade, improvement, pct, PERIODS, periodStart, type Period } from '@/domain/stats';
import type { AnswerEvent } from '@/domain/types';
import { Emoji } from './Emoji';
import { Line } from './Line';
import { SpeakButton } from './SpeakButton';
import type { TopicRow } from './TopicRows';

// "¿Cuánto mejoré?" (Mis resultados): pick a period, see each topic practiced in it with its topic
// score when the period started and now. Opens on "Hoy", or the first longer period with answers.
// `events`: the subject's answers; `now`: epoch seconds.
export function Improvement({
  topics,
  events,
  index,
  now,
}: {
  topics: TopicRow[];
  events: AnswerEvent[];
  index: ReadonlyMap<string, PoolEntry>;
  now: number;
}) {
  const ids = topics.map((t) => t.id);
  // Picked once, on opening; then the child's choice stays.
  const [period, setPeriod] = useState<Period>(() => defaultPeriod(events, index, ids, now));
  const r = improvement(events, index, ids, periodStart(period, now));
  const ups = r.topics.filter((t) => t.now > t.before).length;
  const n = r.answers.total;
  return (
    <div className="improve">
      <div className="periods" role="group" aria-label="¿Desde cuándo?">
        {PERIODS.map(([id, name]) => (
          <button
            key={id}
            type="button"
            className="period"
            aria-pressed={id === period}
            onClick={() => setPeriod(id)}
          >
            {id === period ? `✓ ${name}` : name}
          </button>
        ))}
      </div>
      {!n ? (
        <Line text="No practicaste en este tiempo." />
      ) : (
        <>
          <Line
            text={`En este tiempo: ${n} ${n === 1 ? 'respuesta' : 'respuestas'}, ${pct(r.answers)} % bien.${
              ups ? ` ¡Subiste en ${ups} ${ups === 1 ? 'tema' : 'temas'}!` : ''
            }`}
          />
          <nav className="how" aria-label="Cómo cambió cada tema">
            {r.topics.map((c) => {
              const t = topics.find((x) => x.id === c.id)!;
              const d = c.now - c.before;
              const g = grade(c.now);
              const low = Math.min(c.before, c.now);
              return (
                <div className="line" key={c.id}>
                  <Link className="how-row gain-row" href={`/${c.id}`}>
                    <Emoji>{t.emoji}</Emoji>
                    <span className="how-title">{t.title}</span>
                    <span className={`gain ${d > 0 ? 'up' : d < 0 ? 'down' : 'same'}`}>
                      {d > 0 ? `▲ +${d}` : d < 0 ? `▼ −${-d}` : '= igual'}
                    </span>
                    <span className="gain-line">
                      <span className="gain-bar" aria-hidden="true">
                        <span className="was" style={{ width: `${low}%` }} />
                        {d !== 0 && (
                          <span
                            className={d > 0 ? 'up' : 'down'}
                            style={{ left: `${low}%`, width: `${Math.abs(d)}%` }}
                          />
                        )}
                      </span>
                      <span className="gain-pct">
                        {c.before} % → <span className={g ? `how-pct ${g}` : 'how-pct'}>{c.now} %</span>
                      </span>
                    </span>
                  </Link>
                  <SpeakButton text={`${t.title}: de ${c.before} a ${c.now} por ciento.`} />
                </div>
              );
            })}
          </nav>
        </>
      )}
    </div>
  );
}
