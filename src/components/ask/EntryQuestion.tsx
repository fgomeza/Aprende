'use client';

import { useState } from 'react';
import { getReading } from '@/content';
import type { PoolEntry } from '@/domain/quiz';
import { shuffle } from '@/domain/random';
import { AskOrder } from './AskOrder';
import { AskPair } from './AskPair';
import { AskQuiz } from './AskQuiz';
import { AskSort, type Placed } from './AskSort';
import type { AskProps } from './types';

// Any pool entry (quiz, sort, order or pair) with the matching question.
// A sort example asked on its own gets freshly shuffled groups (a fridge's zones keep their
// order) and no placed examples. A pair is asked as a multiple choice.
// `readingClosed`: a reading question shows its text collapsed (it was just read).
// `exam`: Respuesta corta questions show their options (no self-assessment in the exam).
export function EntryQuestion({
  entry,
  readingClosed,
  exam,
  ...opts
}: AskProps & { entry: PoolEntry; readingClosed?: boolean; exam?: boolean }) {
  const [sort] = useState(() =>
    entry.kind === 'sort'
      ? {
          groups: entry.set.layout === 'refri' ? entry.set.groups : shuffle(entry.set.groups),
          placed: new Map() as Placed,
        }
      : null,
  );
  if (entry.kind === 'quiz')
    return <AskQuiz item={entry.item} readingClosed={readingClosed} exam={exam} {...opts} />;
  if (entry.kind === 'par') return <AskPair set={entry.set} item={entry.item} {...opts} />;
  if (entry.kind === 'sort') {
    return (
      <AskSort set={entry.set} item={entry.item} groups={sort!.groups} placed={sort!.placed} {...opts} />
    );
  }
  return <AskOrder set={entry.set} reading={getReading(entry.topic, entry.set.reading)} {...opts} />;
}
