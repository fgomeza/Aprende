'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { getTopic } from '@/content';
import { useStores } from '@/state/StoresContext';
import type { DoubtTarget } from './types';

/** Where to read a subtopic again: its micro-lesson, or its reading (Lecturas); none if it has neither. */
function readAgain(topicId: string, sub: string): { href: string; label: string } | null {
  const t = getTopic(topicId);
  const reading = t?.readings?.find((x) => x.sub === sub);
  if (reading) {
    return {
      href: `/${topicId}/lectura?lectura=${encodeURIComponent(reading.id)}`,
      label: '📖 Leer la lectura',
    };
  }
  if (!t?.lessons.some((l) => l.sub === sub)) return null;
  return { href: `/${topicId}/conocer?leccion=${encodeURIComponent(sub)}`, label: '📖 Leer la lección' };
}

// "🤔 No entendí": records which subtopic (and question) the child didn't understand, says
// "Anotado", and with `lesson` offers that subtopic's micro-lesson (or its reading).
export function DoubtButton({ doubt }: { doubt: DoubtTarget }) {
  const { history } = useStores();
  const router = useRouter();
  const [saved, setSaved] = useState(false);
  const sub = doubt.sub;
  const again = doubt.lesson && sub ? readAgain(doubt.topic, sub) : null;
  return (
    <div className="doubt-box">
      {saved ? (
        <>
          <p className="small" role="status">
            Anotado ✓. Lo vamos a repasar.
          </p>
          {again && (
            <button
              type="button"
              className="big plain"
              // `r` makes the URL new even when this page is already open, so it reopens.
              onClick={() => router.push(`${again.href}&r=${Date.now().toString(36)}`)}
            >
              {again.label}
            </button>
          )}
        </>
      ) : (
        <button
          type="button"
          className="doubt"
          onClick={() => {
            history.saveDoubt({ topic: doubt.topic, sub: doubt.sub, pid: doubt.pid });
            setSaved(true);
          }}
        >
          🤔 No entendí
        </button>
      )}
    </div>
  );
}
