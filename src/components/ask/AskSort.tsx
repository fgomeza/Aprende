'use client';

import { useState } from 'react';
import type { Choice, SortSet } from '@/content/types';
import type { SortItem } from '@/domain/quiz';
import { say } from '@/lib/speech';
import { Line } from '../ui/Line';
import { SpeakButton } from '../ui/SpeakButton';
import { Feedback } from './Feedback';
import type { AskProps } from './types';

/** Group id → examples already sorted this round. Owned by the round; a right answer adds to it. */
export type Placed = Map<string, string[]>;

// A Clasificar example: the child taps the group it belongs in. Groups are text only, in the
// round's order; examples already sorted stay inside their group as words.
export function AskSort({
  set,
  item,
  groups,
  placed,
  onAnswer,
  onNext,
  nextLabel,
  doubt,
}: AskProps & { set: SortSet; item: SortItem; groups: Choice[]; placed: Placed }) {
  const [picked, setPicked] = useState<string | null>(null);
  const [msg, setMsg] = useState<string | null>(null);
  const names = new Map(set.groups);

  function pick(g: Choice) {
    if (picked !== null) return;
    const right = g[0] === item.group;
    if (right) placed.set(g[0], [...(placed.get(g[0]) ?? []), item.full]);
    const groupName = names.get(item.group) ?? '';
    const m = `${right ? '¡Muy bien! ' : 'Casi. '}${item.full}: ${groupName}. ${item.why}`.trim();
    setPicked(g[0]);
    setMsg(m);
    say(m);
    onAnswer?.({
      ok: right,
      pts: right ? 1 : 0,
      max: 1,
      q: `${set.title} ${item.text}`,
      given: g[1],
      givenId: g[0],
      answer: groupName,
      why: item.why,
    });
  }

  return (
    <>
      <Line as="h1" text={set.title} focus />
      <div className="card item">
        <Line text={item.text} speak={set.spell} />
      </div>
      <div className="groups">
        {groups.map((g) => {
          const done = picked !== null;
          const isRight = done && g[0] === item.group;
          const cls = ['group', isRight && 'right', done && picked === g[0] && !isRight && 'picked'];
          return (
            <div className="line" key={g[0]}>
              <button
                type="button"
                className={cls.filter(Boolean).join(' ')}
                disabled={done}
                onClick={() => pick(g)}
              >
                <span>{g[1]}</span>
                <span className="placed" aria-hidden="true">
                  {(placed.get(g[0]) ?? []).map((t, i) => (
                    <span className="chip" key={i}>
                      {t}
                    </span>
                  ))}
                </span>
                {isRight && '✅'}
              </button>
              <SpeakButton text={g[1]} />
            </div>
          );
        })}
      </div>
      <Feedback msg={msg} onNext={onNext} nextLabel={nextLabel} doubt={doubt} />
    </>
  );
}
