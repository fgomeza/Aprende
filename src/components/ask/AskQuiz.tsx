'use client';

import { useState } from 'react';
import type { QuizItem } from '@/domain/quiz';
import { say } from '@/lib/speech';
import { Line } from '../ui/Line';
import { SpeakButton } from '../ui/SpeakButton';
import { AskRecall } from './AskRecall';
import { Feedback } from './Feedback';
import { ReadingPanel } from './ReadingPanel';
import type { AskProps } from './types';

type Props = AskProps & { item: QuizItem; readingClosed?: boolean; exam?: boolean };

// A Recordar question. Wording, distractors and order are picked when it mounts, so the
// parent must give each showing its own `key`.
// `readingClosed`: the reading's text starts collapsed (Lecturas, right after reading it).
// A Respuesta corta question (`item.recall`) is asked with no options, except in the exam.
export function AskQuiz({ exam, ...p }: Props) {
  if (p.item.recall && !exam) return <AskRecall {...p} />;
  return <AskChoices {...p} />;
}

function AskChoices({ item, onAnswer, onNext, nextLabel, doubt, readingClosed }: Omit<Props, 'exam'>) {
  const [shown] = useState(() => item.ask());
  const [picked, setPicked] = useState<string | null>(null);
  const [msg, setMsg] = useState<string | null>(null);

  function answer(id: string, text: string) {
    if (picked !== null) return;
    const right = id === shown.answer;
    const rightText = shown.choices.find((c) => c.id === shown.answer)?.text ?? '';
    const m = ((right ? '¡Muy bien! ' : 'Casi. ') + shown.why).trim();
    setPicked(id);
    setMsg(m);
    say(m);
    onAnswer?.({
      ok: right,
      pts: right ? 1 : 0,
      max: 1,
      q: shown.q,
      given: text,
      givenId: id,
      answer: rightText,
      why: shown.why,
    });
  }

  return (
    <>
      <Line as="h1" text={shown.q} focus speak={shown.say} />
      {shown.reading && <ReadingPanel reading={shown.reading} open={!readingClosed} />}
      <div className="choices">
        {shown.choices.map((c) => {
          const done = picked !== null;
          const isRight = done && c.id === shown.answer;
          const cls = ['choice', isRight && 'right', done && picked === c.id && !isRight && 'picked'];
          return (
            <div className="line" key={c.id}>
              <button
                type="button"
                className={cls.filter(Boolean).join(' ')}
                disabled={done}
                onClick={() => answer(c.id, c.text)}
              >
                <span>{c.text}</span>
                {isRight && '✅'}
              </button>
              {!shown.silent && <SpeakButton text={c.text} />}
            </div>
          );
        })}
      </div>
      <Feedback msg={msg} onNext={onNext} nextLabel={nextLabel} doubt={doubt} />
    </>
  );
}
