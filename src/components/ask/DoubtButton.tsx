'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { useStores } from '@/state/StoresContext';
import type { DoubtTarget } from './types';

// "🤔 No entendí": records which subtopic (and question) the child didn't understand, says
// "Anotado", and with `lesson` offers that subtopic's micro-lesson.
export function DoubtButton({ doubt }: { doubt: DoubtTarget }) {
  const { history } = useStores();
  const router = useRouter();
  const [saved, setSaved] = useState(false);
  const sub = doubt.sub;
  return (
    <div className="doubt-box">
      {saved ? (
        <>
          <p className="small" role="status">
            Anotado ✓. Lo vamos a repasar.
          </p>
          {doubt.lesson && sub && (
            <button
              type="button"
              className="big plain"
              onClick={() =>
                // `r` makes the URL new even when this lesson is already open, so it reopens.
                router.push(
                  `/${doubt.topic}/conocer?leccion=${encodeURIComponent(sub)}&r=${Date.now().toString(36)}`,
                )
              }
            >
              📖 Leer la lección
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
