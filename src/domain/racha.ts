// "Aprende y practica" (racha): read a subtopic, answer its questions, keep a streak. Pure: the
// screen passes in the answer log, the question index and an Rng; nothing here touches storage.
//
// Picking favors what the child needs: subtopics with a low % or recent misses, ones not practiced
// for a while, and questions missed last time. Questions answered right keep coming up, less often
// the more times in a row they were right. A subtopic asks all its questions (up to 5), right or
// wrong; a missed question comes back later in the same run.
import { getTopic } from '@/content';
import { daysBetween } from './dates';
import type { PoolEntry } from './quiz';
import type { Rng } from './random';
import { mastery, sizes, status } from './stats';
import type { AnswerEvent } from './types';

type Index = ReadonlyMap<string, PoolEntry>;

/** Most questions asked from one subtopic before moving to another. */
export const QUESTIONS_PER_UNIT = 5;
/** Subtopics picked lately that are skipped while others are left. */
export const RECENT = 3;
/** A missed question comes back after this many other answers. */
export const COMEBACK_GAP = 3;

/** Question weights: higher comes up more. */
export const QW = { wrong: 4, fresh: 1.5, floor: 0.05 } as const;
/** Subtopic weights: `base + weak·(1 − %) + recentMiss·(misses in last 5) + stale·(days/14) + need·(mean question weight) − mastered`. */
export const UW = {
  base: 1,
  weak: 4,
  recentMiss: 1,
  stale: 3,
  staleDays: 14,
  need: 2,
  mastered: 1,
  min: 0.5,
} as const;

/** A subtopic to study: lesson cards, or a reading when it has one (as Hoy does). */
export type Unit = { topic: string; sub: string; reading?: string };

export const unitKey = (u: Pick<Unit, 'topic' | 'sub'>) => `${u.topic}/${u.sub}`;

/** Subtopics of these topics that have something to read and at least one question, in order. */
export function units(topicIds: readonly string[], index: Index): Unit[] {
  const asked = new Set<string>();
  for (const e of index.values()) if (e.sub) asked.add(unitKey({ topic: e.topic, sub: e.sub }));
  const out: Unit[] = [];
  for (const id of topicIds) {
    for (const s of getTopic(id)?.subs ?? []) {
      if (!asked.has(unitKey({ topic: id, sub: s.id }))) continue;
      const u = unitOf(id, s.id);
      if (u) out.push(u);
    }
  }
  return out;
}

/** What to read for a subtopic: its reading if it has one, else its lesson cards; null if neither. */
export function unitOf(topic: string, sub: string): Unit | null {
  const t = getTopic(topic);
  if (!t?.subs?.some((s) => s.id === sub)) return null;
  const reading = t.readings?.find((r) => r.sub === sub);
  if (reading) return { topic, sub, reading: reading.id };
  return t.lessons.some((l) => l.sub === sub) ? { topic, sub } : null;
}

/** The pool entries of one subtopic. */
export function unitEntries(unit: Unit, index: Index): PoolEntry[] {
  return [...index.values()].filter((e) => e.topic === unit.topic && e.sub === unit.sub);
}

// ---- Questions

export type QStat = { seen: number; rightsInRow: number; lastWrong: boolean; last: string };

/** Per question, from the log in order: answers, right answers since the last wrong one, last date. */
export function questionStats(events: readonly AnswerEvent[]): Map<string, QStat> {
  const out = new Map<string, QStat>();
  for (const e of events) {
    let s = out.get(e[1]);
    if (!s) out.set(e[1], (s = { seen: 0, rightsInRow: 0, lastWrong: false, last: '' }));
    s.seen++;
    if (e[2] === 1) {
      s.rightsInRow++;
      s.lastWrong = false;
    } else {
      s.rightsInRow = 0;
      s.lastWrong = true;
    }
    if (e[0] > s.last) s.last = e[0];
  }
  return out;
}

/** Right answers to `pid` since its last wrong one. */
export function rightsInRow(events: readonly AnswerEvent[], pid: string): number {
  return questionStats(events.filter((e) => e[1] === pid)).get(pid)?.rightsInRow ?? 0;
}

