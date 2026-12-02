'use client';

import type { Topic } from '@/content/types';
import { pool } from '@/domain/quiz';
import { EntryQuestion } from '../ask/EntryQuestion';
import { PracticeRounds } from '../ask/PracticeRounds';

// Mezclado: one practice round mixing every kind of question of a topic (Recordar questions,
// Clasificar examples and Ordenar sequences together), with the usual round rules.
export function Mezclado({ topic }: { topic: Topic }) {
  return (
    <PracticeRounds
      items={pool(topic)}
      size={8}
      show={(e, opts) => <EntryQuestion entry={e} {...opts} />}
      end={(first, size) => `Acertaste ${first} de ${size} a la primera.`}
    />
  );
}
