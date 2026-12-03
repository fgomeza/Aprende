'use client';

import { useState } from 'react';
import { subjectOf } from '@/content';
import { ACTIVITIES } from '@/content/activities';
import type { Lesson, Subtopic, Topic } from '@/content/types';
import { index, pool } from '@/domain/quiz';
import { mastery, sizes, status } from '@/domain/stats';
import { stopSpeech } from '@/lib/speech';
import { useStores } from '@/state/StoresContext';
import { DoubtButton } from '../ask/DoubtButton';
import { EntryQuestion } from '../ask/EntryQuestion';
import { PracticeRounds } from '../ask/PracticeRounds';
import { Emoji } from '../ui/Emoji';
import { Line } from '../ui/Line';
import { SpeakButton } from '../ui/SpeakButton';
import { StatusChip } from '../ui/StatusChip';
import { Tile } from '../ui/Tile';

type View =
  | { k: 'path' }
  | { k: 'lesson'; sub: Subtopic }
  | { k: 'practice'; sub: Subtopic }
  | { k: 'finished'; sub: Subtopic }
  | { k: 'all' }
  | { k: 'allEnd' };

// Conocer: a path of micro-lessons, one per subtopic. A lesson is that subtopic's few cards, a
// link to its section in the material, then a short practice round on just that idea.
// "Leer todo el tema" keeps the original reading of every card in order.
// `open` (from ?leccion=<sub>) opens that lesson directly ("Leer la lección", Hoy).
export function Conocer({ topic, open }: { topic: Topic; open?: string | null }) {
  const { history } = useStores();
  const subs = (topic.subs ?? []).filter((s) => topic.lessons.some((l) => l.sub === s.id));
  const start = open ? subs.find((s) => s.id === open) : undefined;
  const [view, setView] = useState<View>(start ? { k: 'lesson', sub: start } : { k: 'path' });
  const go = (v: View) => {
    stopSpeech();
    setView(v);
  };

  const entriesOf = (s: Subtopic) => pool(topic).filter((e) => e.sub === s.id);
  const nextOf = (s: Subtopic) => subs[subs.indexOf(s) + 1];
  const endButtons = (s: Subtopic) => {
    const n = nextOf(s);
    return (
      <>
        {n && (
          <button type="button" className="big" onClick={() => go({ k: 'lesson', sub: n })}>
            Siguiente lección: {n.name}
          </button>
        )}
        <button type="button" className="big plain" onClick={() => go({ k: 'path' })}>
          Ver lecciones
        </button>
      </>
    );
  };

  switch (view.k) {
    case 'path': {
      const idx = index();
      const m = mastery(history.events(), idx);
      const sz = sizes(idx);
      return (
        <>
          <Emoji>{topic.emoji}</Emoji>
          <Line as="h1" text="Lecciones" focus />
          <Line text="Una lección corta para cada idea. Al final, practicas." />
          <ol className="path">
            {subs.map((s, i) => (
              <li key={s.id}>
                <div className="line">
                  <button type="button" className="path-row" onClick={() => go({ k: 'lesson', sub: s })}>
                    <span className="path-num" aria-hidden="true">
                      {i + 1}
                    </span>
                    <span className="path-name">{s.name}</span>
                    <StatusChip status={status(m, topic.id, s.id, sz.get(`${topic.id}/${s.id}`))} />
                  </button>
                  <SpeakButton text={s.name} />
                </div>
              </li>
            ))}
          </ol>
          <button type="button" className="big plain" onClick={() => go({ k: 'all' })}>
            📚 Leer todo el tema
          </button>
        </>
      );
    }
    case 'lesson': {
      const s = view.sub;
      const hasPractice = entriesOf(s).length > 0;
      return (
        <Cards
          key={s.id}
          topic={topic}
          list={topic.lessons.filter((l) => l.sub === s.id)}
          title={s.name}
          source={s.source}
          lastLabel={hasPractice ? 'Practicar ➜' : 'Terminar ✔'}
          onDone={() => go(hasPractice ? { k: 'practice', sub: s } : { k: 'finished', sub: s })}
        />
      );
    }
    case 'practice': {
      const s = view.sub;
      const entries = entriesOf(s);
      return (
        <PracticeRounds
          key={s.id}
          items={entries}
          size={Math.min(4, entries.length)}
          show={(e, opts) => <EntryQuestion entry={e} {...opts} />}
          doneTitle={`¡Aprendiste: ${s.name}!`}
          againLabel="Practicar otra vez"
          rowClassName="row wrap"
          end={(first, size) => `Acertaste ${first} de ${size} a la primera.`}
          extra={endButtons(s)}
        />
      );
    }
    case 'finished':
      return (
        <>
          <Emoji>🎉</Emoji>
          <Line as="h1" text={`¡Leíste: ${view.sub.name}!`} focus />
          <div className="row wrap">{endButtons(view.sub)}</div>
        </>
      );
    case 'all':
      return (
        <Cards
          key="all"
          topic={topic}
          list={topic.lessons}
          lastLabel="Terminar ✔"
          onDone={() => go({ k: 'allEnd' })}
        />
      );
    case 'allEnd':
      return (
        <>
          <Emoji>🎉</Emoji>
          <Line as="h1" text="¡Muy bien! Ahora, a practicar." focus />
          <nav className="menu">
            {(['clasificar', 'ordenar', 'recordar'] as const)
              .filter((id) => ACTIVITIES[id].has(topic))
              .map((id) => (
                <Tile
                  key={id}
                  href={`/${topic.id}/${id}`}
                  emoji={ACTIVITIES[id].emoji}
                  text={ACTIVITIES[id].title}
                />
              ))}
          </nav>
          <button type="button" className="big plain" onClick={() => go({ k: 'path' })}>
            Ver lecciones
          </button>
        </>
      );
  }
}

// Lesson cards, one at a time, with Anterior and Siguiente (shared by lessons and "Leer todo").
function Cards({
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
