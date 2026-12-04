'use client';

import { useState } from 'react';
import { subjectOf } from '@/content';
import type { CardTable, Lesson, Topic } from '@/content/types';
import { stopSpeech } from '@/lib/speech';
import { DoubtButton } from '../ask/DoubtButton';
import { Emoji } from './Emoji';
import { Line } from './Line';
import { SpeakButton } from './SpeakButton';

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
        {c.table && <CardTableView table={c.table} />}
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

/** What 🔊 reads for a table row: "Rojos: sandía (por dentro), manzana, fresa, tomate". */
export function rowText(row: string[]): string {
  const [first = '', ...rest] = row;
  return rest.length ? `${first}: ${rest.join('; ')}` : first;
}

// A card's table. Each row has its own 🔊. On narrow screens each row becomes a block whose cells
// are labeled with their header (CSS, from `data-label`), so it never scrolls sideways.
function CardTableView({ table }: { table: CardTable }) {
  return (
    <table className="tbl card-table">
      <thead>
        <tr>
          {table.head.map((h) => (
            <th key={h} scope="col">
              {h}
            </th>
          ))}
          <th className="speak-col">
            <span className="sr">Escuchar</span>
          </th>
        </tr>
      </thead>
      <tbody>
        {table.rows.map((r) => (
          <tr key={r.join('|')}>
            {r.map((cell, k) => (
              <td key={k} data-label={table.head[k]}>
                {cell}
              </td>
            ))}
            <td className="speak-col">
              <SpeakButton text={rowText(r)} />
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
