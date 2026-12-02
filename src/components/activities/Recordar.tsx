'use client';

import type { Topic } from '@/content/types';
import { quizItems } from '@/domain/quiz';
import { AskQuiz } from '../ask/AskQuiz';
import { PracticeRounds } from '../ask/PracticeRounds';

// Quiz rounds. Answers are text only and shuffled. A missed question returns after at least
// two others, and missed items are favored in later rounds.
export function Recordar({ topic }: { topic: Topic }) {
  return (
    <PracticeRounds
      items={quizItems(topic)}
      show={(item, opts) => <AskQuiz item={item} {...opts} />}
      end={(first, size) => `Recordaste ${first} de ${size} a la primera.`}
    />
  );
}
