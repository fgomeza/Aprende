'use client';

import { useState } from 'react';
import type { MatchSet, Topic } from '@/content/types';
import { matchItems, pickRound, type PairItem } from '@/domain/quiz';
import { shuffle } from '@/domain/random';
import { focusFirstInside } from '@/lib/focus';
import { say, stopSpeech } from '@/lib/speech';
import { useStores } from '@/state/StoresContext';
import { Chooser } from '../ask/Chooser';
import { DoubtButton } from '../ask/DoubtButton';
import { Emoji } from '../ui/Emoji';
import { Line } from '../ui/Line';
import { SpeakButton } from '../ui/SpeakButton';

const SIZE = 5;

type Side = 'left' | 'right';
type Round = {
  id: number;
  pairs: PairItem[];
  left: PairItem[];
  right: PairItem[];
  /** Pair ids already joined, in the order they were joined. */
  joined: string[];
  /** Pair ids already tried (only the first try of each left card is recorded). */
  tried: string[];
  first: number;
};

let rounds = 0;

// Une con una línea: two columns (e.g. Profesión / Qué hace), each shuffled. The child taps one
// card on each side, in either order. A right pair is joined side by side with ✓ and leaves the
// columns; a wrong one says what the left card goes with, and both stay free. The left card is
// the question: its first try is recorded (`givenId`: the pair whose right side was picked).
export function Unir({ topic }: { topic: Topic }) {
  const sets = topic.match ?? [];
  const [set, setSet] = useState<MatchSet | null>(sets.length === 1 ? sets[0]! : null);
  if (!set) return <Chooser title="¿Qué quieres unir?" sets={sets} onPick={setSet} />;
  return (
    <Board key={set.id} topic={topic} set={set} onOther={sets.length > 1 ? () => setSet(null) : undefined} />
  );
}

function Board({ topic, set, onOther }: { topic: Topic; set: MatchSet; onOther?: () => void }) {
  const { progress } = useStores();
  const [round, setRound] = useState(newRound);
  const [sel, setSel] = useState<{ side: Side; id: string } | null>(null);
  const [msg, setMsg] = useState<string | null>(null);

  function newRound(): Round {
    const pairs = pickRound(matchItems(topic, set), SIZE, progress);
    return {
      id: ++rounds,
      pairs,
      left: shuffle(pairs),
      right: shuffle(pairs),
      joined: [],
      tried: [],
      first: 0,
    };
  }

  function tap(side: Side, id: string) {
    if (!sel || sel.side === side) {
      // First tap, or a change of mind on the same side; tapping the marked card unmarks it.
      setSel(sel && sel.side === side && sel.id === id ? null : { side, id });
      return;
    }
    const leftId = side === 'left' ? id : sel.id;
    const rightId = side === 'right' ? id : sel.id;
    const pair = round.pairs.find((p) => p.id === leftId)!;
    const ok = leftId === rightId;
    const firstTry = !round.tried.includes(leftId);
    if (firstTry) progress.record(pair.pid, ok, 'p', rightId);
    setSel(null);
    const m = ok ? `¡Muy bien! ${pair.left}: ${pair.right}.` : `Casi. ${pair.left}: ${pair.right}.`;
    setMsg(m);
    say(m);
    setRound((r) => ({
      ...r,
      joined: ok ? [...r.joined, leftId] : r.joined,
      tried: firstTry ? [...r.tried, leftId] : r.tried,
      first: r.first + (ok && firstTry ? 1 : 0),
    }));
  }

  if (round.joined.length === round.pairs.length) {
    return (
      <>
        <Emoji>🎉</Emoji>
        <Line as="h1" text="¡Terminaste!" focus />
        <Line text={`Uniste ${round.first} de ${round.pairs.length} a la primera.`} />
        <JoinedList set={set} pairs={round.joined.map((id) => round.pairs.find((p) => p.id === id)!)} />
        <div className="row" ref={focusFirstInside}>
          <button
            type="button"
            className="big"
            onClick={() => {
              stopSpeech();
              setMsg(null);
              setRound(newRound());
            }}
          >
            Jugar otra vez
          </button>
          {onOther && (
            <button type="button" className="big plain" onClick={onOther}>
              Elegir otro
            </button>
          )}
        </div>
      </>
    );
  }

  const column = (side: Side, list: PairItem[], title: string) => (
    <div className="match-col">
      <h2>{title}</h2>
      {list
        .filter((p) => !round.joined.includes(p.id))
        .map((p) => {
          const text = side === 'left' ? p.left : p.right;
          const on = sel?.side === side && sel.id === p.id;
          return (
            <div className="line" key={p.id}>
              <button
                type="button"
                className="choice match-card"
                aria-pressed={on}
                onClick={() => tap(side, p.id)}
              >
                <span>{text}</span>
              </button>
              <SpeakButton text={text} />
            </div>
          );
        })}
    </div>
  );

  return (
    <div className="ask" key={round.id}>
      <Line as="h1" text={set.title} focus />
      <Line text={`Toca una tarjeta de cada lado: ${set.left.toLowerCase()} y ${set.right.toLowerCase()}.`} />
      <div className="match">
        {column('left', round.left, set.left)}
        {column('right', round.right, set.right)}
      </div>
      <JoinedList set={set} pairs={round.joined.map((id) => round.pairs.find((p) => p.id === id)!)} />
      <div className="feedback" aria-live="polite">
        {msg !== null && <Line text={msg} />}
      </div>
      <DoubtButton doubt={{ topic: topic.id, sub: set.sub, pid: '', lesson: true }} />
    </div>
  );
}

function JoinedList({ set, pairs }: { set: MatchSet; pairs: PairItem[] }) {
  if (!pairs.length) return null;
  return (
    <ul className="match-joined" aria-label={`Unidas: ${set.left} y ${set.right}`}>
      {pairs.map((p) => (
        <li key={p.id}>
          <span>{p.left}</span>
          <span aria-hidden="true">↔</span>
          <span>{p.right}</span>
          <span>✅</span>
        </li>
      ))}
    </ul>
  );
}
