// Aggregation for Mis resultados. No DOM. Events come from the history store; `index` is
// quiz.index() (pid → { topic, sub, kind, label }). Unknown pids are skipped.
import { STALE_DAYS } from '@/config';
import { addDays, daysBetween, isoDay } from './dates';
import { PASS } from './exam';
import type { PoolEntry } from './quiz';
import type { AnswerEvent } from './types';

export type Tally = { right: number; total: number };
export type TopicSummary = Tally & { id: string; activities: Record<string, Tally> };
export type SubSummary = Tally & { topic: string; sub: string | undefined; p: Tally; e: Tally };
export type ItemSummary = Tally & {
  pid: string;
  topic: string;
  sub: string | undefined;
  label: string;
  last: string;
};
export type Summary = {
  all: Tally;
  topics: Record<string, TopicSummary>;
  subs: Record<string, SubSummary>;
  items: Record<string, ItemSummary>;
  activities: Record<string, Tally>;
};

const ACTIVITY = { quiz: 'recordar', sort: 'clasificar', order: 'ordenar', par: 'unir' } as const;
const tally = (): Tally => ({ right: 0, total: 0 });
function add(t: Tally, ok: boolean) {
  t.total++;
  if (ok) t.right++;
}

/** The answers whose question belongs to one of `topicIds` (e.g. the current subject's topics). */
export function subjectEvents(
  events: AnswerEvent[],
  index: ReadonlyMap<string, PoolEntry>,
  topicIds: ReadonlySet<string>,
): AnswerEvent[] {
  return events.filter((e) => topicIds.has(index.get(e[1])?.topic ?? ''));
}

/** Where an answer came from: 'examen' or the practice activity. */
export function activity(e: AnswerEvent, entry: Pick<PoolEntry, 'kind'>): string {
  return e[3] === 'e' ? 'examen' : ACTIVITY[entry.kind];
}

export function summarize(events: AnswerEvent[], index: ReadonlyMap<string, PoolEntry>): Summary {
  const out: Summary = { all: tally(), topics: {}, subs: {}, items: {}, activities: {} };
  for (const e of events) {
    const x = index.get(e[1]);
    if (!x) continue;
    const ok = e[2] === 1;
    const act = activity(e, x);
    const t = (out.topics[x.topic] ??= { id: x.topic, right: 0, total: 0, activities: {} });
    const s = (out.subs[`${x.topic}/${x.sub}`] ??= {
      topic: x.topic,
      sub: x.sub,
      right: 0,
      total: 0,
      p: tally(),
      e: tally(),
    });
    const it = (out.items[e[1]] ??= {
      pid: e[1],
      topic: x.topic,
      sub: x.sub,
      label: x.label,
      right: 0,
      total: 0,
      last: '',
    });
    add(out.all, ok);
    add(t, ok);
    add(s, ok);
    add(s[e[3]], ok);
    add(it, ok);
    add((t.activities[act] ??= tally()), ok);
    add((out.activities[act] ??= tally()), ok);
    if (e[0] > it.last) it.last = e[0];
  }
  return out;
}

export function pct(t: Tally | undefined | null): number | null {
  return t && t.total ? Math.round((100 * t.right) / t.total) : null;
}

export function stars(p: number | null): 0 | 1 | 2 | 3 {
  return p === null ? 0 : p >= 90 ? 3 : p >= 65 ? 2 : p >= 40 ? 1 : 0;
}

export type Grade = 'ok' | 'half' | 'bad';

/** Color band of a % right: ≥ 90 ok (green), ≥ PASS half (yellow), else bad (red); null without data. */
export function grade(p: number | null): Grade | null {
  return p === null ? null : p >= 90 ? 'ok' : p >= PASS ? 'half' : 'bad';
}

/** Subtopics with at least `min` answers, weakest first. */
export function weakest(summary: Summary, min = 3): SubSummary[] {
  return Object.values(summary.subs)
    .filter((s) => s.total >= min)
    .sort((a, b) => pct(a)! - pct(b)! || b.total - a.total);
}

export function strongest(summary: Summary, min = 3): SubSummary[] {
  return weakest(summary, min).reverse();
}

/** Questions of a topic missed at least once, most missed first. */
export function mostMissed(summary: Summary, topicId: string): ItemSummary[] {
  return Object.values(summary.items)
    .filter((i) => i.topic === topicId && i.right < i.total)
    .sort((a, b) => b.total - b.right - (a.total - a.right) || pct(a)! - pct(b)!);
}

// ---- Mastery: has the child really learned a subtopic?

export type MasteryEntry = { seen: number; lastRight: number; days: Set<string>; last: string };
export type Status = 'nuevo' | 'aprendiendo' | 'dominado';
export const STATUS: Record<Status, readonly [mark: string, name: string]> = {
  nuevo: ['○', 'Nuevo'],
  aprendiendo: ['◐', 'Aprendiendo'],
  dominado: ['●', 'Dominado'],
};

