'use client';

import { useEffect, useRef, useState } from 'react';
import type { OrderSet } from '@/content/types';
import { shuffle } from '@/domain/random';
import { say } from '@/lib/speech';
import { Line } from '../ui/Line';
import { SpeakButton } from '../ui/SpeakButton';
import { Feedback } from './Feedback';
import { ReadingPanel } from './ReadingPanel';
import type { AskProps } from './types';

// An Ordenar sequence: the steps appear shuffled and the child taps them in order. A wrong
// tap shows a hint and the child goes on. Points: 2 with no wrong taps, 1 with one, 0 with more.
// `reading`: the text the sequence comes from (a story), shown above the steps, open.
// `set.spell` (syllables): 🔊 reads that instruction, and the steps get no 🔊 (it would say the word).
export function AskOrder({
  set,
  reading,
  onAnswer,
  onNext,
  nextLabel,
  doubt,
}: AskProps & { set: OrderSet; reading?: { title: string; text: string[] } }) {
  const [steps] = useState(() => shuffle(set.steps.map((text, i) => ({ i, text }))));
  const [next, setNext] = useState(0);
  const [mistakes, setMistakes] = useState(0);
  const [wrong, setWrong] = useState<number | null>(null);
  const [msg, setMsg] = useState<string | null>(null);
  const [final, setFinal] = useState(false);
  const list = useRef<HTMLDivElement>(null);
  const done = next === steps.length;

  // After a right tap, focus moves to the steps still to place.
  useEffect(() => {
    if (next > 0 && !done) list.current?.querySelector<HTMLElement>('.choice')?.focus();
  }, [next, done]);

  function tap(s: { i: number; text: string }) {
    if (done) return;
    if (s.i !== next) {
      const m = next ? 'Casi. Eso va después. ¿Cuál sigue?' : 'Casi. Eso va después. ¿Cuál va primero?';
      setMistakes((n) => n + 1);
      setWrong(s.i);
      setMsg(m);
      say(m);
      return;
    }
    setWrong(null);
    const n = next + 1;
    setNext(n);
    if (n < steps.length) {
      setMsg('¡Bien!');
      return;
    }
    const pts = mistakes === 0 ? 2 : mistakes === 1 ? 1 : 0;
    const m = mistakes ? '¡Lo lograste! Este es el orden.' : '¡Perfecto! A la primera.';
    setMsg(m);
    setFinal(true);
    say(m);
    onAnswer?.({
      ok: mistakes === 0,
      mistakes,
      pts,
      max: 2,
      q: set.title,
      given: mistakes ? (mistakes === 1 ? 'Con 1 error' : `Con ${mistakes} errores`) : 'Todo en orden',
      answer: set.steps.join(' → '),
      why: '',
    });
  }

  return (
    <>
      <Line as="h1" text={set.title} focus speak={set.spell} />
      {reading && <ReadingPanel reading={reading} />}
      <ol className="steps">
        {set.steps.slice(0, next).map((t, i) => (
          <li key={i}>{t}</li>
        ))}
      </ol>
      {!done && <Line text={next ? '¿Qué sigue?' : 'Toca lo que va primero.'} />}
      <div className="choices" ref={list}>
        {steps
          .filter((s) => s.i >= next)
          .map((s) => (
            <div className="line" key={s.i}>
              <button
                type="button"
                className={wrong === s.i ? 'choice picked' : 'choice'}
                onClick={() => tap(s)}
              >
                <span>{s.text}</span>
              </button>
              {!set.spell && <SpeakButton text={s.text} />}
            </div>
          ))}
      </div>
      <Feedback
        msg={msg}
        onNext={final ? onNext : undefined}
        nextLabel={nextLabel}
        doubt={final ? doubt : undefined}
      />
    </>
  );
}
