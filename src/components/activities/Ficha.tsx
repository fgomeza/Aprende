'use client';

import { useEffect, useRef, useState } from 'react';
import type { Topic } from '@/content/types';
import { quizItems, type QuizItem, type Shown } from '@/domain/quiz';
import { shuffle } from '@/domain/random';
import { focusFirstInside } from '@/lib/focus';
import { say, stopSpeech } from '@/lib/speech';
import { useStores } from '@/state/StoresContext';
import { DoubtButton } from '../ask/DoubtButton';
import { Emoji } from '../ui/Emoji';
import { Line } from '../ui/Line';
import { SpeakButton } from '../ui/SpeakButton';

type Row = { label: string; item: QuizItem; shown: Shown };
type Card = { food: string; sub: string | undefined; rows: Row[] };

/** The topic's fichas: each food with its rows (Color, Sabor, Tamaño), in a new random order. */
function cards(topic: Topic): Card[] {
  const items = quizItems(topic);
  const subOf = (id: string) => topic.subs?.find((s) => s.quiz.includes(id))?.id;
  const out = new Map<string, Card>();
  topic.quiz.forEach((q, k) => {
    if ('vf' in q || !q.ficha) return;
    const [food, label] = q.ficha;
    let c = out.get(food);
    if (!c) out.set(food, (c = { food, sub: subOf(q.id), rows: [] }));
    c.rows.push({ label, item: items[k]!, shown: items[k]!.ask() });
  });
  return shuffle([...out.values()]);
}

// Ficha del alimento, like the class chart "Alimento / Color / Sabor / Tamaño": a food and its
// three rows, each with its options, filled in any order. A row shows its answer once tapped;
// the first answer of each row is recorded. Then the full card, and "Otra ficha".
export function Ficha({ topic }: { topic: Topic }) {
  const { progress } = useStores();
  const [deck, setDeck] = useState(() => ({ list: cards(topic), i: 0 }));
  const [picked, setPicked] = useState<Record<string, string>>({});
  const [msg, setMsg] = useState<string | null>(null);
  const card = deck.list[deck.i]!;
  const done = card.rows.every((r) => picked[r.item.pid] !== undefined);
  const rowsRef = useRef<HTMLDivElement>(null);
  const answered = Object.keys(picked).length;

  // After a row is filled, focus moves to the next row's options.
  useEffect(() => {
    if (answered > 0 && !done) rowsRef.current?.querySelector<HTMLElement>('.choice')?.focus();
  }, [answered, done]);

  function pick(r: Row, id: string) {
    if (picked[r.item.pid] !== undefined) return;
    const ok = id === r.shown.answer;
    progress.record(r.item.pid, ok, 'p', id);
    const right = r.shown.choices.find((c) => c.id === r.shown.answer)?.text ?? '';
    const m = `${ok ? '¡Muy bien!' : 'Casi.'} ${r.label}: ${right}. ${ok ? '' : r.shown.why}`.trim();
    setPicked((p) => ({ ...p, [r.item.pid]: id }));
    setMsg(m);
    say(m);
  }

  function next() {
    stopSpeech();
    setPicked({});
    setMsg(null);
    setDeck((d) => (d.i + 1 < d.list.length ? { ...d, i: d.i + 1 } : { list: cards(topic), i: 0 }));
  }

  const rightText = (r: Row) => r.shown.choices.find((c) => c.id === r.shown.answer)?.text ?? '';
  const firstTry = card.rows.filter((r) => picked[r.item.pid] === r.shown.answer).length;

  return (
    <div className="ask" key={`${deck.i}-${card.food}`}>
      <p className="count">
        Ficha {deck.i + 1} de {deck.list.length}
      </p>
      <Line as="h1" text={card.food} focus />
      {!done && <Line text="Completa la ficha: color, sabor y tamaño." />}
      <div className="ficha" ref={rowsRef}>
        {card.rows.map((r) => {
          const p = picked[r.item.pid];
          return (
            <section className="card ficha-row" key={r.item.pid} aria-label={r.label}>
              <h2>{r.label}</h2>
              {p === undefined ? (
                <div className="choices">
                  {r.shown.choices.map((c) => (
                    <div className="line" key={c.id}>
                      <button type="button" className="choice" onClick={() => pick(r, c.id)}>
                        <span>{c.text}</span>
                      </button>
                      <SpeakButton text={c.text} />
                    </div>
                  ))}
                </div>
              ) : (
                <p className="ficha-answer">
                  {p === r.shown.answer ? `${rightText(r)} ✅` : `Era: ${rightText(r)}`}
                </p>
              )}
            </section>
          );
        })}
      </div>
      <div className="feedback" aria-live="polite">
        {msg !== null && <Line text={msg} />}
      </div>
      {done && (
        <>
          <Emoji>📋</Emoji>
          <Line
            text={`${card.food}: ${card.rows.map((r) => `${r.label.toLowerCase()} ${rightText(r)}`).join(', ')}.`}
          />
          <p className="small">
            Acertaste {firstTry} de {card.rows.length}.
          </p>
          <div className="row" ref={focusFirstInside}>
            <button type="button" className="big" onClick={next}>
              Otra ficha ➜
            </button>
          </div>
        </>
      )}
      <DoubtButton doubt={{ topic: topic.id, sub: card.sub, pid: '', lesson: true }} />
    </div>
  );
}
