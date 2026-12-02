'use client';

import { useReducer, useState, type ReactNode } from 'react';
import { index, pickRound, requeue, type QueueEntry } from '@/domain/quiz';
import { shuffle } from '@/domain/random';
import { focusFirstInside } from '@/lib/focus';
import { stopSpeech } from '@/lib/speech';
import { useStores } from '@/state/StoresContext';
import { Emoji } from '../ui/Emoji';
import { Line } from '../ui/Line';
import type { AskProps, AskResult } from './types';

type Opts = Required<Pick<AskProps, 'onAnswer' | 'onNext'>> & Pick<AskProps, 'doubt'>;

type Props<T, R> = {
  items: readonly T[];
  /** Renders one question. It must call onAnswer once and offer onNext. */
  show: (item: T, opts: Opts, data: R) => ReactNode;
  /** Per-round data, made when each round starts (Clasificar: shuffled groups, placed examples). */
  prepare?: () => R;
  /** Questions per round (6 by default, fewer if there aren't that many). */
  size?: number;
  end: (first: number, size: number) => string;
  doneTitle?: string;
  againLabel?: string;
  /** false: no "play again" (Repaso de hoy: its questions are no longer due). */
  again?: boolean;
  /** Class of the end screen's button row (default "row"). */
  rowClassName?: string;
  /** More buttons for the end screen's row ("Elegir otro", "Ver mi examen"). */
  extra?: ReactNode;
};

type Round<T, R> = {
  id: number;
  step: number;
  queue: QueueEntry<T>[];
  spare: T[];
  cur: QueueEntry<T> | null;
  /** Stars in the dots; catches up with `done` when moving to the next question. */
  shown: number;
  done: number;
  first: number;
  data: R;
};

type Action<T, R> =
  { type: 'answer'; ok: boolean } | { type: 'next' } | { type: 'restart'; round: Round<T, R> };

function reduce<T, R>(r: Round<T, R>, a: Action<T, R>): Round<T, R> {
  switch (a.type) {
    case 'restart':
      return a.round;
    case 'next': {
      const [cur = null, ...queue] = r.queue;
      return { ...r, cur, queue, step: r.step + 1, shown: r.done };
    }
    case 'answer': {
      const cur = r.cur;
      if (!cur) return r;
      const counts = cur.spacer ? 0 : 1;
      if (a.ok) {
        return { ...r, done: r.done + counts, first: r.first + (cur.retry ? 0 : counts) };
      }
      // A missed question comes back until right; an Ordenar sequence only once (the child already
      // finished it and saw the right order; repeating it more would just tire them).
      if (isOrder(cur.item) && cur.retry) return r;
      const queue = r.queue.slice();
      const spare = r.spare.slice();
      requeue(queue, { item: cur.item, retry: true, spacer: cur.spacer }, spare);
      return { ...r, queue, spare };
    }
  }
}

let rounds = 0;

function isOrder(item: unknown): boolean {
  return !!item && typeof item === 'object' && 'kind' in item && item.kind === 'order';
}

// Practice rounds shared by Recordar, Clasificar and "Practicar mis errores" (old Practice.rounds).
// Up to `size` items picked by pickRound; only the first answer to each is recorded; a miss
// comes back after at least two others (requeue) until answered right; stars count the round.
export function PracticeRounds<T extends { pid: string }, R = undefined>(p: Props<T, R>) {
  const { progress } = useStores();
  const SIZE = Math.min(p.size ?? 6, p.items.length);
  const [round, dispatch] = useReducer(reduce<T, R>, undefined, newRound);
  // pid → topic and subtopic, for each question's "No entendí".
  const [idx] = useState(index);

  function newRound(): Round<T, R> {
    const picked = pickRound(p.items, SIZE, progress);
    const [cur = null, ...queue] = picked.map((item) => ({ item, retry: false }));
    return {
      id: ++rounds,
      step: 0,
      queue,
      spare: shuffle(p.items.filter((i) => !picked.includes(i))),
      cur,
      shown: 0,
      done: 0,
      first: 0,
      data: p.prepare?.() as R,
    };
  }

  const cur = round.cur;
  if (!cur) {
    return (
      <>
        <Emoji>🎉</Emoji>
        <Line as="h1" text={p.doneTitle ?? '¡Terminaste!'} />
        <Line text={p.end(round.first, SIZE)} />
        <div className={p.rowClassName ?? 'row'} ref={focusFirstInside}>
          {p.again !== false && (
            <button
              type="button"
              className="big"
              onClick={() => dispatch({ type: 'restart', round: newRound() })}
            >
              {p.againLabel ?? 'Jugar otra vez'}
            </button>
          )}
          {p.extra}
        </div>
      </>
    );
  }

  const entry = idx.get(cur.item.pid);
  const opts: Opts = {
    onAnswer: (r: AskResult) => {
      // Only the first answer in a round is recorded; spacers are recorded but earn no stars.
      if (!cur.retry) progress.record(cur.item.pid, r.ok, 'p', r.givenId);
      dispatch({ type: 'answer', ok: r.ok });
    },
    onNext: () => {
      stopSpeech();
      dispatch({ type: 'next' });
    },
    doubt: entry && { topic: entry.topic, sub: entry.sub, pid: cur.item.pid, lesson: true },
  };

  return (
    <>
      <p className="dots" role="img" aria-label={`${round.shown} de ${SIZE} listas`}>
        {'⭐'.repeat(round.shown) + '⚪'.repeat(SIZE - round.shown)}
      </p>
      <div className="ask" key={`${round.id}-${round.step}`}>
        {p.show(cur.item, opts, round.data)}
      </div>
    </>
  );
}
