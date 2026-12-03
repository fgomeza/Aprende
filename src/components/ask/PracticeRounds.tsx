'use client';

import { useReducer, useState, type ReactNode } from 'react';
import { groupBy, index, pickRound, requeue, type QueueEntry } from '@/domain/quiz';
import { unitKey, type Unit } from '@/domain/racha';
import { shuffle } from '@/domain/random';
import { focusFirstInside } from '@/lib/focus';
import { stopSpeech } from '@/lib/speech';
import { useStores } from '@/state/StoresContext';
import { Emoji } from '../ui/Emoji';
import { Line } from '../ui/Line';
import type { AskProps, AskResult } from './types';
import { BackToMaterial, UnitMaterial } from './UnitMaterial';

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
  /**
   * What to read before an item ("Practicar mis errores"). Then the round goes subtopic by subtopic:
   * its material, then its questions; a retry shows its material again first. Until a question is
   * answered, "Volver a leer" goes back to the material, which then returns to that question.
   */
  material?: (item: T) => Unit | null;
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
  /** With `material`: reading it, or on the question. */
  phase: 'read' | 'ask';
  answered: boolean;
};

type Action<T, R> =
  | { type: 'answer'; ok: boolean }
  | { type: 'next'; read: (q: QueueEntry<T>, prev: QueueEntry<T>) => boolean }
  | { type: 'restart'; round: Round<T, R> }
  | { type: 'read' }
  | { type: 'ask' };

function reduce<T, R>(r: Round<T, R>, a: Action<T, R>): Round<T, R> {
  switch (a.type) {
    case 'restart':
      return a.round;
    case 'next': {
      const [cur = null, ...queue] = r.queue;
      const phase = cur && r.cur && a.read(cur, r.cur) ? 'read' : 'ask';
      return { ...r, cur, queue, step: r.step + 1, shown: r.done, phase, answered: false };
    }
    case 'read':
      return r.answered ? r : { ...r, phase: 'read', step: r.step + 1 };
    case 'ask':
      return { ...r, phase: 'ask', step: r.step + 1 };
    case 'answer': {
      const cur = r.cur;
      if (!cur) return r;
      const counts = cur.spacer ? 0 : 1;
      if (a.ok) {
        return { ...r, answered: true, done: r.done + counts, first: r.first + (cur.retry ? 0 : counts) };
      }
      // A missed question comes back until right; an Ordenar sequence only once (the child already
      // finished it and saw the right order; repeating it more would just tire them).
      if (isOrder(cur.item) && cur.retry) return { ...r, answered: true };
      const queue = r.queue.slice();
      const spare = r.spare.slice();
      requeue(queue, { item: cur.item, retry: true, spacer: cur.spacer }, spare);
      return { ...r, answered: true, queue, spare };
    }
  }
}

let rounds = 0;

function isOrder(item: unknown): boolean {
  return !!item && typeof item === 'object' && 'kind' in item && item.kind === 'order';
}

// Practice rounds shared by Recordar, Clasificar and "Practicar mis errores" (with `material`).
// Up to `size` items picked by pickRound; only the first answer to each is recorded; a miss
// comes back after at least two others (requeue) until answered right; stars count the round.
export function PracticeRounds<T extends { pid: string }, R = undefined>(p: Props<T, R>) {
  const { progress } = useStores();
  const SIZE = Math.min(p.size ?? 6, p.items.length);
  const unitOfItem = (item: T) => p.material?.(item) ?? null;
  const keyOf = (item: T) => {
    const u = unitOfItem(item);
    return u ? unitKey(u) : '';
  };
  // A question needs its material first when it has some and it is a retry or from another subtopic.
  const needsRead = (q: QueueEntry<T>, prev: QueueEntry<T>) =>
    !!unitOfItem(q.item) && (q.retry || keyOf(q.item) !== keyOf(prev.item));

  const [round, dispatch] = useReducer(reduce<T, R>, undefined, newRound);
  // pid → topic and subtopic, for each question's "No entendí".
  const [idx] = useState(index);

  function newRound(): Round<T, R> {
    let picked = pickRound(p.items, SIZE, progress);
    if (p.material) picked = groupBy(picked, keyOf);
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
      phase: cur && unitOfItem(cur.item) ? 'read' : 'ask',
      answered: false,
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
      dispatch({ type: 'next', read: needsRead });
    },
    // With material on hand, "No entendí" doesn't offer to leave for the lesson.
    doubt: entry && { topic: entry.topic, sub: entry.sub, pid: cur.item.pid, lesson: !p.material },
  };
  const unit = unitOfItem(cur.item);
  const go = (type: 'read' | 'ask') => {
    stopSpeech();
    dispatch({ type });
  };

  return (
    <>
      <p className="dots" role="img" aria-label={`${round.shown} de ${SIZE} listas`}>
        {'⭐'.repeat(round.shown) + '⚪'.repeat(SIZE - round.shown)}
      </p>
      <div className="ask" key={`${round.id}-${round.step}`}>
        {round.phase === 'read' && unit ? (
          <UnitMaterial unit={unit} onDone={() => go('ask')} />
        ) : (
          <>
            {p.show(cur.item, opts, round.data)}
            {unit && !round.answered && <BackToMaterial onClick={() => go('read')} />}
          </>
        )}
      </div>
    </>
  );
}
