'use client';

import { useState } from 'react';
import type { MatchSet } from '@/content/types';
import { pairQuestion, type PairItem } from '@/domain/quiz';
import { shuffle } from '@/domain/random';
import { say } from '@/lib/speech';
import { Line } from '../ui/Line';
import { SpeakButton } from '../ui/SpeakButton';
import { Feedback } from './Feedback';
import type { AskProps } from './types';

// One pair of a Une con una línea set asked on its own (Mezclado, Examen, Repaso, Aprende y
// practica): "¿Qué hace el bombero?" with its right side and two others of the set, shuffled.
export function AskPair({
  set,
  item,
  onAnswer,
  onNext,
  nextLabel,
  doubt,
}: AskProps & { set: MatchSet; item: PairItem }) {
  const [q] = useState(() => pairQuestion(set, item));
  const [choices] = useState(() => {
    const others = shuffle(set.pairs.filter((p) => p[0] !== item.id)).slice(0, 2);
    return shuffle([[item.id, item.right] as const, ...others.map((p) => [p[0], p[2]] as const)]);
  });
  const [picked, setPicked] = useState<string | null>(null);
  const [msg, setMsg] = useState<string | null>(null);

  function answer(id: string, text: string) {
    if (picked !== null) return;
    const right = id === item.id;
    const m = `${right ? '¡Muy bien!' : 'Casi.'} ${item.left}: ${item.right}.`;
    setPicked(id);
    setMsg(m);
    say(m);
    onAnswer?.({
      ok: right,
      pts: right ? 1 : 0,
      max: 1,
      q,
      given: text,
      givenId: id,
      answer: item.right,
      why: '',
    });
  }

  return (
    <>
      <Line as="h1" text={q} focus />
      <div className="choices">
        {choices.map(([id, text]) => {
          const done = picked !== null;
          const isRight = done && id === item.id;
          const cls = ['choice', isRight && 'right', done && picked === id && !isRight && 'picked'];
          return (
            <div className="line" key={id}>
              <button
                type="button"
                className={cls.filter(Boolean).join(' ')}
                disabled={done}
                onClick={() => answer(id, text)}
              >
                <span>{text}</span>
                {isRight && '✅'}
              </button>
              <SpeakButton text={text} />
            </div>
          );
        })}
      </div>
      <Feedback msg={msg} onNext={onNext} nextLabel={nextLabel} doubt={doubt} />
    </>
  );
}
