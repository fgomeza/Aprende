// "Hoy": what to do next. Pure: the screen gathers the facts, this decides.
// Order: a review when 5+ questions are due → a practice exam when the exam is 0-3 days away
// (unless one was already taken today) → the next lesson not yet mastered (in the mission's
// topics, in order) → once every lesson is mastered, a practice exam (if none was taken today)
// → otherwise mixed practice on the weakest topic. Without an exam date, the date rule never applies.
import type { Status } from './stats';

export const REVIEW_MIN = 5;
export const EXAM_SOON = 3;

export type PlanFacts = {
  due: number;
  daysLeft: number | null;
  /** Every lesson (subtopic with cards, or with a reading) of the aimed topics, in order. */
  lessons: { topic: string; sub: string; status: Status; reading?: string }[];
  weakest: string | null;
  topics: string[];
  examToday: boolean;
};

export type Next =
  | { kind: 'repaso'; count: number }
  | { kind: 'examen'; soon: boolean }
  | { kind: 'leccion'; topic: string; sub: string; status: Status; reading?: string }
  | { kind: 'mezclado'; topic: string | undefined };

export function next(f: PlanFacts): Next {
  if (f.due >= REVIEW_MIN) return { kind: 'repaso', count: f.due };
  if (f.daysLeft !== null && f.daysLeft >= 0 && f.daysLeft <= EXAM_SOON && !f.examToday) {
    return { kind: 'examen', soon: true };
  }
  const lesson = f.lessons.find((l) => l.status !== 'dominado');
  if (lesson) return { kind: 'leccion', ...lesson };
  if (f.lessons.length && !f.examToday) return { kind: 'examen', soon: false };
  return { kind: 'mezclado', topic: f.weakest ?? f.topics[0] };
}