/** Missed last time → 4; never answered → 1.5; right n times in a row → 1/2ⁿ, never below 0.05. */
export function questionWeight(s: QStat | undefined): number {
  if (!s || !s.seen) return QW.fresh;
  if (s.lastWrong) return QW.wrong;
  return Math.max(QW.floor, 1 / 2 ** s.rightsInRow);
}

/** One item, with probability proportional to its weight. */
export function weightedPick<T>(items: readonly T[], weight: (x: T) => number, rng: Rng): T {
  const ws = items.map(weight);
  const total = ws.reduce((a, b) => a + b, 0);
  let r = rng() * total;
  for (let i = 0; i < items.length; i++) {
    r -= ws[i]!;
    if (r < 0) return items[i]!;
  }
  return items[items.length - 1]!;
}

/** Up to `n` items drawn by weight, without replacement, in the order drawn. */
export function weightedSample<T>(items: readonly T[], n: number, weight: (x: T) => number, rng: Rng): T[] {
  const left = items.slice();
  const out: T[] = [];
  while (out.length < n && left.length) {
    const x = weightedPick(left, weight, rng);
    out.push(x);
    left.splice(left.indexOf(x), 1);
  }
  return out;
}

/** The questions to ask from a subtopic (pids), up to QUESTIONS_PER_UNIT, drawn by question weight. */
export function unitQuestions(
  unit: Unit,
  index: Index,
  stats: ReadonlyMap<string, QStat>,
  rng: Rng,
  skip: ReadonlySet<string> = new Set(),
): string[] {
  const all = unitEntries(unit, index).map((e) => e.pid);
  const own = all.filter((p) => !skip.has(p));
  const from = own.length ? own : all;
  return weightedSample(from, QUESTIONS_PER_UNIT, (p) => questionWeight(stats.get(p)), rng);
}

// ---- Subtopics

/** How much a subtopic needs practice now (see UW). */
export function unitWeights(
  list: readonly Unit[],
  events: readonly AnswerEvent[],
  index: Index,
  today: string,
): Map<string, number> {
  const per = new Map<string, { right: number; total: number; last: string; oks: number[] }>();
  for (const e of events) {
    const x = index.get(e[1]);
    if (!x?.sub) continue;
    const k = unitKey({ topic: x.topic, sub: x.sub });
    let s = per.get(k);
    if (!s) per.set(k, (s = { right: 0, total: 0, last: '', oks: [] }));
    s.total++;
    s.right += e[2];
    s.oks.push(e[2]);
    if (e[0] > s.last) s.last = e[0];
  }
  const qs = questionStats(events);
  const m = mastery(events as AnswerEvent[], index);
  const sz = sizes(index);
  const out = new Map<string, number>();
  for (const u of list) {
    const k = unitKey(u);
    const s = per.get(k);
    const weak = s?.total ? 1 - s.right / s.total : 0;
    const recentMiss = s ? s.oks.slice(-5).filter((ok) => ok === 0).length : 0;
    const stale = s?.last
      ? Math.min(Math.max(daysBetween(s.last, today), 0), UW.staleDays) / UW.staleDays
      : 1;
    const pids = unitEntries(u, index).map((e) => e.pid);
    const need = pids.length ? pids.reduce((a, p) => a + questionWeight(qs.get(p)), 0) / pids.length : 0;
    const mastered = status(m, u.topic, u.sub, sz.get(k)) === 'dominado' ? UW.mastered : 0;
    out.set(
      k,
      Math.max(
        UW.min,
        UW.base + UW.weak * weak + UW.recentMiss * recentMiss + UW.stale * stale + UW.need * need - mastered,
      ),
    );
  }
  return out;
}

/**
 * The next subtopic: weighted random by `unitWeights`, skipping the `recent` ones (unit keys,
 * oldest first) while others are left. Null when there are no units.
 */
