// Round picking, question building and retry spacing shared by Recordar, Clasificar and
// Ordenar, and the question pool used by Examen and Mis resultados. No DOM.
import { allTopics } from '@/content';
import type { Choice, MatchSet, OrderSet, Question, SortSet, Topic } from '@/content/types';
import { shuffle, type Rng } from './random';
import type { ProgressReader } from './types';

/** One showing of a question. Built each time it is shown, so wording, distractors and order change. */
export type Shown = {
  q: string;
  answer: string;
  choices: { id: string; text: string }[];
  why: string;
  /** What 🔊 reads for the question, when not `q` (spelling). */
  say?: string;
  /** No 🔊 on the options. */
  silent?: boolean;
  /** The text the question is about (Lecturas). */
  reading?: { title: string; text: string[] };
};

/** `recall`: Respuesta corta, asked without options in practice (every accepted answer). */
export type QuizItem = { pid: string; ask: () => Shown; recall?: string };
/** One pair of a Une con una línea set. `id` is the pair id inside its set. */
export type PairItem = { pid: string; id: string; left: string; right: string };
/** `full`: the complete word (spelling sets write `text` with a gap), else the same as `text`. */
export type SortItem = { pid: string; text: string; group: string; why: string; full: string };

type Base = { pid: string; topic: string; sub: string | undefined; label: string };
/** Every question a topic can ask, as Examen and Mis resultados see it. */
export type PoolEntry =
  | (Base & { kind: 'quiz'; max: 1; item: QuizItem; q: Question })
  | (Base & { kind: 'sort'; max: 1; set: SortSet; item: SortItem })
  | (Base & { kind: 'order'; max: 2; set: OrderSet })
  | (Base & { kind: 'par'; max: 1; set: MatchSet; item: PairItem });

const VF: Choice[] = [
  ['v', 'Verdadero'],
  ['f', 'Falso'],
];
const obj = (c: Choice) => ({ id: c[0], text: c[1] });

/**
 * Up to half the round goes to the items missed most (ties: least recently seen first);
 * the rest favors unseen items. Shuffled.
 */
export function pickRound<T extends { pid: string }>(
  items: readonly T[],
  size: number,
  progress: ProgressReader,
  rng: Rng = Math.random,
): T[] {
  size = Math.min(size, items.length);
  const rate = (it: T) => {
    const r = progress.get(it.pid);
    return r.seen ? r.missed / r.seen : 0;
  };
  const shuffled = shuffle(items, rng);
  const missed = shuffled
    .filter((i) => rate(i) > 0)
    .sort((a, b) => rate(b) - rate(a) || (progress.get(a.pid).last < progress.get(b.pid).last ? -1 : 1))
    .slice(0, Math.floor(size / 2));
  const rest = shuffled
    .filter((i) => !missed.includes(i))
    .map((i) => [rng() * (progress.get(i.pid).seen ? 1 : 2), i] as const)
    .sort((a, b) => b[0] - a[0])
    .map((p) => p[1]);
  return shuffle(missed.concat(rest.slice(0, size - missed.length)), rng);
}

const extras = (q: Question): Pick<Shown, 'say' | 'silent'> => ({
  ...(q.say ? { say: q.say } : {}),
  ...(q.silentChoices ? { silent: true } : {}),
});

export function ask(q: Question, rng: Rng = Math.random): Shown {
  if ('vf' in q) {
    const v = q.vf[Math.floor(rng() * q.vf.length)]!;
    return {
      ...extras(q),
      q: v[0],
      answer: v[1] ? 'v' : 'f',
      choices: shuffle(VF, rng).map(obj),
      why: `Es ${v[1] ? 'verdadero' : 'falso'}. ${q.why ?? ''}`.trim(),
    };
  }
  let shown = q.choices;
  if (!q.cat) {
    const right = q.choices.filter((c) => c[0] === q.answer);
    const others = shuffle(
      q.choices.filter((c) => c[0] !== q.answer),
      rng,
    ).slice(0, 2);
    shown = right.concat(others);
  }
  return { ...extras(q), q: q.q, answer: q.answer, choices: shuffle(shown, rng).map(obj), why: q.why ?? '' };
}