/**
 * Per subtopic ("topic/sub"), from all events in order: questions seen, how many were right the
 * last time, the dates with a right answer, and the date of the latest answer. Each question counts
 * once, by its latest answer.
 */
export function mastery(
  events: AnswerEvent[],
  index: ReadonlyMap<string, PoolEntry>,
): Map<string, MasteryEntry> {
  const per = new Map<string, { key: string; last: number; date: string; days: Set<string> }>();
  for (const e of events) {
    const x = index.get(e[1]);
    if (!x) continue;
    let p = per.get(e[1]);
    if (!p) per.set(e[1], (p = { key: `${x.topic}/${x.sub}`, last: 0, date: '', days: new Set() }));
    p.last = e[2];
    if (e[0] > p.date) p.date = e[0];
    if (e[2] === 1) p.days.add(e[0]);
  }
  const out = new Map<string, MasteryEntry>();
  for (const p of per.values()) {
    let s = out.get(p.key);
    if (!s) out.set(p.key, (s = { seen: 0, lastRight: 0, days: new Set(), last: '' }));
    s.seen++;
    if (p.date > s.last) s.last = p.date;
    if (p.last === 1) s.lastRight++;
    for (const d of p.days) s.days.add(d);
  }
  return out;
}

/**
 * 'dominado' needs proof that lasts: at least min(3, questions in the subtopic) questions seen,
 * 80 % of them right the last time, and right answers on 2 or more different days.
 * 'aprendiendo' once anything was answered; otherwise 'nuevo'.
 */
export function status(m: Map<string, MasteryEntry>, topicId: string, subId: string, size?: number): Status {
  const s = m.get(`${topicId}/${subId}`);
  if (!s || !s.seen) return 'nuevo';
  return s.seen >= Math.min(3, size || 3) && s.lastRight / s.seen >= 0.8 && s.days.size >= 2
    ? 'dominado'
    : 'aprendiendo';
}

/** Questions per subtopic ("topic/sub" → count), for `status`. */
export function sizes(index: ReadonlyMap<string, PoolEntry>): Map<string, number> {
  const out = new Map<string, number>();
  for (const x of index.values()) {
    const k = `${x.topic}/${x.sub}`;
    out.set(k, (out.get(k) ?? 0) + 1);
  }
  return out;
}

// ---- Topic score: "if the exam were today, what grade would it be?"

/** Questions a subtopic needs answered before its % counts in full (the same bar as Dominado). */
export const EVIDENCE = 3;

export type TopicScore = { pct: number | null; stale: boolean };

/**
 * A subtopic's share of what it can ask, 0-1: right the last time ÷ seen, scaled down until
 * min(EVIDENCE, its questions) were seen. 0 when nothing was answered.
 */
export function subScore(s: MasteryEntry | undefined, size: number): number {
  if (!s?.seen) return 0;
  return (s.lastRight / s.seen) * Math.min(1, s.seen / Math.min(EVIDENCE, size || EVIDENCE));
}

/**
 * Per topic id: `pct`, the expected exam grade today (0-100), the mean of its subtopics' `subScore`
 * weighted by their number of questions, so material never practiced counts as 0; null when the
 * topic has no answers. `stale`: a subtopic with answers was last answered `staleDays` or more days
 * before `today`.
 */
export function topicScores(
  events: AnswerEvent[],
  index: ReadonlyMap<string, PoolEntry>,
  topicIds: readonly string[],
  today: string,
  staleDays: number = STALE_DAYS,
): Record<string, TopicScore> {
  const m = mastery(events, index);
  const sz = sizes(index);
  const out: Record<string, TopicScore> = {};
  for (const id of topicIds) {
    let total = 0;
    let got = 0;
    let answered = false;
    let stale = false;
    for (const [k, size] of sz) {
      if (!k.startsWith(`${id}/`)) continue;
      const s = m.get(k);
      total += size;
      got += size * subScore(s, size);
      if (s?.seen) {
        answered = true;
        if (daysBetween(s.last, today) >= staleDays) stale = true;
      }
    }
    out[id] = { pct: answered && total ? Math.round((100 * got) / total) : null, stale };
  }
  return out;
}

// ---- "¿Cuánto mejoré?": topic scores at the start of a period vs now

/** Local midnight of `day` (YYYY-MM-DD), in epoch seconds. */
export function dayStart(day: string): number {
  return Math.floor(new Date(`${day}T00:00:00`).getTime() / 1000);
}

/**
 * When an answer was given, in epoch seconds: its `at`, or for answers logged before times were
 * kept, the midnight starting its day (so they are inside "Hoy" but before "30 min").
 */
export function eventTime(e: AnswerEvent): number {
  return e.length === 7 ? e[6] : dayStart(e[0]);
}

export const PERIODS = [
  ['30m', '30 min'],
  ['1h', '1 hora'],
  ['3h', '3 horas'],
  ['hoy', 'Hoy'],
  ['3d', '3 días'],
  ['7d', '1 semana'],
  ['30d', '1 mes'],
] as const;
export type Period = (typeof PERIODS)[number][0];

