'use client';

import Link from 'next/link';
import type { Term } from '@/content/types';
import { useStores, useSubject } from '@/state/StoresContext';
import { SubjectTag } from '../ui/SubjectTag';
import { Emoji } from '../ui/Emoji';
import { Line } from '../ui/Line';

// "Mis palabras": the glossary words of the current subject the child has earned. A word unlocks the first time one of
// its questions is answered right (any day, practice or exam). Locked words are only counted,
// so the screen doesn't give answers away.
export function Palabras() {
  const { history } = useStores();
  const [subject] = useSubject();
  const right = new Set(
    history
      .events()
      .filter((e) => e[2] === 1)
      .map((e) => e[1]),
  );
  const rows = subject.topics.map((t) => {
    const unlocked: Term[] = [];
    let locked = 0;
    for (const w of t.terms ?? []) {
      if (w.quiz.some((q) => right.has(`${t.id}.${q}`))) unlocked.push(w);
      else locked++;
    }
    return { t, unlocked, locked };
  });
  const have = rows.reduce((n, r) => n + r.unlocked.length, 0);
  const total = rows.reduce((n, r) => n + r.unlocked.length + r.locked, 0);

  return (
    <>
      <Emoji>📒</Emoji>
      <Line as="h1" text="Mis palabras" focus />
      <SubjectTag />
      <Line text={`Tienes ${have} de ${total} palabras. Responde bien una pregunta para ganar su palabra.`} />
      {rows.map(({ t, unlocked, locked }) => (
        <div key={t.id} style={{ display: 'contents' }}>
          <Line as="h2" text={`${t.emoji} ${t.title} · ${unlocked.length} de ${unlocked.length + locked}`} />
          {unlocked.length > 0 && (
            <dl className="words">
              {unlocked.map((w) => (
                <div key={w.id} style={{ display: 'contents' }}>
                  <dt>
                    <Line as="span" text={w.word} />
                  </dt>
                  <dd>
                    <Line as="span" text={w.def + (w.alias ? ` ${w.alias}` : '')} />
                  </dd>
                </div>
              ))}
            </dl>
          )}
          {locked > 0 && (
            <p className="small locked">
              🔒 {locked === 1 ? 'Te falta 1 palabra.' : `Te faltan ${locked} palabras.`}{' '}
              <Link href={`/${t.id}`}>Practicar {t.title}</Link>
            </p>
          )}
        </div>
      ))}
    </>
  );
}
