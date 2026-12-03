'use client';

import { useState } from 'react';
import { getReading } from '@/content';
import type { PoolEntry } from '@/domain/quiz';
import { shuffle } from '@/domain/random';
import { AskOrder } from './AskOrder';
import { AskQuiz } from './AskQuiz';
import { AskSort, type Placed } from './AskSort';
import type { AskProps } from './types';

// Any pool entry (quiz, sort or order) with the matching question.
// A sort example asked on its own gets freshly shuffled groups and no placed examples.
export function EntryQuestion({ entry, ...opts }: AskProps & { entry: PoolEntry }) {
  const [sort] = useState(() =>
    entry.kind === 'sort' ? { groups: shuffle(entry.set.groups), placed: new Map() as Placed } : null,
  );
  if (entry.kind === 'quiz') return <AskQuiz item={entry.item} {...opts} />;
  if (entry.kind === 'sort') {
    return (
      <AskSort set={entry.set} item={entry.item} groups={sort!.groups} placed={sort!.placed} {...opts} />
    );
  }
  return <AskOrder set={entry.set} reading={getReading(entry.topic, entry.set.reading)} {...opts} />;
}
