// Examen state that outlives the screen while the page is open: the chosen
// topics and count, and an unfinished exam ("Continuar mi examen"). Lost on reload, on purpose.
import { MIN_QUESTIONS } from '@/domain/exam';
import type { PoolEntry } from '@/domain/quiz';
import type { ExamAnswer } from '@/domain/types';

export type ExamSession = {
  /** Tags this exam's answers in the log, so deleting the exam removes them. */
  id: string;
  /** The subject it was started in: "Continuar mi examen" only shows there. */
  subject: string;
  topics: string[];
  items: PoolEntry[];
  answers: (ExamAnswer | undefined)[];
  i: number;
};

export const examSession: {
  current: ExamSession | null;
  chosen: Set<string>;
  count: number;
} = { current: null, chosen: new Set(), count: MIN_QUESTIONS };

/** For tests. */
export function resetExamSession() {
  examSession.current = null;
  examSession.chosen = new Set();
  examSession.count = MIN_QUESTIONS;
}

// Writers, so components never assign module state directly.
export function rememberChoice(chosen: Set<string>, count: number) {
  examSession.chosen = chosen;
  examSession.count = count;
}
export function startSession(s: ExamSession) {
  examSession.current = s;
}
export function endSession() {
  examSession.current = null;
}
export function answerCurrent(a: ExamAnswer) {
  const s = examSession.current;
  if (s) s.answers[s.i] = a;
}
/** Moves to the next question; returns false when the exam has no more. */
export function advance(): boolean {
  const s = examSession.current;
  if (!s) return false;
  s.i++;
  return s.i < s.items.length;
}
