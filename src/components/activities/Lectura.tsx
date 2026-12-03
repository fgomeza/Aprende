'use client';

import { useState } from 'react';
import { subjectOf } from '@/content';
import type { Reading, Topic } from '@/content/types';
import { quizItems } from '@/domain/quiz';
import { stopSpeech } from '@/lib/speech';
import { AskQuiz } from '../ask/AskQuiz';
import { Chooser } from '../ask/Chooser';
import { PracticeRounds } from '../ask/PracticeRounds';
import { Emoji } from '../ui/Emoji';
import { Line } from '../ui/Line';

type View = { k: 'pick' } | { k: 'read'; r: Reading } | { k: 'answer'; r: Reading };

// Lecturas: pick a short text, read it (🔊 on every sentence), then answer its questions. The
// text stays one tap away above the answers ("Busca la respuesta en el texto"). The same
// questions show the text again wherever else they come up (Repaso, Examen, Mezclado).
// `open` (from ?lectura=<id>) opens that reading directly (Hoy, "No entendí").
export function Lectura({ topic, open }: { topic: Topic; open: string | null }) {
  const readings = topic.readings ?? [];
  const [view, setView] = useState<View>(() => {
    const r = readings.find((x) => x.id === open) ?? (readings.length === 1 ? readings[0] : undefined);
    return r ? { k: 'read', r } : { k: 'pick' };
  });
  const go = (v: View) => {
    stopSpeech();
    setView(v);
  };

  if (view.k === 'pick') {
    return <Chooser title="¿Qué quieres leer?" sets={readings} onPick={(r) => go({ k: 'read', r })} />;
  }

  const r = view.r;
  const next = readings[readings.indexOf(r) + 1];
  if (view.k === 'read') {
    const source = topic.subs?.find((s) => s.id === r.sub)?.source;
    return (
      <>
        <Emoji>{r.emoji}</Emoji>
        <Line as="h1" text={r.title} focus />
        <div className="card lesson">
          {r.text.map((l) => (
            <Line key={l} text={l} />
          ))}
        </div>
        {source && (
          <a
            className="source"
            href={`/${subjectOf(topic.id)?.source}#${source}`}
            target="_blank"
            rel="noopener"
          >
            📄 Ver esto en el material
          </a>
        )}
        <button type="button" className="big" onClick={() => go({ k: 'answer', r })}>
          Ya leí, ¡a responder! ➜
        </button>
        {readings.length > 1 && (
          <button type="button" className="big plain" onClick={() => go({ k: 'pick' })}>
            Elegir otra lectura
          </button>
        )}
      </>
    );
  }

  const ids = new Set(topic.quiz.filter((q) => q.reading === r.id).map((q) => `${topic.id}.${q.id}`));
  const items = quizItems(topic).filter((i) => ids.has(i.pid));
  return (
    <PracticeRounds
      key={r.id}
      items={items}
      size={items.length}
      show={(item, opts) => <AskQuiz item={item} readingClosed {...opts} />}
      doneTitle="¡Lectura terminada!"
      end={(first, size) => `Respondiste ${first} de ${size} a la primera.`}
      againLabel="Responder otra vez"
      extra={
        <>
          {next && (
            <button type="button" className="big plain" onClick={() => go({ k: 'read', r: next })}>
              Siguiente lectura: {next.title}
            </button>
          )}
          {readings.length > 1 && (
            <button type="button" className="big plain" onClick={() => go({ k: 'pick' })}>
              Elegir otra lectura
            </button>
          )}
        </>
      }
    />
  );
}
