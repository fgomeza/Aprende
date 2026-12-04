'use client';

import { useState } from 'react';
import type { QuizItem } from '@/domain/quiz';
import { focusOnMount } from '@/lib/focus';
import { say } from '@/lib/speech';
import { Line } from '../ui/Line';
import { SpeakButton } from '../ui/SpeakButton';
import { Feedback } from './Feedback';
import { ReadingPanel } from './ReadingPanel';
import type { AskProps } from './types';

// "Piensa y revela": recall without options, for a question the child answered right before.
// Question → think or say it → "Ver respuesta" → right answer and why → the child says whether
// they knew it. That answer is recorded like any other. In Repaso de hoy (a known multiple choice,
// sometimes) and for Respuesta corta questions (`item.recall`, every accepted answer, in all
// practice). Never in the exam.
export function AskRecall({ item, onAnswer, onNext, nextLabel, doubt }: AskProps & { item: QuizItem }) {
  const [shown] = useState(() => item.ask());
  const right = item.recall ?? shown.choices.find((c) => c.id === shown.answer)?.text ?? '';
  const [revealed, setRevealed] = useState(false);
  const [knew, setKnew] = useState<boolean | null>(null);
  const [msg, setMsg] = useState<string | null>(null);

  function judge(k: boolean) {
    if (knew !== null) return;
    const m = k ? '¡Muy bien!' : 'Ahora ya lo sabes. Volverá pronto para repasar.';
    setKnew(k);
    setMsg(m);
    say(m);
    onAnswer?.({
      ok: k,
      pts: k ? 1 : 0,
      max: 1,
      q: shown.q,
      given: k ? 'Lo sabía' : 'No lo sabía',
      answer: right,
      why: shown.why,
    });
  }

  return (
    <>
      <p className="recall-tag">{item.recall ? 'Respuesta corta' : 'Piensa y revela'}</p>
      <Line as="h1" text={shown.q} focus speak={shown.say} />
      {shown.reading && <ReadingPanel reading={shown.reading} />}
      <Line text="Piénsalo o dilo en voz alta. Luego mira si acertaste." />
      <div className="choices">
        {!revealed ? (
          <button
            type="button"
            className="choice reveal"
            onClick={() => {
              setRevealed(true);
              say(right);
            }}
          >
            <span>👀 Ver respuesta</span>
          </button>
        ) : (
          <>
            <div className="card answer">
              <Line text={right} className="big-answer" />
              {shown.why && <Line text={shown.why} className="small" />}
            </div>
            <div className="line">
              <button
                type="button"
                className="choice"
                ref={focusOnMount}
                disabled={knew !== null}
                onClick={() => judge(true)}
              >
                <span>✓ Lo sabía</span>
              </button>
              <SpeakButton text="Lo sabía" />
            </div>
            <div className="line">
              <button type="button" className="choice" disabled={knew !== null} onClick={() => judge(false)}>
                <span>No lo sabía</span>
              </button>
              <SpeakButton text="No lo sabía" />
            </div>
          </>
        )}
      </div>
      <Feedback msg={msg} onNext={onNext} nextLabel={nextLabel} doubt={doubt} />
    </>
  );
}
