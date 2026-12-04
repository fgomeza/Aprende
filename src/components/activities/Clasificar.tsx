'use client';

import { useState } from 'react';
import type { SortSet, Topic } from '@/content/types';
import { sortItems } from '@/domain/quiz';
import { shuffle } from '@/domain/random';
import { AskSort, type Placed } from '../ask/AskSort';
import { Chooser } from '../ask/Chooser';
import { PracticeRounds } from '../ask/PracticeRounds';
import { Refrigerador } from '../ask/Refrigerador';

// Sorting: one example at a time, the child taps the group it belongs in. Group buttons are
// text only and shuffled each round. Examples already sorted stay inside their group.
// A fridge set (`layout: 'refri'`) is the Refrigerador board instead.
export function Clasificar({ topic }: { topic: Topic }) {
  const sets = topic.sort ?? [];
  const [set, setSet] = useState<SortSet | null>(sets.length === 1 ? sets[0]! : null);

  if (!set) return <Chooser title="¿Qué quieres clasificar?" sets={sets} onPick={setSet} />;

  const other = sets.length > 1 && (
    <button type="button" className="big plain" onClick={() => setSet(null)}>
      Elegir otro
    </button>
  );
  // A fridge set: its own board, zones in place (never shuffled).
  if (set.layout === 'refri') return <Refrigerador key={set.id} topic={topic} set={set} extra={other} />;

  return (
    <PracticeRounds
      key={set.id}
      items={sortItems(topic, set)}
      prepare={() => ({ groups: shuffle(set.groups), placed: new Map() as Placed })}
      show={(item, opts, data) => (
        <AskSort set={set} item={item} groups={data.groups} placed={data.placed} {...opts} />
      )}
      end={(first, size) => `Acertaste ${first} de ${size} a la primera.`}
      extra={other}
    />
  );
}
