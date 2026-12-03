// Exam building and scoring. No DOM.
import { getTopic } from '@/content';
import { index, pickRound, pool, type PoolEntry } from './quiz';
import { shuffle, type Rng } from './random';
import type { ExamAnswer, ProgressReader, SavedExam } from './types';

export const MIN_QUESTIONS = 20;
export const MIN_TOPICS = 2;
export const MAX_QUESTIONS = 50;
export const STEP = 5;
export const PASS = 65;

function pools(topicIds: string[], rng: Rng): PoolEntry[][] {
  return topicIds.map((id) => {
    const t = getTopic(id);
    if (!t) throw new Error(`Unknown topic "${id}"`);
    return pool(t, rng);
  });
}

/** Most questions an exam over these topics can have. */
export function maxFor(topicIds: string[]): number {
  return Math.min(
    MAX_QUESTIONS,
    pools(topicIds, Math.random).reduce((n, p) => n + p.length, 0),
  );
}

/**
 * n questions split evenly across the topics (a topic with too few gives its share to the
 * others); inside each topic pickRound favors items missed before. Shuffled.
 */
export function build(
  topicIds: string[],
  n: number,
  progress: ProgressReader,
  rng: Rng = Math.random,
): PoolEntry[] {
  const ps = pools(topicIds, rng);
  const total = ps.reduce((s, p) => s + p.length, 0);
  n = Math.min(n, total);
  const counts = ps.map(() => 0);
  const order = shuffle(
    ps.map((_, i) => i),
    rng,
  );
  for (let k = 0, given = 0; given < n; k++) {
    const i = order[k % order.length]!;
    if (counts[i]! < ps[i]!.length) {
      counts[i]!++;
      given++;
    }
  }
  return shuffle(
    ps.flatMap((p, i) => pickRound(p, counts[i]!, progress, rng)),
    rng,
  );
}

/**
 * The same questions as a finished exam, in a new order, to try again for a better nota. Options
 * reshuffle when each is shown. Questions no longer in the content are skipped.
 */
export function repeat(exam: Pick<SavedExam, 'answers'>, rng: Rng = Math.random): PoolEntry[] {
  const idx = index(rng);
  const out: PoolEntry[] = [];
  for (const a of exam.answers) {
    const e = idx.get(a.pid);
    if (e && !out.includes(e)) out.push(e);
  }
  return shuffle(out, rng);
}

/** Ordenar gives 2 points with no wrong taps, 1 with one, 0 with more (see AskOrder). */
export function score(answers: Pick<ExamAnswer, 'pts' | 'max'>[]) {
  let points = 0;
  let max = 0;
  for (const a of answers) {
    points += a.pts;
    max += a.max;
  }
  const nota = max ? Math.round((100 * points) / max) : 0;
  return { points, max, nota, pass: nota >= PASS };
}

export function message(nota: number): string {
  if (nota >= 90) return '¡Excelente! Aprobaste.';
  if (nota >= PASS) return '¡Muy bien! Aprobaste.';
  return '¡Sigue practicando, tú puedes!';
}
