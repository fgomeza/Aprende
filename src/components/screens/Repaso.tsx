'use client';

import Link from 'next/link';
import { useState } from 'react';
import { dueList } from '@/domain/hoy';
import { index, type PoolEntry } from '@/domain/quiz';
import { useMission, useStores, useSubject } from '@/state/StoresContext';
import { AskRecall } from '../ask/AskRecall';
import { EntryQuestion } from '../ask/EntryQuestion';
import { PracticeRounds } from '../ask/PracticeRounds';
import type { AskProps } from '../ask/types';
import { Emoji } from '../ui/Emoji';
import { Line } from '../ui/Line';

const REVIEW_SIZE = 10;

// "Repaso de hoy": up to 10 questions of the current subject due today (the exam's topics first), mixed, with the usual
// round rules and no "play again" (they're no longer due). Some come as "Piensa y revela".
export function Repaso() {
  const { history, review } = useStores();
  const [subject] = useSubject();
  const mission = useMission();
  const [list] = useState(() => {
    const idx = index();
    const topics = subject.topics.map((t) => t.id);
    return dueList(history.today(), idx, review.due, mission.get().topics, topics)
      .slice(0, REVIEW_SIZE)
      .map((p) => idx.get(p)!);
  });

  if (!list.length) {
    return (
      <>
        <Emoji>🌙</Emoji>
        <Line as="h1" text="Nada para repasar hoy" focus />
        <Line text="¡Vuelve mañana! Mientras, puedes aprender algo nuevo." />
        <Link className="big" href="/">
          Volver al inicio
        </Link>
      </>
    );
  }
  return (
    <PracticeRounds
      items={list}
      size={list.length}
      again={false}
      show={(e, opts) => <ReviewQuestion entry={e} {...opts} />}
      doneTitle="¡Repaso listo!"
      end={(first, size) => `Recordaste ${first} de ${size} a la primera.`}
      extra={
        <Link className="big" href="/">
          Volver al inicio
        </Link>
      }
    />
  );
}

// A multiple-choice question answered right before (box 2+) sometimes (1 in 3) comes as recall,
// without options. Decided once per showing.
function ReviewQuestion({ entry, ...opts }: AskProps & { entry: PoolEntry }) {
  const { review } = useStores();
  const [recall] = useState(
    () =>
      entry.kind === 'quiz' &&
      !('vf' in entry.q) &&
      !entry.q.cat &&
      review.box(entry.pid) >= 2 &&
      Math.random() < 1 / 3,
  );
  if (recall && entry.kind === 'quiz') return <AskRecall item={entry.item} {...opts} />;
  return <EntryQuestion entry={entry} {...opts} />;
}