export function quizItems(topic: Topic, rng: Rng = Math.random): QuizItem[] {
  return topic.quiz.map((q) => {
    const r = q.reading ? topic.readings?.find((x) => x.id === q.reading) : undefined;
    const reading = r && { title: r.title, text: r.text };
    const recall = 'vf' in q ? undefined : q.recall;
    return {
      pid: `${topic.id}.${q.id}`,
      ask: () => (reading ? { ...ask(q, rng), reading } : ask(q, rng)),
      ...(recall ? { recall } : {}),
    };
  });
}

/** A sort set may set `prefix` to keep older progress ids (materia uses 'estado'). */
export function sortItems(topic: Topic, set: SortSet): SortItem[] {
  const prefix = `${topic.id}.${set.prefix ?? `sort.${set.id}`}.`;
  return set.items.map((i) => ({
    pid: prefix + i[0],
    text: i[1],
    group: i[2],
    why: i[3] ?? '',
    full: i[4] ?? i[1],
  }));
}

export function matchItems(topic: Topic, set: MatchSet): PairItem[] {
  return set.pairs.map(([id, left, right]) => ({ pid: `${topic.id}.par.${set.id}.${id}`, id, left, right }));
}

/** The question for one pair asked alone: "¿Qué hace el bombero?". */
export function pairQuestion(set: MatchSet, item: PairItem): string {
  return set.ask.replace('{}', item.left.charAt(0).toLowerCase() + item.left.slice(1));
}

export function orderId(topic: Topic, set: OrderSet): string {
  return `${topic.id}.orden.${set.id}`;
}

export function pool(topic: Topic, rng: Rng = Math.random): PoolEntry[] {
  const subOf = new Map<string, string>();
  for (const s of topic.subs ?? []) for (const id of s.quiz) subOf.set(id, s.id);
  const out: PoolEntry[] = quizItems(topic, rng).map((item, k) => {
    const q = topic.quiz[k]!;
    const label = 'vf' in q ? (q.vf.find((v) => v[1])?.[0] ?? '') : q.q;
    return { kind: 'quiz', pid: item.pid, topic: topic.id, sub: subOf.get(q.id), max: 1, item, q, label };
  });
  for (const set of topic.sort ?? []) {
    for (const item of sortItems(topic, set)) {
      out.push({
        kind: 'sort',
        pid: item.pid,
        topic: topic.id,
        sub: set.sub,
        max: 1,
        set,
        item,
        label: `${item.full} (${set.title})`,
      });
    }
  }
  for (const set of topic.order ?? []) {
    out.push({
      kind: 'order',
      pid: orderId(topic, set),
      topic: topic.id,
      sub: set.sub,
      max: 2,
      set,
      label: `Ordenar: ${set.title}`,
    });
  }
  for (const set of topic.match ?? []) {
    for (const item of matchItems(topic, set)) {
      out.push({
        kind: 'par',
        pid: item.pid,
        topic: topic.id,
        sub: set.sub,
        max: 1,
        set,
        item,
        label: `${item.left}: ${item.right}`,
      });
    }
  }
  return out;
}

/** pid → pool entry, for every topic in the curriculum. */
export function index(rng: Rng = Math.random): Map<string, PoolEntry> {
  const map = new Map<string, PoolEntry>();
  for (const t of allTopics()) for (const e of pool(t, rng)) map.set(e.pid, e);
  return map;
}

/** A queued showing in a practice round. `spacer`s keep a retry from coming back too soon. */
export type QueueEntry<T> = { item: T; retry: boolean; spacer?: boolean };

/**
 * Puts a missed question back after at least 2 others, so the child can't just tap the answer
 * they were shown. If fewer than 2 are left, extra questions from `spare` (items not in the
 * round) are added first; they are marked `spacer` and earn no stars. Mutates both arrays.
 */
export function requeue<T>(queue: QueueEntry<T>[], entry: QueueEntry<T>, spare: T[]): void {
  while (queue.length < 2 && spare.length) queue.push({ item: spare.shift()!, retry: false, spacer: true });
  queue.splice(Math.min(2, queue.length), 0, entry);
}

/** The items regrouped by `key`, groups in order of first appearance, each keeping its own order. */
export function groupBy<T>(items: readonly T[], key: (x: T) => string): T[] {
  const groups = new Map<string, T[]>();
  for (const x of items) {
    const k = key(x);
    const g = groups.get(k);
    if (g) g.push(x);
    else groups.set(k, [x]);
  }
  return [...groups.values()].flat();
}