/**
 * Where `period` starts, in epoch seconds, `now` included: minutes and hours count back from `now`;
 * days are calendar days ("Hoy" = since midnight, "3 días" = today and the 2 days before).
 */
export function periodStart(period: Period, now: number): number {
  const back = { '30m': 1800, '1h': 3600, '3h': 3 * 3600 } as const;
  const days = { hoy: 0, '3d': 2, '7d': 6, '30d': 29 } as const;
  if (period in back) return now - back[period as keyof typeof back];
  return dayStart(addDays(isoDay(new Date(now * 1000)), -days[period as keyof typeof days]));
}

export type TopicChange = { id: string; before: number; now: number; answers: Tally };
export type Improvement = { answers: Tally; topics: TopicChange[] };

/**
 * For the topics in `topicIds` answered at or after `since` (epoch seconds): the topic score
 * (`topicScores`) with only the answers before `since`, 0 when there were none (material never
 * practiced counts as 0), and with every answer. Biggest gain first. `answers`: those in the period.
 */
export function improvement(
  events: AnswerEvent[],
  index: ReadonlyMap<string, PoolEntry>,
  topicIds: readonly string[],
  since: number,
): Improvement {
  const ids = new Set(topicIds);
  const all = tally();
  const per = new Map<string, Tally>();
  const before: AnswerEvent[] = [];
  for (const e of events) {
    if (eventTime(e) < since) {
      before.push(e);
      continue;
    }
    const topic = index.get(e[1])?.topic;
    if (!topic || !ids.has(topic)) continue;
    const ok = e[2] === 1;
    add(all, ok);
    let t = per.get(topic);
    if (!t) per.set(topic, (t = tally()));
    add(t, ok);
  }
  const changed = topicIds.filter((id) => per.has(id));
  // The day passed in only drives the stale flag, which isn't used here.
  const day = isoDay(new Date(since * 1000));
  const was = topicScores(before, index, changed, day);
  const is = topicScores(events, index, changed, day);
  const topics = changed
    .map((id) => ({ id, before: was[id]?.pct ?? 0, now: is[id]?.pct ?? 0, answers: per.get(id)! }))
    .sort((a, b) => b.now - b.before - (a.now - a.before));
  return { answers: all, topics };
}

/**
 * The period ¿Cuánto mejoré? opens on: "Hoy" when it has answers, else the first longer period that
 * has some (shorter ones can't when Hoy has none), else "Hoy".
 */
export function defaultPeriod(
  events: AnswerEvent[],
  index: ReadonlyMap<string, PoolEntry>,
  topicIds: readonly string[],
  now: number,
): Period {
  const ids = PERIODS.map((p) => p[0]);
  for (const p of ids.slice(ids.indexOf('hoy'))) {
    if (improvement(events, index, topicIds, periodStart(p, now)).answers.total) return p;
  }
  return 'hoy';
}

// ---- "Lo que confundes"

export type Confusion = {
  topic: string;
  right: string;
  picked: string;
  n: number;
  pids: string[];
  last: string;
};

/**
 * Wrong answers that picked option B when the answer was A, grouped by topic and pair of names
 * across questions (e.g. Evaporación / Condensación). Needs the optional 5th log field; only
 * multiple choice, sorting and pairs (not V/F or Ordenar). At least `min` times, most frequent first.
 */
export function confusions(
  events: AnswerEvent[],
  index: ReadonlyMap<string, PoolEntry>,
  min = 2,
): Confusion[] {
  const name = (list: readonly (readonly [string, string])[], id: string) =>
    list.find((c) => c[0] === id)?.[1] ?? null;
  const out = new Map<string, Confusion>();
  for (const e of events) {
    const given = e[4];
    if (e[2] !== 0 || !given) continue;
    const x = index.get(e[1]);
    if (!x) continue;
    let right: string | null = null;
    let picked: string | null = null;
    if (x.kind === 'quiz' && 'choices' in x.q) {
      right = name(x.q.choices, x.q.answer);
      picked = name(x.q.choices, given);
    } else if (x.kind === 'sort') {
      right = name(x.set.groups, x.item.group);
      picked = name(x.set.groups, given);
    } else if (x.kind === 'par') {
      // `given` is the id of the pair whose right side was picked.
      const rights = x.set.pairs.map((p) => [p[0], p[2]] as const);
      right = x.item.right;
      picked = name(rights, given);
    }
    if (!right || !picked || right === picked) continue;
    const k = `${x.topic}|${right}|${picked}`;
    let c = out.get(k);
    if (!c) out.set(k, (c = { topic: x.topic, right, picked, n: 0, pids: [], last: '' }));
    c.n++;
    if (!c.pids.includes(e[1])) c.pids.push(e[1]);
    if (e[0] > c.last) c.last = e[0];
  }
  return [...out.values()].filter((c) => c.n >= min).sort((a, b) => b.n - a.n || (a.last < b.last ? 1 : -1));
}