export function nextUnit(o: {
  units: readonly Unit[];
  events: readonly AnswerEvent[];
  index: Index;
  today: string;
  recent: readonly string[];
  rng: Rng;
}): Unit | null {
  if (!o.units.length) return null;
  const recent = new Set(o.recent.slice(-RECENT));
  let pool = o.units.filter((u) => !recent.has(unitKey(u)));
  if (!pool.length) {
    const last = o.recent[o.recent.length - 1];
    pool = o.units.filter((u) => unitKey(u) !== last);
  }
  if (!pool.length) pool = o.units.slice();
  const w = unitWeights(pool, o.events, o.index, o.today);
  return weightedPick(pool, (u) => w.get(unitKey(u)) ?? UW.min, o.rng);
}

// ---- One run

export type Comeback = { pid: string; dueAt: number };

/** A run's progress. `answered` counts every answer; `streak` only the right ones. */
export type Run = {
  unit: Unit;
  /** The subtopic's questions not asked yet. */
  queue: string[];
  /** Missed questions waiting to come back. */
  comeback: Comeback[];
  answered: number;
  streak: number;
  /** Unit keys picked this run, oldest first. */
  recent: string[];
  /** The question on screen, and whether it is a comeback. */
  cur: string | null;
  curComeback: boolean;
};

export function newRun(unit: Unit, queue: string[]): Run {
  return {
    unit,
    queue,
    comeback: [],
    answered: 0,
    streak: 0,
    recent: [unitKey(unit)],
    cur: null,
    curComeback: false,
  };
}

/** Moves to another subtopic; missed questions keep waiting. */
export function startUnit(r: Run, unit: Unit, queue: string[]): Run {
  const inQueue = new Set(queue);
  return {
    ...r,
    unit,
    queue,
    comeback: r.comeback.filter((c) => !inQueue.has(c.pid)),
    recent: [...r.recent, unitKey(unit)].slice(-RECENT * 2),
    cur: null,
    curComeback: false,
  };
}

/**
 * The next question: a comeback that is due, unless the last one was a comeback and the subtopic
 * still has questions (so they still get asked); otherwise the subtopic's next question. Null when
 * the subtopic has nothing left: time for a new one.
 */
export function takeNext(r: Run): Run | null {
  const due = r.comeback.filter((c) => c.dueAt <= r.answered).sort((a, b) => a.dueAt - b.dueAt);
  if (due.length && !(r.curComeback && r.queue.length)) {
    const pid = due[0]!.pid;
    return {
      ...r,
      cur: pid,
      curComeback: true,
      comeback: r.comeback.filter((c) => c.pid !== pid),
      queue: r.queue.filter((p) => p !== pid),
    };
  }
  if (!r.queue.length) return null;
  const [cur, ...queue] = r.queue;
  return { ...r, cur: cur!, curComeback: false, queue };
}

/** Records an answer to the current question: right adds to the streak, wrong schedules a comeback. */
export function answerRun(r: Run, ok: boolean): Run {
  const answered = r.answered + 1;
  if (ok) return { ...r, answered, streak: r.streak + 1 };
  const pid = r.cur;
  const comeback = r.comeback.filter((c) => c.pid !== pid);
  if (pid) comeback.push({ pid, dueAt: answered + COMEBACK_GAP });
  return { ...r, answered, comeback };
}

// ---- Idle

/** No activity this long during a run shows a countdown… */
export const IDLE_WARN_MS = 24 * 60_000;
/** …and this long ends the run, so a screen left open can't grow a streak forever. */
export const IDLE_END_MS = 25 * 60_000;

export type IdlePhase = { kind: 'active' } | { kind: 'warn'; secondsLeft: number } | { kind: 'end' };

/** Where a run stands after `idleMs` without activity. */
export function idlePhase(idleMs: number): IdlePhase {
  if (idleMs >= IDLE_END_MS) return { kind: 'end' };
  if (idleMs >= IDLE_WARN_MS) return { kind: 'warn', secondsLeft: Math.ceil((IDLE_END_MS - idleMs) / 1000) };
  return { kind: 'active' };
}
