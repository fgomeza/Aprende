'use client';

import { useState } from 'react';
import type { SortSet, Topic } from '@/content/types';
import { sortItems } from '@/domain/quiz';
import { shuffle } from '@/domain/random';
import { AskSort, type Placed } from '../ask/AskSort';
import { Chooser } from '../ask/Chooser';
import { PracticeRounds } from '../ask/PracticeRounds';

// Sorting: one example at a time, the child taps the group it belongs in. Group buttons are
// text only and shuffled each round. Examples already sorted stay inside their group.
export function Clasificar({ topic }: { topic: Topic }) {
  const sets = topic.sort ?? [];
  const [set, setSet] = useState<SortSet | null>(sets.length === 1 ? sets[0]! : null);

  if (!set) return <Chooser title="¿Qué quieres clasificar?" sets={sets} onPick={setSet} />;

  return (
    <PracticeRounds
      key={set.id}
      items={sortItems(topic, set)}
      prepare={() => ({ groups: shuffle(set.groups), placed: new Map() as Placed })}
      show={(item, opts, data) => (
        <AskSort set={set} item={item} groups={data.groups} placed={data.placed} {...opts} />
      )}
      end={(first, size) => `Acertaste ${first} de ${size} a la primera.`}
      extra={
        sets.length > 1 && (
          <button type="button" className="big plain" onClick={() => setSet(null)}>
            Elegir otro
          </button>
        )
      }
    />
  );
}
