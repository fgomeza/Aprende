'use client';

import { useState, type ReactNode } from 'react';
import type { Choice, SortSet, Topic } from '@/content/types';
import { pickRound, sortItems, type SortItem } from '@/domain/quiz';
import { shuffle } from '@/domain/random';
import { focusFirstInside } from '@/lib/focus';
import { say, stopSpeech } from '@/lib/speech';
import { useStores } from '@/state/StoresContext';
import { Emoji } from '../ui/Emoji';
import { Line } from '../ui/Line';
import { SpeakButton } from '../ui/SpeakButton';
import { DoubtButton } from './DoubtButton';

type Round = {
  id: number;
  items: SortItem[];
  tray: SortItem[];
  placed: Record<string, string[]>;
  /** A missed food waits for another one to be placed before it can be tried again. */
  waiting: string | null;
  tried: string[];
  first: number;
};

let rounds = 0;

// El refrigerador (a sort set with `layout: 'refri'`): a fridge drawn with its zones, each with
// its name written, never shuffled. A tray holds one food per zone, picked from the set (missed
// ones first). The child taps a food then a zone, or a zone then a food; the first tap is marked
// (`aria-pressed`) and tapping it again unmarks it. Right: the food stays in its zone. Wrong: the
// zone tapped says what goes there, and the food waits until another one is placed. Only the
// first try of each food is recorded (`givenId`: the zone).
export function Refrigerador({ topic, set, extra }: { topic: Topic; set: SortSet; extra?: ReactNode }) {
  const { progress } = useStores();
  const [round, setRound] = useState(newRound);
  const [sel, setSel] = useState<{ kind: 'food' | 'zone'; id: string } | null>(null);
  const [msg, setMsg] = useState<string | null>(null);
  const names = new Map(set.groups);

  function newRound(): Round {
    const all = sortItems(topic, set);
    const items = set.groups.flatMap(
      (g) =>
        pickRound(
          all.filter((i) => i.group === g[0]),
          1,
          progress,
        )[0] ?? [],
    );
    return { id: ++rounds, items, tray: shuffle(items), placed: {}, waiting: null, tried: [], first: 0 };
  }

  function join(food: SortItem, zone: string) {
    setSel(null);
    const ok = food.group === zone;
    const firstTry = !round.tried.includes(food.pid);
    if (firstTry) progress.record(food.pid, ok, 'p', zone);
    const m = ok
      ? `¡Muy bien! ${food.full}: ${names.get(zone)}.`
      : `Casi. ${names.get(zone)}: ${set.rules?.[zone] ?? ''} Prueba con otro alimento.`.replace(/\s+/g, ' ');
    setMsg(m);
    say(m);
    setRound((r) => {
      const tried = firstTry ? [...r.tried, food.pid] : r.tried;
      if (!ok) {
        const rest = r.tray.filter((i) => i !== food);
        return { ...r, tried, tray: [...rest, food], waiting: rest.length ? food.pid : null };
      }
      return {
        ...r,
        tried,
        tray: r.tray.filter((i) => i !== food),
        placed: { ...r.placed, [zone]: [...(r.placed[zone] ?? []), food.full] },
        waiting: null,
        first: r.first + (firstTry ? 1 : 0),
      };
    });
  }

  function tapFood(food: SortItem) {
    if (sel?.kind === 'zone') return join(food, sel.id);
    setSel(sel?.id === food.pid ? null : { kind: 'food', id: food.pid });
  }

  function tapZone(zone: string) {
    if (sel?.kind === 'food') {
      const food = round.tray.find((i) => i.pid === sel.id);
      if (food) return join(food, zone);
    }
    setSel(sel?.kind === 'zone' && sel.id === zone ? null : { kind: 'zone', id: zone });
  }

  if (!round.tray.length) {
    return (
      <>
        <Emoji>🎉</Emoji>
        <Line as="h1" text="¡Terminaste!" focus />
        <Line text={`Acertaste ${round.first} de ${round.items.length} a la primera.`} />
        <div className="row" ref={focusFirstInside}>
          <button
            type="button"
            className="big"
            onClick={() => {
              stopSpeech();
              setMsg(null);
              setSel(null);
              setRound(newRound());
            }}
          >
            Jugar otra vez
          </button>
          {extra}
        </div>
      </>
    );
  }

  const zone = (g: Choice) => (
    <div className="line" key={g[0]}>
      <button
        type="button"
        className="zona-btn"
        aria-pressed={sel?.kind === 'zone' && sel.id === g[0]}
        onClick={() => tapZone(g[0])}
      >
        <b>{g[1]}</b>
        <span className="placed">
          {(round.placed[g[0]] ?? []).map((t, i) => (
            <span className="chip" key={i}>
              {t} ✅
            </span>
          ))}
        </span>
      </button>
      <SpeakButton text={g[1]} />
    </div>
  );

  return (
    <div className="ask" key={round.id}>
      <Line as="h1" text={set.title} focus />
      <Line text="Toca un alimento y luego su lugar. También puedes tocar primero el lugar." />
      <div className="refri-tray" aria-label="Alimentos por guardar">
        {round.tray.map((food) => {
          const waits = round.waiting === food.pid;
          return (
            <div className="line" key={food.pid}>
              <button
                type="button"
                className="choice"
                aria-pressed={sel?.kind === 'food' && sel.id === food.pid}
                disabled={waits}
                onClick={() => tapFood(food)}
              >
                <span>{food.text}</span>
                {waits && <span className="small">(después)</span>}
              </button>
              <SpeakButton text={food.text} />
            </div>
          );
        })}
      </div>
      <div className="feedback" aria-live="polite">
        {msg !== null && <Line text={msg} />}
      </div>
      <div className="refri-app" role="group" aria-label="El refrigerador">
        <div className="refri-col">{set.groups.filter((g) => !g[0].startsWith('puerta')).map(zone)}</div>
        <div className="refri-col refri-door">
          {set.groups.filter((g) => g[0].startsWith('puerta')).map(zone)}
        </div>
      </div>
      <DoubtButton doubt={{ topic: topic.id, sub: set.sub, pid: '', lesson: true }} />
    </div>
  );
}
