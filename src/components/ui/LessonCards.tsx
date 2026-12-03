'use client';

import { useState } from 'react';
import { subjectOf } from '@/content';
import type { Lesson, Topic } from '@/content/types';
import { stopSpeech } from '@/lib/speech';
import { DoubtButton } from '../ask/DoubtButton';
import { Emoji } from './Emoji';
import { Line } from './Line';

// Lesson cards, one at a time, with Anterior and Siguiente (Conocer's lessons and "Leer todo",
// and the reading step of "Aprende y practica"). `source`: the material link on the last card.
export function LessonCards({
  topic,
  list,
  title,
  source,
  lastLabel,
  onDone,
}: {
  topic: Topic;
  list: Lesson[];
  title?: string;
  source?: string;
  lastLabel: string;
  onDone: () => void;
}) {
  const [i, setI] = useState(0);
  const c = list[i]!;
  const last = i === list.length - 1;
  const go = (n: number) => {
    stopSpeech();
    setI(n);
  };
  return (
    <div key={i} style={{ display: 'contents' }}>
      <p className="count">
        {title ? `${title} · ` : ''}
        {i + 1} de {list.length}
      </p>
      <Emoji>{c.emoji}</Emoji>
      <Line as="h1" text={c.title} focus />
      <div className="card lesson">
        {c.lines.map((l) => (
          <Line key={l} text={l} />
        ))}
      </div>
      {last && source && (
        <a
          className="source"
          href={`/${subjectOf(topic.id)?.source}#${source}`}
          target="_blank"
          rel="noopener"
        >
          📄 Ver esto en el material
        </a>
      )}
      <div className="row">
        <button type="button" className="big plain" disabled={i === 0} onClick={() => go(i - 1)}>
          ⬅ Anterior
        </button>
        <button type="button" className="big" onClick={() => (last ? onDone() : go(i + 1))}>
          {last ? lastLabel : 'Siguiente ➜'}
        </button>
      </div>
      {c.sub && <DoubtButton doubt={{ topic: topic.id, sub: c.sub, pid: '', lesson: false }} />}
    </div>
  );
}
